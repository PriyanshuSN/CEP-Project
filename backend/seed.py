from app import app, db
from models import User, UserRole
from werkzeug.security import generate_password_hash

def seed_users():
    with app.app_context():
        db.create_all()

        # Check if donor exists
        if not User.query.filter_by(email='donor@test.com').first():
            donor = User(
                email='donor@test.com',
                password_hash=generate_password_hash('password123'),
                role=UserRole.DONOR,
                name='Test Donor Restaurant',
                phone_number='1234567890'
            )
            db.session.add(donor)

        if not User.query.filter_by(email='volunteer@test.com').first():
            volunteer = User(
                email='volunteer@test.com',
                password_hash=generate_password_hash('password123'),
                role=UserRole.VOLUNTEER,
                name='Test Volunteer',
                phone_number='0987654321'
            )
            db.session.add(volunteer)

        if not User.query.filter_by(email='ngo@test.com').first():
            ngo = User(
                email='ngo@test.com',
                password_hash=generate_password_hash('password123'),
                role=UserRole.NGO,
                name='Hope Shelter NGO',
                phone_number='5551234567'
            )
            db.session.add(ngo)

        if not User.query.filter_by(email='admin@foodrescue.com').first():
            admin = User(
                email='admin@foodrescue.com',
                password_hash=generate_password_hash('superadmin123'),
                role=UserRole.ADMIN,
                name='System Administrator',
                phone_number='9999999999'
            )
            db.session.add(admin)

        db.session.commit()
        print("Test users and Admin seeded successfully!")

if __name__ == '__main__':
    seed_users()
