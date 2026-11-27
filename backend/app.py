import os
from flask import Flask, jsonify
from dotenv import load_dotenv
from models import db
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO
from flask_cors import CORS

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app) # Enable CORS for all domains

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'super-secret-key-change-in-prod')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = 86400 # 24 hours
app.config['JWT_REFRESH_TOKEN_EXPIRES'] = 604800 # 7 days

# Initialize extensions
db.init_app(app)
jwt = JWTManager(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Configure Celery settings (for tasks.py to use)
app.config['CELERY_BROKER_URL'] = 'redis://localhost:6379/0'
app.config['CELERY_RESULT_BACKEND'] = 'redis://localhost:6379/0'

# Register Blueprints
from routes import api
app.register_blueprint(api, url_prefix='/api/v1')

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy"}), 200

# Import socket events to register them
import sockets

if __name__ == '__main__':
    # Initialize database tables on first run if they don't exist
    with app.app_context():
        db.create_all()
    socketio.run(app, debug=True, port=5000)
