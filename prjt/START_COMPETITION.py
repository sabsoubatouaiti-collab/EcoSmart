#!/usr/bin/env python3
"""
EcoEnergy Pro - Competition Mode (Public Access)
One script to rule them all - Local + WiFi + PUBLIC!
"""
import os
import sys
import subprocess
import time
import threading
from pathlib import Path

# Add project to path
sys.path.insert(0, str(Path(__file__).parent))

def install_requirements():
    """Install required packages"""
    packages = ['pyngrok', 'flask', 'requests', 'werkzeug']
    for pkg in packages:
        try:
            __import__(pkg.replace('-', '_'))
        except ImportError:
            print(f"📦 Installing {pkg}...")
            subprocess.check_call([sys.executable, "-m", "pip", "install", pkg, "-q"])
    print("✓ All packages ready\n")

def start_flask_server():
    """Start Flask app in background"""
    try:
        import app as flask_app
        print("🔥 Flask server starting...")
        time.sleep(1)
        flask_app.app.run(
            host='0.0.0.0',
            port=5000,
            debug=True,
            use_reloader=False,
            threaded=True
        )
    except Exception as e:
        print(f"❌ Flask error: {e}")
        sys.exit(1)

def setup_ngrok_tunnel():
    """Setup ngrok tunnel and display URL"""
    try:
        from pyngrok import ngrok, conf
        
        # Wait for Flask to start
        print("⏳ Waiting for Flask server...")
        time.sleep(3)
        
        print("🔗 Creating public tunnel with ngrok...")
        public_url = ngrok.connect(5000, "http")
        
        print("\n" + "="*70)
        print("✅ SUCCESS! YOUR APP IS NOW PUBLIC!")
        print("="*70)
        print(f"\n📱 PUBLIC URL (share this!):\n   {public_url}\n")
        print("Local Access:  http://127.0.0.1:5000")
        print("WiFi Access:   http://192.168.1.26:5000")
        print(f"PUBLIC Access: {public_url}")
        print("\n" + "="*70)
        print("🎯 Use the PUBLIC URL for your competition!")
        print("⏰ Link stays active while this script runs")
        print("="*70 + "\n")
        
        # Keep tunnel alive
        ngrok_process = ngrok.get_ngrok_process()
        ngrok_process.proc.wait()
        
    except KeyboardInterrupt:
        print("\n\n🛑 Shutting down...")
        try:
            ngrok.kill()
        except:
            pass
    except Exception as e:
        print(f"⚠️  Ngrok error: {e}")
        print("But Flask is still running locally!")

def main():
    print("\n" + "="*70)
    print("🌍 EcoEnergy Pro - COMPETITION MODE")
    print("="*70)
    print("Starting with: Local + WiFi + PUBLIC access")
    print("="*70 + "\n")
    
    # Install packages
    print("📦 Checking packages...")
    install_requirements()
    
    # Start Flask in background
    flask_thread = threading.Thread(target=start_flask_server, daemon=False)
    flask_thread.start()
    
    # Setup ngrok tunnel
    setup_ngrok_tunnel()

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n✓ Stopped!")
        sys.exit(0)
