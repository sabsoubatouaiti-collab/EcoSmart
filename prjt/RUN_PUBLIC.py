#!/usr/bin/env python3
"""
EcoEnergy Pro - Public Access Mode
Share your app link with anyone, anywhere!
"""
import os
import sys
import subprocess
import time

def install_pyngrok():
    """Install pyngrok if not already installed"""
    try:
        import pyngrok
        print("✓ pyngrok already installed")
        return True
    except ImportError:
        print("📦 Installing pyngrok...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "pyngrok", "-q"])
            print("✓ pyngrok installed successfully")
            return True
        except Exception as e:
            print(f"✗ Error installing pyngrok: {e}")
            return False

def main():
    print("\n" + "="*60)
    print("🌍 EcoEnergy Pro - PUBLIC ACCESS MODE")
    print("="*60 + "\n")
    
    # Install pyngrok
    if not install_pyngrok():
        print("\n⚠️  Could not install pyngrok")
        print("Install manually: pip install pyngrok")
        sys.exit(1)
    
    # Import after installation
    from pyngrok import ngrok
    
    print("🔗 Starting Flask server with public URL...\n")
    
    try:
        # Start ngrok tunnel
        print("⏳ Creating public tunnel...")
        public_url = ngrok.connect(5000, "http")
        print(f"\n✅ PUBLIC URL CREATED:\n")
        print(f"   {public_url}\n")
        print("📱 Share this link with anyone for the competition!")
        print("⏰ Link is active as long as this script runs\n")
        
        # Display info
        print("="*60)
        print("📊 CONNECTION INFO:")
        print("="*60)
        print(f"Local:  http://127.0.0.1:5000")
        print(f"WiFi:   http://192.168.1.26:5000")
        print(f"PUBLIC: {public_url}")
        print("="*60 + "\n")
        
        # Keep running
        print("Press Ctrl+C to stop\n")
        ngrok_process = ngrok.get_ngrok_process()
        ngrok_process.proc.wait()
        
    except KeyboardInterrupt:
        print("\n\n🛑 Shutting down...")
        ngrok.kill()
        print("✓ Done!")
    except Exception as e:
        print(f"\n❌ Error: {e}")
        ngrok.kill()
        sys.exit(1)

if __name__ == "__main__":
    main()
