from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, get_jwt
from werkzeug.security import generate_password_hash, check_password_hash
from models import db, User, Donation, Delivery, UserRole, DonationStatus, ContactMessage
from datetime import datetime, timezone
import re

api = Blueprint('api', __name__)

EMAIL_REGEX = re.compile(r'^[\w\.-]+@[\w\.-]+\.\w+$')

def cleanup_expired_donations():
    """Marks all past-expiry AVAILABLE or MATCHED_NGO donations as EXPIRED."""
    try:
        now = datetime.now(timezone.utc)
        expired = Donation.query.filter(
            Donation.status.in_([DonationStatus.AVAILABLE, DonationStatus.MATCHED_NGO]),
            Donation.expiry_time < now
        ).all()
        for d in expired:
            d.status = DonationStatus.EXPIRED
        if expired:
            db.session.commit()
    except Exception as e:
        db.session.rollback()

# --- AUTHENTICATION ROUTES ---

@api.route('/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data or not all(k in data for k in ('email', 'password', 'name', 'role')):
        return jsonify({'error': 'Missing required fields (email, password, name, role).'}), 400
        
    email = data['email'].strip().lower()
    if not EMAIL_REGEX.match(email):
        return jsonify({'error': 'Please provide a valid email address.'}), 400

    password = str(data['password'])
    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters long.'}), 400

    phone = data.get('phone_number')
    if phone:
        digits_only = re.sub(r'\D', '', str(phone))
        if len(digits_only) < 10:
            return jsonify({'error': 'Please enter a valid phone number with at least 10 digits.'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'An account with this email already exists.'}), 409
        
    try:
        role = UserRole[data['role'].upper()]
    except KeyError:
        return jsonify({'error': 'Invalid role. Must be DONOR, VOLUNTEER, or NGO.'}), 400
        
    new_user = User(
        name=data['name'].strip(),
        email=email,
        password_hash=generate_password_hash(password),
        phone_number=phone.strip() if phone else None,
        role=role,
        lat=data.get('lat'),
        lng=data.get('lng'),
        address=data.get('address', '').strip() if data.get('address') else None
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({'message': 'User registered successfully', 'user_id': new_user.id}), 201

@api.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data or not all(k in data for k in ('email', 'password')):
        return jsonify({'error': 'Missing email or password'}), 400
        
    email = data['email'].strip().lower()
    user = User.query.filter_by(email=email).first()
    
    if not user or not check_password_hash(user.password_hash, data['password']):
        return jsonify({'error': 'Invalid email or password'}), 401
        
    access_token = create_access_token(
        identity=str(user.id),
        additional_claims={'role': user.role.name}
    )
    return jsonify({'access_token': access_token, 'role': user.role.name, 'user_id': user.id}), 200

@api.route('/auth/me', methods=['GET', 'PUT', 'PATCH'])
@jwt_required()
def handle_current_user_profile():
    current_user_id = get_jwt_identity()
    user = User.query.get(current_user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    if request.method in ('PUT', 'PATCH'):
        data = request.get_json(silent=True) or {}
        if 'address' in data:
            addr = (data.get('address') or '').strip()
            user.address = addr if addr else None

        if 'lat' in data and 'lng' in data:
            lat_val = data.get('lat')
            lng_val = data.get('lng')
            if lat_val is not None and lng_val is not None:
                try:
                    lat_f = float(lat_val)
                    lng_f = float(lng_val)
                    if not (-90 <= lat_f <= 90 and -180 <= lng_f <= 180):
                        return jsonify({'error': 'Coordinates out of valid range.'}), 400
                    user.lat = lat_f
                    user.lng = lng_f
                except (ValueError, TypeError):
                    return jsonify({'error': 'Invalid coordinates format.'}), 400

        db.session.commit()

    return jsonify({
        'id': user.id,
        'name': user.name,
        'email': user.email,
        'role': user.role.name,
        'phone_number': user.phone_number,
        'address': user.address,
        'lat': str(user.lat) if user.lat else None,
        'lng': str(user.lng) if user.lng else None
    }), 200

@api.route('/auth/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()
    if not data or not all(k in data for k in ('email', 'phone_number', 'new_password')):
        return jsonify({'error': 'Missing required fields (email, phone_number, new_password).'}), 400
        
    email = data['email'].strip().lower()
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({'error': 'No account found with this email address.'}), 404
        
    # Verify phone number
    input_phone_digits = re.sub(r'\D', '', str(data['phone_number']))
    user_phone_digits = re.sub(r'\D', '', str(user.phone_number or ''))
    
    if not user_phone_digits or input_phone_digits != user_phone_digits:
        return jsonify({'error': 'Registered phone number does not match our records.'}), 400
        
    new_password = str(data['new_password'])
    if len(new_password) < 6:
        return jsonify({'error': 'New password must be at least 6 characters long.'}), 400
        
    user.password_hash = generate_password_hash(new_password)
    db.session.commit()
    
    return jsonify({'message': 'Password has been reset successfully. Please log in with your new password.'}), 200

@api.route('/stats/public', methods=['GET'])
def public_stats():
    cleanup_expired_donations()
    active_statuses = [
        DonationStatus.AVAILABLE,
        DonationStatus.MATCHED_NGO,
        DonationStatus.VOLUNTEER_ASSIGNED,
        DonationStatus.IN_TRANSIT
    ]
    active_count = db.session.query(Donation).filter(Donation.status.in_(active_statuses)).count()
    return jsonify({'active_rescues': active_count}), 200

# --- DONATION ROUTES ---
from flask_jwt_extended import get_jwt

@api.route('/donations', methods=['POST'])
@jwt_required()
def create_donation():
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    
    if claims.get('role') != UserRole.DONOR.name:
        return jsonify({'error': 'Unauthorized. Only donors can create donations.'}), 403
        
    data = request.get_json()
    
    if not data or not all(k in data for k in ('food_description', 'quantity', 'preparation_time', 'expiry_time', 'pickup_lat', 'pickup_lng')):
        return jsonify({'error': 'Missing required fields'}), 400
        
    # Convert string times to datetime
    try:
        prep_time = datetime.fromisoformat(data['preparation_time'].replace('Z', '+00:00'))
        exp_time = datetime.fromisoformat(data['expiry_time'].replace('Z', '+00:00'))
    except ValueError:
        return jsonify({'error': 'Invalid time format. Use ISO format.'}), 400
        
    new_donation = Donation(
        donor_id=current_user_id,
        food_description=data['food_description'],
        quantity=str(data['quantity']),
        preparation_time=prep_time,
        expiry_time=exp_time,
        pickup_lat=data['pickup_lat'],
        pickup_lng=data['pickup_lng'],
        status=DonationStatus.AVAILABLE
    )
    
    db.session.add(new_donation)
    db.session.commit()
    
    return jsonify({'message': 'Donation created successfully', 'donation_id': new_donation.id}), 201

@api.route('/donations/nearby', methods=['GET'])
@jwt_required()
def get_nearby_donations():
    cleanup_expired_donations()
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    if claims.get('role') != UserRole.VOLUNTEER.name:
        return jsonify({'error': 'Unauthorized. Only volunteers can view nearby donations.'}), 403
        
    from models import Delivery
    # Return MATCHED_NGO donations. Join with Delivery and User(NGO) to get NGO details.
    donations = db.session.query(Donation, Delivery, User).join(
        Delivery, Donation.id == Delivery.donation_id
    ).join(
        User, Delivery.ngo_id == User.id
    ).filter(Donation.status == DonationStatus.MATCHED_NGO).all()
    
    result = []
    for d, dl, ngo in donations:
        dropoff_lat = dl.dropoff_lat if dl.dropoff_lat else ngo.lat
        dropoff_lng = dl.dropoff_lng if dl.dropoff_lng else ngo.lng
        dropoff_address = dl.dropoff_address or ngo.address or ngo.name
        result.append({
            'id': d.id,
            'food_description': d.food_description,
            'quantity': d.quantity,
            'pickup_lat': str(d.pickup_lat),
            'pickup_lng': str(d.pickup_lng),
            'ngo_name': ngo.name,
            'ngo_address': dropoff_address,
            'ngo_lat': str(dropoff_lat) if dropoff_lat else None,
            'ngo_lng': str(dropoff_lng) if dropoff_lng else None,
            'expiry_time': d.expiry_time.isoformat(),
            'status': d.status.name
        })
        
    return jsonify({'donations': result}), 200

@api.route('/donations/available/ngo', methods=['GET'])
@jwt_required()
def get_available_donations_ngo():
    cleanup_expired_donations()
    claims = get_jwt()
    if claims.get('role') != UserRole.NGO.name:
        return jsonify({'error': 'Unauthorized.'}), 403
        
    donations = db.session.query(Donation, User).join(
        User, Donation.donor_id == User.id
    ).filter(Donation.status == DonationStatus.AVAILABLE).order_by(Donation.created_at.desc()).all()
    
    result = []
    for d, donor in donations:
        result.append({
            'id': d.id,
            'food_description': d.food_description,
            'quantity': d.quantity,
            'donor_name': donor.name,
            'pickup_lat': str(d.pickup_lat),
            'pickup_lng': str(d.pickup_lng),
            'expiry_time': d.expiry_time.isoformat(),
            'status': d.status.name
        })
    return jsonify({'donations': result}), 200

@api.route('/donations/<donation_id>/ngo_accept', methods=['POST'])
@jwt_required()
def ngo_accept_donation(donation_id):
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    if claims.get('role') != UserRole.NGO.name:
        return jsonify({'error': 'Unauthorized.'}), 403
        
    donation = Donation.query.get(donation_id)
    if not donation or donation.status != DonationStatus.AVAILABLE:
        return jsonify({'error': 'Donation not available.'}), 400
        
    data = request.get_json(silent=True) or {}
    
    from models import Delivery
    delivery = Delivery(
        donation_id=donation.id,
        ngo_id=current_user_id,
        accepted_at=datetime.now(timezone.utc),
        dropoff_lat=data.get('dropoff_lat'),
        dropoff_lng=data.get('dropoff_lng'),
        dropoff_address=data.get('dropoff_address')
    )
    donation.status = DonationStatus.MATCHED_NGO
    
    db.session.add(delivery)
    db.session.commit()
    
    return jsonify({'message': 'Donation accepted. Waiting for volunteer.'}), 200

@api.route('/donations/me', methods=['GET'])
@jwt_required()
def get_my_donations():
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    
    if claims.get('role') != UserRole.DONOR.name:
        return jsonify({'error': 'Unauthorized. Only donors can view their donations.'}), 403
        
    donations = Donation.query.filter_by(donor_id=current_user_id).order_by(Donation.created_at.desc()).all()
    
    result = []
    for d in donations:
        pickup_otp = None
        if d.status == DonationStatus.VOLUNTEER_ASSIGNED and d.deliveries:
            pickup_otp = d.deliveries[0].pickup_otp_code
            
        result.append({
            'id': d.id,
            'food_description': d.food_description,
            'quantity': d.quantity,
            'status': d.status.name,
            'created_at': d.created_at.isoformat(),
            'pickup_otp': pickup_otp
        })
        
    return jsonify({'donations': result}), 200

@api.route('/donations/<donation_id>/cancel', methods=['POST'])
@jwt_required()
def cancel_donation(donation_id):
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    
    if claims.get('role') != UserRole.DONOR.name:
        return jsonify({'error': 'Unauthorized. Only donors can cancel donations.'}), 403
        
    donation = Donation.query.filter_by(id=donation_id, donor_id=current_user_id).first()
    
    if not donation:
        return jsonify({'error': 'Donation not found.'}), 404
        
    if donation.status not in [DonationStatus.AVAILABLE, DonationStatus.MATCHED_NGO]:
        return jsonify({'error': 'Only unassigned donations can be cancelled.'}), 400
        
    donation.status = DonationStatus.CANCELLED
    db.session.commit()
    
    return jsonify({'message': 'Donation cancelled successfully.'}), 200

import random

@api.route('/donations/<donation_id>/accept', methods=['POST'])
@jwt_required()
def accept_donation(donation_id):
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    
    if claims.get('role') != UserRole.VOLUNTEER.name:
        return jsonify({'error': 'Unauthorized. Only volunteers can accept donations.'}), 403
        
    donation = Donation.query.get(donation_id)
    if not donation or donation.status != DonationStatus.MATCHED_NGO:
        return jsonify({'error': 'Donation is no longer available.'}), 400
        
    from models import Delivery
    delivery = Delivery.query.filter_by(donation_id=donation.id).first()
    if not delivery:
        return jsonify({'error': 'Delivery record missing.'}), 500
        
    delivery.volunteer_id = current_user_id
    delivery.pickup_otp_code = random.randint(1000, 9999)
    delivery.otp_code = random.randint(1000, 9999)
    
    donation.status = DonationStatus.VOLUNTEER_ASSIGNED
    db.session.commit()
    
    ngo = User.query.get(delivery.ngo_id)
    donor = User.query.get(donation.donor_id)
    dropoff_lat = delivery.dropoff_lat if delivery.dropoff_lat else ngo.lat
    dropoff_lng = delivery.dropoff_lng if delivery.dropoff_lng else ngo.lng
    dropoff_address = delivery.dropoff_address or ngo.address or ngo.name
    
    return jsonify({
        'message': 'Donation accepted successfully',
        'delivery_id': delivery.id,
        'ngo_name': ngo.name,
        'ngo_address': dropoff_address,
        'ngo_lat': str(dropoff_lat) if dropoff_lat else None,
        'ngo_lng': str(dropoff_lng) if dropoff_lng else None,
        'donor_name': donor.name,
        'donor_lat': str(donation.pickup_lat),
        'donor_lng': str(donation.pickup_lng),
        'food_description': donation.food_description
    }), 200

@api.route('/deliveries/ngo', methods=['GET'])
@jwt_required()
def get_ngo_deliveries():
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    
    if claims.get('role') != UserRole.NGO.name:
        return jsonify({'error': 'Unauthorized. Only NGOs can view their deliveries.'}), 403
        
    from models import Delivery
    
    deliveries = db.session.query(Delivery, Donation, User).join(
        Donation, Delivery.donation_id == Donation.id
    ).outerjoin(
        User, Delivery.volunteer_id == User.id
    ).filter(
        Delivery.ngo_id == current_user_id,
        Donation.status.in_([DonationStatus.VOLUNTEER_ASSIGNED, DonationStatus.IN_TRANSIT])
    ).all()
    
    result = []
    for delivery, donation, volunteer in deliveries:
        result.append({
            'delivery_id': delivery.id,
            'food_description': donation.food_description,
            'quantity': donation.quantity,
            'status': donation.status.name,
            'volunteer_name': volunteer.name if volunteer else 'Unknown',
            'volunteer_phone': volunteer.phone_number if volunteer and volunteer.phone_number else 'N/A',
            'otp_code': delivery.otp_code
        })
        
    return jsonify({'deliveries': result}), 200

@api.route('/deliveries/<delivery_id>/pickup', methods=['POST'])
@jwt_required()
def pickup_delivery(delivery_id):
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    
    if claims.get('role') != UserRole.VOLUNTEER.name:
        return jsonify({'error': 'Unauthorized.'}), 403
        
    data = request.get_json()
    if not data or 'otp' not in data:
        return jsonify({'error': 'OTP is required.'}), 400
        
    from models import Delivery
    delivery = Delivery.query.filter_by(id=delivery_id, volunteer_id=current_user_id).first()
    
    if not delivery:
        return jsonify({'error': 'Delivery not found.'}), 404
        
    if str(delivery.pickup_otp_code) != str(data['otp']):
        return jsonify({'error': 'Invalid Donor OTP.'}), 400
        
    delivery.picked_up_at = datetime.now(timezone.utc)
    
    donation = Donation.query.get(delivery.donation_id)
    donation.status = DonationStatus.IN_TRANSIT
    
    db.session.commit()
    
    return jsonify({'message': 'Pickup verified successfully.'}), 200

@api.route('/deliveries/volunteer/active', methods=['GET'])
@jwt_required()
def get_active_delivery():
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    if claims.get('role') != UserRole.VOLUNTEER.name:
        return jsonify({'error': 'Unauthorized'}), 403
        
    from models import Delivery
    # Find the active delivery for this volunteer
    delivery = db.session.query(Delivery).join(Donation).filter(
        Delivery.volunteer_id == current_user_id,
        Donation.status.in_([DonationStatus.VOLUNTEER_ASSIGNED, DonationStatus.IN_TRANSIT])
    ).first()
    
    if not delivery:
        return jsonify(None), 200
        
    donation = Donation.query.get(delivery.donation_id)
    ngo = User.query.get(delivery.ngo_id)
    donor = User.query.get(donation.donor_id)
    dropoff_lat = delivery.dropoff_lat if delivery.dropoff_lat else ngo.lat
    dropoff_lng = delivery.dropoff_lng if delivery.dropoff_lng else ngo.lng
    dropoff_address = delivery.dropoff_address or ngo.address or ngo.name
    
    return jsonify({
        'delivery_id': delivery.id,
        'ngo_name': ngo.name,
        'ngo_address': dropoff_address,
        'ngo_lat': str(dropoff_lat) if dropoff_lat else None,
        'ngo_lng': str(dropoff_lng) if dropoff_lng else None,
        'donor_name': donor.name,
        'donor_lat': str(donation.pickup_lat),
        'donor_lng': str(donation.pickup_lng),
        'food_description': donation.food_description,
        'status': donation.status.name
    }), 200

@api.route('/deliveries/<delivery_id>/complete', methods=['POST'])
@jwt_required()
def complete_delivery(delivery_id):
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    
    if claims.get('role') != UserRole.VOLUNTEER.name:
        return jsonify({'error': 'Unauthorized.'}), 403
        
    data = request.get_json()
    if not data or 'otp' not in data:
        return jsonify({'error': 'OTP is required.'}), 400
        
    from models import Delivery
    delivery = Delivery.query.filter_by(id=delivery_id, volunteer_id=current_user_id).first()
    
    if not delivery:
        return jsonify({'error': 'Delivery not found.'}), 404
        
    if str(delivery.otp_code) != str(data['otp']):
        return jsonify({'error': 'Invalid OTP.'}), 400
        
    delivery.delivered_at = datetime.now(timezone.utc)
    
    donation = Donation.query.get(delivery.donation_id)
    donation.status = DonationStatus.DELIVERED
    
    db.session.commit()
    
    return jsonify({'message': 'Delivery completed successfully.'}), 200

@api.route('/deliveries/volunteer/history', methods=['GET'])
@jwt_required()
def get_volunteer_history():
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    if claims.get('role') != UserRole.VOLUNTEER.name:
        return jsonify({'error': 'Unauthorized'}), 403
        
    from models import Delivery
    
    deliveries = db.session.query(Delivery, Donation, User).join(
        Donation, Delivery.donation_id == Donation.id
    ).outerjoin(
        User, Delivery.ngo_id == User.id
    ).filter(
        Delivery.volunteer_id == current_user_id,
        Donation.status == DonationStatus.DELIVERED
    ).order_by(Delivery.delivered_at.desc()).all()
    
    result = []
    total_rescued = 0
    for delivery, donation, ngo in deliveries:
        try:
            total_rescued += int(donation.quantity)
        except:
            total_rescued += 1
            
        result.append({
            'delivery_id': delivery.id,
            'food_description': donation.food_description,
            'quantity': donation.quantity,
            'ngo_name': ngo.name if ngo else 'Unknown',
            'delivered_at': delivery.delivered_at.isoformat() if delivery.delivered_at else None
        })
        
    return jsonify({
        'history': result,
        'total_rescued': total_rescued,
        'total_deliveries': len(result)
    }), 200

@api.route('/deliveries/ngo/history', methods=['GET'])
@jwt_required()
def get_ngo_history():
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    
    if claims.get('role') != UserRole.NGO.name:
        return jsonify({'error': 'Unauthorized.'}), 403
        
    from models import Delivery
    
    deliveries = db.session.query(Delivery, Donation, User).join(
        Donation, Delivery.donation_id == Donation.id
    ).outerjoin(
        User, Delivery.volunteer_id == User.id
    ).filter(
        Delivery.ngo_id == current_user_id,
        Donation.status == DonationStatus.DELIVERED
    ).order_by(Delivery.delivered_at.desc()).all()
    
    result = []
    total_received = 0
    for delivery, donation, volunteer in deliveries:
        try:
            total_received += int(donation.quantity)
        except:
            total_received += 1
            
        result.append({
            'delivery_id': delivery.id,
            'food_description': donation.food_description,
            'quantity': donation.quantity,
            'volunteer_name': volunteer.name if volunteer else 'Unknown',
            'delivered_at': delivery.delivered_at.isoformat() if delivery.delivered_at else None
        })
        
    return jsonify({
        'history': result,
        'total_received': total_received,
        'total_deliveries': len(result)
    }), 200

# --- ADMIN ROUTES ---

@api.route('/admin/stats', methods=['GET'])
@jwt_required()
def get_admin_stats():
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    if claims.get('role') != UserRole.ADMIN.name:
        return jsonify({'error': 'Unauthorized. Admin access required.'}), 403
        
    total_users = User.query.count()
    donors = User.query.filter_by(role=UserRole.DONOR).count()
    volunteers = User.query.filter_by(role=UserRole.VOLUNTEER).count()
    ngos = User.query.filter_by(role=UserRole.NGO).count()
    
    total_donations = Donation.query.count()
    delivered = Donation.query.filter_by(status=DonationStatus.DELIVERED).count()
    in_transit = Donation.query.filter_by(status=DonationStatus.IN_TRANSIT).count()
    
    return jsonify({
        'users': {
            'total': total_users,
            'donors': donors,
            'volunteers': volunteers,
            'ngos': ngos
        },
        'donations': {
            'total': total_donations,
            'delivered': delivered,
            'in_transit': in_transit
        }
    }), 200

@api.route('/admin/users', methods=['GET'])
@jwt_required()
def get_admin_users():
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    if claims.get('role') != UserRole.ADMIN.name:
        return jsonify({'error': 'Unauthorized.'}), 403
        
    users = User.query.all()
    result = []
    for u in users:
        result.append({
            'id': u.id,
            'name': u.name,
            'email': u.email,
            'role': u.role.name,
            'created_at': u.created_at.isoformat() if u.created_at else None
        })
    return jsonify({'users': result}), 200

@api.route('/admin/donations', methods=['GET'])
@jwt_required()
def get_admin_donations():
    current_user_id = get_jwt_identity()
    claims = get_jwt()
    if claims.get('role') != UserRole.ADMIN.name:
        return jsonify({'error': 'Unauthorized.'}), 403
        
    donations = db.session.query(Donation, User).join(
        User, Donation.donor_id == User.id
    ).order_by(Donation.created_at.desc()).all()
    
    result = []
    for d, u in donations:
        result.append({
            'id': d.id,
            'donor_name': u.name,
            'food_description': d.food_description,
            'quantity': d.quantity,
            'status': d.status.name,
            'created_at': d.created_at.isoformat() if d.created_at else None
        })
    return jsonify({'donations': result}), 200

@api.route('/admin/users', methods=['POST'])
@jwt_required()
def admin_create_user():
    claims = get_jwt()
    if claims.get('role') != UserRole.ADMIN.name:
        return jsonify({'error': 'Unauthorized.'}), 403
    
    data = request.get_json()
    if not data or not all(k in data for k in ('email', 'password', 'name', 'role')):
        return jsonify({'error': 'Missing required fields'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists.'}), 400
        
    try:
        role = UserRole[data['role'].upper()]
    except KeyError:
        return jsonify({'error': 'Invalid role.'}), 400
        
    new_user = User(
        name=data['name'],
        email=data['email'],
        password_hash=generate_password_hash(data['password']),
        role=role
    )
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'User created successfully', 'id': new_user.id}), 201

@api.route('/admin/users/<user_id>', methods=['PUT'])
@jwt_required()
def admin_update_user(user_id):
    claims = get_jwt()
    if claims.get('role') != UserRole.ADMIN.name:
        return jsonify({'error': 'Unauthorized.'}), 403
        
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found.'}), 404
        
    data = request.get_json()
    
    if 'email' in data and data['email'] != user.email:
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'Email already in use.'}), 400
        user.email = data['email']
        
    if 'name' in data and data['name']:
        user.name = data['name']
        
    if 'role' in data and data['role']:
        try:
            user.role = UserRole[data['role'].upper()]
        except KeyError:
            return jsonify({'error': 'Invalid role.'}), 400
            
    if 'password' in data and data['password']:
        user.password_hash = generate_password_hash(data['password'])
        
    db.session.commit()
    return jsonify({'message': 'User updated successfully'}), 200

@api.route('/admin/users/<user_id>', methods=['DELETE'])
@jwt_required()
def admin_delete_user(user_id):
    claims = get_jwt()
    if claims.get('role') != UserRole.ADMIN.name:
        return jsonify({'error': 'Unauthorized.'}), 403

    current_user_id = get_jwt_identity()
    if str(current_user_id) == str(user_id):
        return jsonify({'error': 'Cannot delete your own admin account.'}), 400

    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found.'}), 404

    # Detach or remove related records to avoid foreign-key constraint errors
    Delivery.query.filter_by(volunteer_id=user_id).update({'volunteer_id': None})
    Delivery.query.filter_by(ngo_id=user_id).update({'ngo_id': None})

    donor_donations = Donation.query.filter_by(donor_id=user_id).all()
    for d in donor_donations:
        Delivery.query.filter_by(donation_id=d.id).delete()
        db.session.delete(d)

    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'User deleted successfully'}), 200

# --- CONTACT & SUPPORT INQUIRIES ---

@api.route('/contact', methods=['POST'])
def submit_contact_message():
    data = request.get_json()
    if not data or not all(k in data for k in ('name', 'email', 'message')):
        return jsonify({'error': 'Name, email, and message are required.'}), 400
    
    name = str(data['name']).strip()
    email = str(data['email']).strip()
    message_text = str(data['message']).strip()
    
    if not name or not email or not message_text:
        return jsonify({'error': 'All fields must be filled.'}), 400
        
    new_msg = ContactMessage(
        name=name,
        email=email,
        message=message_text
    )
    db.session.add(new_msg)
    db.session.commit()
    
    return jsonify({'message': 'Your message has been sent successfully!'}), 201

@api.route('/admin/messages', methods=['GET'])
@jwt_required()
def get_admin_messages():
    claims = get_jwt()
    if claims.get('role') != UserRole.ADMIN.name:
        return jsonify({'error': 'Unauthorized. Admin access required.'}), 403
        
    messages = ContactMessage.query.order_by(ContactMessage.created_at.desc()).all()
    result = [{
        'id': m.id,
        'name': m.name,
        'email': m.email,
        'message': m.message,
        'is_read': bool(m.is_read),
        'created_at': m.created_at.isoformat() if m.created_at else None
    } for m in messages]
    
    return jsonify({'messages': result}), 200

@api.route('/admin/messages/<message_id>/toggle-read', methods=['PATCH'])
@jwt_required()
def toggle_admin_message_read(message_id):
    claims = get_jwt()
    if claims.get('role') != UserRole.ADMIN.name:
        return jsonify({'error': 'Unauthorized. Admin access required.'}), 403
        
    msg = ContactMessage.query.get(message_id)
    if not msg:
        return jsonify({'error': 'Message not found.'}), 404
        
    msg.is_read = not bool(msg.is_read)
    db.session.commit()
    return jsonify({'message': 'Status updated', 'is_read': msg.is_read}), 200

@api.route('/admin/messages/<message_id>', methods=['DELETE'])
@jwt_required()
def delete_admin_message(message_id):
    claims = get_jwt()
    if claims.get('role') != UserRole.ADMIN.name:
        return jsonify({'error': 'Unauthorized. Admin access required.'}), 403
        
    msg = ContactMessage.query.get(message_id)
    if not msg:
        return jsonify({'error': 'Message not found.'}), 404
        
    db.session.delete(msg)
    db.session.commit()
    return jsonify({'message': 'Message deleted successfully.'}), 200
