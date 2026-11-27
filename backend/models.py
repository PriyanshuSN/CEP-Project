import uuid
import enum
from datetime import datetime, timezone
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class UserRole(enum.Enum):
    DONOR = 'DONOR'
    VOLUNTEER = 'VOLUNTEER'
    NGO = 'NGO'
    ADMIN = 'ADMIN'

class DonationStatus(enum.Enum):
    AVAILABLE = 'AVAILABLE'
    MATCHED_NGO = 'MATCHED_NGO'
    VOLUNTEER_ASSIGNED = 'VOLUNTEER_ASSIGNED'
    IN_TRANSIT = 'IN_TRANSIT'
    DELIVERED = 'DELIVERED'
    CANCELLED = 'CANCELLED'
    EXPIRED = 'EXPIRED'

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    role = db.Column(db.Enum(UserRole), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    phone_number = db.Column(db.String(20), nullable=True)
    verification_status = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    lat = db.Column(db.Numeric(9, 6), nullable=True)
    lng = db.Column(db.Numeric(9, 6), nullable=True)
    address = db.Column(db.String(255), nullable=True)

    donations = db.relationship('Donation', backref='donor', lazy=True, foreign_keys='Donation.donor_id')

class Donation(db.Model):
    __tablename__ = 'donations'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    donor_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=False)
    food_description = db.Column(db.Text, nullable=False)
    quantity = db.Column(db.String(50), nullable=False)
    preparation_time = db.Column(db.DateTime, nullable=False)
    expiry_time = db.Column(db.DateTime, nullable=False)
    status = db.Column(db.Enum(DonationStatus), default=DonationStatus.AVAILABLE, nullable=False)
    pickup_lat = db.Column(db.Numeric(9, 6), nullable=False)
    pickup_lng = db.Column(db.Numeric(9, 6), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    deliveries = db.relationship('Delivery', backref='donation', lazy=True)

class Delivery(db.Model):
    __tablename__ = 'deliveries'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    donation_id = db.Column(db.String(36), db.ForeignKey('donations.id'), nullable=False)
    volunteer_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=True)
    ngo_id = db.Column(db.String(36), db.ForeignKey('users.id'), nullable=True)
    accepted_at = db.Column(db.DateTime, nullable=True)
    picked_up_at = db.Column(db.DateTime, nullable=True)
    delivered_at = db.Column(db.DateTime, nullable=True)
    pickup_otp_code = db.Column(db.Integer, nullable=True)
    otp_code = db.Column(db.Integer, nullable=True)
    dropoff_lat = db.Column(db.Numeric(9, 6), nullable=True)
    dropoff_lng = db.Column(db.Numeric(9, 6), nullable=True)
    dropoff_address = db.Column(db.String(255), nullable=True)

class ContactMessage(db.Model):
    __tablename__ = 'contact_messages'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    is_read = db.Column(db.Boolean, default=False)
