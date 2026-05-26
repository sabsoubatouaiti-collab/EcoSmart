#!/usr/bin/env python3
"""Start Flask with ngrok public URL"""
import os
import sys
import time
import threading

# Force PUBLIC mode
os.environ['PUBLIC'] = 'true'

def start_app():
    """Start the Flask app"""
    from app import app
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False, threaded=True)

# Start Flask in thread
print("🚀 Starting Flask server...\n")
flask_thread = threading.Thread(target=start_app, daemon=False)
flask_thread.start()

# Wait for Flask to start
time.sleep(3)

# Start ngrok tunnel
print("🔗 Creating public URL with ngrok...\n")
try:
    from pyngrok import ngrok
    public_url = ngrok.connect(5000, "http")
    
    print("="*70)
    print("✅ SUCCESS!")
    print("="*70)
    print(f"\n📱 YOUR PUBLIC URL:\n")
    print(f"   🌍 {public_url}\n")
    print("="*70)
    print("Local:  http://127.0.0.1:5000")
    print("WiFi:   http://192.168.1.26:5000")
    print(f"PUBLIC: {public_url}")
    print("="*70)
    print("\n✅ Share the PUBLIC URL with judges!")
    print("⏰ Keep this running while testing/competing!")
    print("\nPress Ctrl+C to stop\n")
    
    # Keep running
    ngrok_process = ngrok.get_ngrok_process()
    ngrok_process.proc.wait()
    
except KeyboardInterrupt:
    print("\n\n🛑 Stopped!")
    try:
        ngrok.kill()
    except:
        pass
except Exception as e:
    print(f"❌ Error: {e}")
    import traceback
    traceback.print_exc()
