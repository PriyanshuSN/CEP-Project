from app import app, db
from sqlalchemy import text

with app.app_context():
    try:
        db.session.execute(text('ALTER TABLE deliveries ADD COLUMN pickup_otp_code INTEGER;'))
        db.session.commit()
        print("Migration successful")
    except Exception as e:
        print(f"Migration failed or column already exists: {e}")
