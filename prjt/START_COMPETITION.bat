@echo off
REM EcoEnergy Pro - Competition Mode (Public Access)
REM Easy one-click to share your app!

echo.
echo ====================================================================
echo     ECOENERGY PRO - COMPETITION MODE (Public Access)
echo ====================================================================
echo.

REM Install pyngrok if needed
python -c "import pyngrok" >nul 2>&1
if %errorLevel% neq 0 (
    echo Installing pyngrok...
    pip install pyngrok -q
    if %errorLevel% neq 0 (
        echo Error installing pyngrok. Try manual install:
        echo   pip install pyngrok
        pause
        exit /b 1
    )
)

echo.
echo Starting your app with PUBLIC access...
echo.

python -c "
import sys
sys.path.insert(0, '.')
from pyngrok import ngrok
import time
import threading

# Start Flask server
print('Starting Flask server...')
from app import app
flask_thread = threading.Thread(target=lambda: app.run(host='0.0.0.0', port=5000, debug=True, use_reloader=False, threaded=True), daemon=False)
flask_thread.start()

# Wait for Flask to start
print('Waiting for server startup...')
time.sleep(3)

# Create ngrok tunnel
print('Creating public URL...')
public_url = ngrok.connect(5000, 'http')

print('')
print('='*70)
print('SUCCESS! Your app is now PUBLIC!')
print('='*70)
print(f'PUBLIC URL: {public_url}')
print('')
print('Local:  http://127.0.0.1:5000')
print('WiFi:   http://192.168.1.26:5000')
print(f'PUBLIC: {public_url}')
print('='*70)
print('Share the PUBLIC URL with your competition judges!')
print('Press Ctrl+C to stop')
print('='*70)
print('')

# Keep running
try:
    flask_thread.join()
except KeyboardInterrupt:
    print('Shutting down...')
    ngrok.kill()
"

pause
