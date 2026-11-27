from flask_socketio import emit, join_room, leave_room
from app import socketio

@socketio.on('connect')
def handle_connect():
    print("Client connected")

@socketio.on('disconnect')
def handle_disconnect():
    print("Client disconnected")

@socketio.on('join_delivery')
def on_join(data):
    """
    Donors and NGOs join a specific delivery room to listen for live updates.
    data should contain 'delivery_id'
    """
    delivery_id = data.get('delivery_id')
    if delivery_id:
        join_room(delivery_id)
        emit('status', {'msg': f'Joined delivery {delivery_id}'}, to=delivery_id)

@socketio.on('update_delivery_status')
def on_status_update(data):
    """
    Volunteers emit this when they update the delivery status (e.g. Picked Up, In Transit, Delivered)
    data: {'delivery_id': '123', 'status': 'IN_TRANSIT'}
    """
    delivery_id = data.get('delivery_id')
    status = data.get('status')
    
    if delivery_id and status:
        # Broadcast the new status to everyone in the room (Donor and NGO)
        emit('delivery_updated', {'delivery_id': delivery_id, 'status': status}, to=delivery_id)

@socketio.on('update_location')
def on_location_update(data):
    """
    Volunteers emit their live GPS coordinates.
    data: {'delivery_id': '123', 'lat': 18.5204, 'lng': 73.8567}
    """
    delivery_id = data.get('delivery_id')
    lat = data.get('lat')
    lng = data.get('lng')
    
    if delivery_id and lat and lng:
        emit('location_updated', {'delivery_id': delivery_id, 'lat': lat, 'lng': lng}, to=delivery_id)
