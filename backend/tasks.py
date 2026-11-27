import os
from celery import Celery
from datetime import datetime, timezone
from app import app, db
from models import Delivery, Donation, DonationStatus

# Configure Celery
# On Windows, we will run Celery with the 'solo' or 'gevent' pool
celery = Celery(
    'tasks',
    broker='redis://localhost:6379/0',
    backend='redis://localhost:6379/0'
)

# Push app context so Celery can use SQLAlchemy
celery.conf.update(app.config)

@celery.task(name='tasks.check_volunteer_ghosting')
def check_volunteer_ghosting(delivery_id):
    """
    Background task triggered 20 minutes after a volunteer accepts a delivery.
    If the status hasn't changed to IN_TRANSIT or DELIVERED (implying they haven't moved/started),
    we auto-cancel their assignment so someone else can pick it up.
    """
    with app.app_context():
        delivery = Delivery.query.get(delivery_id)
        if not delivery:
            return "Delivery not found"
            
        donation = Donation.query.get(delivery.donation_id)
        
        # Check if they ghosted (still at VOLUNTEER_ASSIGNED after 20 mins)
        if donation.status == DonationStatus.VOLUNTEER_ASSIGNED:
            # Auto-cancel the delivery assignment
            donation.status = DonationStatus.AVAILABLE
            delivery.volunteer_id = None
            
            db.session.commit()
            
            # In a real app, we would also emit a WebSocket event here to update maps
            return f"Ghosting detected. Delivery {delivery_id} cancelled and reset to AVAILABLE."
            
        return f"Delivery {delivery_id} is progressing fine."
