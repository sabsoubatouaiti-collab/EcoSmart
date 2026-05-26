from flask import Flask, render_template, jsonify, request, session, redirect, url_for
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
import json
import os
import re
import logging
from datetime import datetime, timedelta
import random

# ======================== CONFIGURATION & LOGGING ========================
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Load secret key from environment or use default for development
app.secret_key = os.environ.get('SECRET_KEY', 'dev-key-change-in-production')

# Password reset codes storage (in production, use database/cache)
password_reset_codes = {}  # {email: {'code': 'RESET-xxxxx', 'timestamp': datetime}}

# Configure session cookies based on environment
is_production = os.environ.get('FLASK_ENV') == 'production'
app.config['SESSION_COOKIE_SECURE'] = is_production  # HTTPS only in production
app.config['SESSION_COOKIE_HTTPONLY'] = True  # No JavaScript access
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'  # Allow cross-site requests for development
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB limit

# ======================== SECURITY HEADERS ========================
@app.after_request
def set_security_headers(response):
    """Add security headers to all responses"""
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    # Add CORS headers for cross-origin requests from other devices
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
    if is_production:
        response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
    return response

# ======================== INPUT VALIDATION ========================
def sanitize_input(value, field_type='text', max_length=255):
    """Sanitize and validate user input"""
    if not isinstance(value, str):
        raise ValueError(f"Invalid type for {field_type}")
    
    value = value.strip()
    
    if len(value) > max_length:
        raise ValueError(f"{field_type} too long (max {max_length} chars)")
    
    if field_type == 'email':
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        if not re.match(pattern, value):
            raise ValueError("Invalid email format")
    
    elif field_type == 'password':
        if len(value) < 6:
            raise ValueError("Password must be at least 6 characters")
        if not re.search(r'\d', value):
            raise ValueError("Password must contain at least one number")
        if not re.search(r'[A-Za-z]', value):
            raise ValueError("Password must contain letters")
    
    elif field_type == 'name':
        if len(value) < 2:
            raise ValueError("Name too short")
        if not re.match(r'^[a-zA-ZÀ-ÿ\s-]+$', value):
            raise ValueError("Name contains invalid characters")
    
    return value

# ======================== DECORATORS ========================
def require_login(f):
    """Decorator to require user login"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user' not in session:
            return jsonify({"success": False, "message": "Unauthorized"}), 401
        return f(*args, **kwargs)
    return decorated_function

def handle_errors(f):
    """Decorator for error handling"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except ValueError as e:
            logger.warning(f"Validation error: {str(e)}")
            return jsonify({"success": False, "message": str(e)}), 400
        except FileNotFoundError:
            logger.error("Data file not found")
            return jsonify({"success": False, "message": "Data unavailable"}), 500
        except json.JSONDecodeError:
            logger.error("JSON parse error")
            return jsonify({"success": False, "message": "Invalid data format"}), 400
        except Exception as e:
            logger.error(f"Unexpected error: {str(e)}")
            return jsonify({"success": False, "message": "Server error"}), 500
    return decorated_function

# ======================== FILE OPERATIONS ========================
USERS_FILE = 'data/users.json'
CONSUMPTION_FILE = 'data/consumption.json'

def load_users():
    """Load users from JSON file with validation"""
    try:
        if os.path.exists(USERS_FILE):
            with open(USERS_FILE, 'r') as f:
                return json.load(f)
    except Exception as e:
        logger.error(f"Error loading users: {e}")
    return []

def save_users(users):
    """Save users to JSON file"""
    try:
        os.makedirs('data', exist_ok=True)
        with open(USERS_FILE, 'w') as f:
            json.dump(users, f, indent=2)
    except Exception as e:
        logger.error(f"Error saving users: {e}")
        raise

def load_consumption_data():
    """Load consumption data"""
    try:
        if os.path.exists(CONSUMPTION_FILE):
            with open(CONSUMPTION_FILE, 'r') as f:
                return json.load(f)
    except Exception as e:
        logger.error(f"Error loading consumption data: {e}")
    return {"monthly": [], "real_time": [], "iot_devices": []}

def save_consumption_data(data):
    """Save consumption data"""
    try:
        os.makedirs('data', exist_ok=True)
        with open(CONSUMPTION_FILE, 'w') as f:
            json.dump(data, f, indent=2)
    except Exception as e:
        logger.error(f"Error saving consumption data: {e}")
        raise


# ======================== ROUTES ========================
@app.route('/')
def index():
    """Serve main page"""
    logged_in = 'user' in session
    return render_template('index.html', logged_in=logged_in)

@app.route('/api/auth/register', methods=['POST'])
@handle_errors
def register():
    """Register a new user"""
    data = request.get_json()
    if not data:
        raise ValueError("Invalid JSON")
    
    name = sanitize_input(data.get('name', ''), 'name', 100)
    email = sanitize_input(data.get('email', ''), 'email', 255)
    password = sanitize_input(data.get('password', ''), 'password', 128)
    
    users = load_users()
    if any(u['email'] == email for u in users):
        raise ValueError("Email already registered")
    
    new_user = {
        "id": len(users) + 1,
        "name": name,
        "email": email,
        "password_hash": generate_password_hash(password),
        "registration_date": datetime.now().isoformat(),
        "settings": {"language": "fr"}
    }
    
    users.append(new_user)
    save_users(users)
    
    logger.info(f"New user registered: {email}")
    return jsonify({
        "success": True,
        "message": "Account created successfully",
        "user": {"name": name, "email": email}
    }), 201

@app.route('/api/auth/login', methods=['POST'])
@handle_errors
def login():
    """Login a user"""
    data = request.get_json()
    if not data:
        raise ValueError("Invalid JSON")
    
    email = sanitize_input(data.get('email', ''), 'email', 255)
    password = data.get('password', '')
    
    if not password:
        raise ValueError("Password required")
    
    users = load_users()
    user = next((u for u in users if u['email'] == email), None)
    
    if not user or not check_password_hash(user.get('password_hash', ''), password):
        logger.warning(f"Failed login attempt: {email}")
        raise ValueError("Invalid credentials")
    
    session['user'] = {
        'id': user['id'],
        'name': user['name'],
        'email': user['email'],
        'language': user.get('settings', {}).get('language', 'fr')
    }
    
    logger.info(f"User logged in: {email}")
    return jsonify({
        "success": True,
        "message": "Login successful",
        "user": session['user']
    }), 200

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    """Logout a user"""
    if 'user' in session:
        email = session['user'].get('email')
        logger.info(f"User logged out: {email}")
        session.pop('user', None)
    
    return jsonify({"success": True, "message": "Logged out"}), 200

@app.route('/api/auth/request-password-reset', methods=['POST'])
@handle_errors
def request_password_reset():
    """Request password reset - generate reset code"""
    data = request.get_json()
    if not data:
        raise ValueError("Invalid JSON")
    
    email = sanitize_input(data.get('email', ''), 'email', 255)
    
    # Check if user exists
    users = load_users()
    user = next((u for u in users if u['email'] == email), None)
    
    if not user:
        # For security, don't reveal if email exists
        raise ValueError("Si cet email existe, un code de réinitialisation sera envoyé")
    
    # Generate reset code
    reset_code = f"RESET-{random.randint(10000, 99999)}"
    password_reset_codes[email] = {
        'code': reset_code,
        'timestamp': datetime.now()
    }
    
    logger.info(f"Password reset requested for: {email}")
    
    # In production, send email here
    # For demo, return code (user will see in console)
    return jsonify({
        "success": True,
        "message": "Code de réinitialisation généré",
        "reset_code": reset_code  # In production, don't return this
    }), 200

@app.route('/api/auth/reset-password', methods=['POST'])
@handle_errors
def reset_password():
    """Reset password with code"""
    data = request.get_json()
    if not data:
        raise ValueError("Invalid JSON")
    
    email = sanitize_input(data.get('email', ''), 'email', 255)
    reset_code = data.get('reset_code', '').strip()
    new_password = data.get('new_password', '')
    
    if not reset_code or not new_password:
        raise ValueError("Code and password required")
    
    # Verify reset code
    if email not in password_reset_codes:
        raise ValueError("Code de réinitialisation invalide ou expiré")
    
    reset_entry = password_reset_codes[email]
    
    # Check if code matches
    if reset_entry['code'] != reset_code:
        raise ValueError("Code de réinitialisation invalide")
    
    # Check if code hasn't expired (15 minutes)
    if (datetime.now() - reset_entry['timestamp']).seconds > 900:
        del password_reset_codes[email]
        raise ValueError("Code expiré. Demandez un nouveau code.")
    
    # Validate password
    if len(new_password) < 6:
        raise ValueError("Password must be at least 6 characters")
    
    # Update user password
    users = load_users()
    user = next((u for u in users if u['email'] == email), None)
    
    if not user:
        raise ValueError("User not found")
    
    user['password_hash'] = generate_password_hash(new_password)
    save_users(users)
    
    # Clear reset code
    del password_reset_codes[email]
    
    logger.info(f"Password reset successful for: {email}")
    
    return jsonify({
        "success": True,
        "message": "Mot de passe réinitialisé avec succès"
    }), 200

@app.route('/api/consumption/monthly', methods=['GET'])
@handle_errors
def get_monthly_consumption():
    """Get monthly consumption data"""
    data = load_consumption_data()
    return jsonify(data.get('monthly', [])), 200

@app.route('/api/consumption/real_time', methods=['GET'])
@handle_errors
def get_real_time_consumption():
    """Get real-time consumption data"""
    data = load_consumption_data()
    return jsonify(data.get('real_time', [])), 200

@app.route('/api/consumption/real_time/update', methods=['GET'])
@handle_errors
def update_real_time():
    """Update real-time consumption with variation"""
    data = load_consumption_data()
    real_time = data.get('real_time', [])
    
    for item in real_time:
        item['consumption'] = max(0, item['consumption'] + random.randint(-5, 5))
    
    return jsonify(real_time), 200

@app.route('/api/advice', methods=['GET'])
@handle_errors
@require_login
def get_advice():
    """Get personalized energy saving advice"""
    data = load_consumption_data()
    monthly = data.get('monthly', [])
    
    if not monthly:
        return jsonify({"advice": "No data available"}), 200
    
    total = sum([m['consumption'] for m in monthly])
    avg = total / len(monthly) if monthly else 0
    prev_month = monthly[-2]['consumption'] if len(monthly) > 1 else avg
    
    # Check for 20% increase
    increase_pct = ((monthly[-1]['consumption'] - prev_month) / prev_month * 100) if prev_month > 0 else 0
    
    if increase_pct > 20:
        advice = f"⚠️ Votre consommation a augmenté de {increase_pct:.1f}% ce mois-ci! Vérifiez vos appareils électriques, climatisation ou chauffage."
    elif avg > 600:
        advice = "💡 Consommation élevée. Installez des LED et vérifiez vos appareils défaillants."
    elif avg > 500:
        advice = "🌡️ Réduisez la température du chauffe-eau de 2°C pour économiser 10%."
    else:
        advice = "✅ Excellente gestion énergétique! Continuez ainsi."
    
    return jsonify({"advice": advice}), 200

@app.route('/api/points', methods=['GET'])
@handle_errors
def get_points():
    """Get user points and badges"""
    data = load_consumption_data()
    monthly = data.get('monthly', [])
    
    total = sum([m['consumption'] for m in monthly])
    points = max(0, 10000 - total)
    badges = []
    
    if points > 8000:
        badges.append("Éco Champion")
    if points > 6000:
        badges.append("Éco Expert")
    if points > 4000:
        badges.append("Éco Avancé")
    if points > 2000:
        badges.append("Éco Débutant")
    
    return jsonify({"points": points, "badges": badges}), 200

@app.route('/api/trends', methods=['GET'])
@handle_errors
def get_trends():
    """Get consumption trends"""
    data = load_consumption_data()
    monthly = data.get('monthly', [])
    
    cumulative = []
    total = 0
    for m in monthly:
        total += m['consumption']
        cumulative.append(total)
    
    return jsonify({
        "labels": [m['month'] for m in monthly],
        "data": cumulative
    }), 200

@app.route('/api/co2', methods=['GET'])
@handle_errors
def get_co2():
    """Calculate CO2 emissions"""
    data = load_consumption_data()
    monthly = data.get('monthly', [])
    
    total = sum([m['consumption'] for m in monthly])
    co2 = round(total * 0.4, 2)  # 0.4 kg CO2 per kWh
    
    return jsonify({"co2": co2}), 200

@app.route('/api/iot-data', methods=['POST'])
@handle_errors
def receive_iot_data():
    """Receive IoT device data"""
    data = request.get_json()
    if not data:
        raise ValueError("Invalid JSON")
    
    device_id = sanitize_input(data.get('device_id', ''), 'text', 50)
    device_name = sanitize_input(data.get('device_name', ''), 'text', 100)
    
    try:
        consumption_value = float(data.get('consumption_value', 0))
    except ValueError:
        raise ValueError("Invalid consumption value")
    
    if consumption_value < 0:
        raise ValueError("Consumption cannot be negative")
    
    timestamp = data.get('timestamp', datetime.now().isoformat())
    
    consumption_data = load_consumption_data()
    if 'iot_devices' not in consumption_data:
        consumption_data['iot_devices'] = []
    
    iot_entry = {
        "device_id": device_id,
        "device_name": device_name,
        "consumption_value": consumption_value,
        "timestamp": timestamp
    }
    
    consumption_data['iot_devices'].append(iot_entry)
    if len(consumption_data['iot_devices']) > 100:
        consumption_data['iot_devices'] = consumption_data['iot_devices'][-100:]
    
    save_consumption_data(consumption_data)
    logger.info(f"IoT data received: {device_name} ({device_id})")
    
    return jsonify({
        "success": True,
        "message": "Data received",
        "data_received": iot_entry
    }), 201

@app.route('/api/settings', methods=['POST'])
@handle_errors
@require_login
def save_settings():
    """Save user settings"""
    data = request.get_json()
    if not data:
        raise ValueError("Invalid JSON")
    
    language = data.get('language', 'fr')
    if language not in ['fr', 'en', 'ar']:
        raise ValueError("Invalid language")
    
    users = load_users()
    user = next((u for u in users if u['email'] == session['user']['email']), None)
    
    if not user:
        raise ValueError("User not found")
    
    user['settings']['language'] = language
    save_users(users)
    session['user']['language'] = language
    
    return jsonify({"success": True, "message": "Settings saved"}), 200

# ======================== ERROR HANDLERS ========================
@app.errorhandler(404)
def not_found(error):
    return jsonify({"success": False, "message": "Not found"}), 404

@app.errorhandler(500)
def server_error(error):
    logger.error(f"Server error: {error}")
    return jsonify({"success": False, "message": "Server error"}), 500

if __name__ == '__main__':
    # Set debug based on environment
    debug_mode = os.environ.get('FLASK_ENV') != 'production'
    # Listen on all interfaces (0.0.0.0) to allow connections from any device
    host = '0.0.0.0' if debug_mode else os.environ.get('HOST', '0.0.0.0')
    port = int(os.environ.get('PORT', 5000))
    use_public = os.environ.get('PUBLIC') == 'true'
    
    print(f"\n{'='*60}")
    print(f"🌐 EcoEnergy Pro Server Starting")
    print(f"{'='*60}")
    print(f"📍 Access from this machine: http://127.0.0.1:{port}")
    print(f"📱 Access from other devices: http://<your-computer-ip>:{port}")
    print(f"💡 To find your computer IP: Run 'ipconfig' in Windows")
    
    # Setup ngrok for public access if requested
    if use_public:
        try:
            print(f"\n🔗 Setting up public URL with ngrok...")
            from pyngrok import ngrok
            public_url = ngrok.connect(port, "http")
            print(f"✅ PUBLIC URL: {public_url}")
            print(f"🎯 Share this link for your competition!")
        except ImportError:
            print(f"⚠️  pyngrok not installed. Run: pip install pyngrok")
            print(f"   Or use: set PUBLIC=false && python app.py")
        except Exception as e:
            print(f"⚠️  Ngrok error: {e}")
            print(f"   Continuing without public URL...")
    
    print(f"{'='*60}\n")
    app.run(debug=debug_mode, port=port, host=host, threaded=True)