@echo off
REM EcoEnergy Pro - Firewall Setup (Admin Required)
REM Run this as Administrator to enable remote mobile access

echo ======================================
echo EcoEnergy Pro - Firewall Configuration
echo ======================================
echo.

REM Check for admin rights
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo ERROR: This script must run as Administrator!
    echo.
    echo HOW TO FIX:
    echo 1. Right-click on Command Prompt or PowerShell
    echo 2. Select "Run as Administrator"
    echo 3. Navigate to: C:\Users\Asus\Desktop\prjt
    echo 4. Run: FIREWALL_SETUP.bat
    echo.
    pause
    exit /b 1
)

echo Adding firewall rule for port 5000...
netsh advfirewall firewall add rule name="EcoEnergy Pro" dir=in action=allow protocol=tcp localport=5000 description="Allow EcoEnergy Pro mobile access"

echo.
echo ======================================
echo NEXT STEPS
echo ======================================
echo 1. Make sure your Flask server is running
echo 2. On your phone (same WiFi), open browser:
echo    http://192.168.1.26:5000
echo 3. You should see the EcoEnergy Pro login page
echo.
echo Server IP: 192.168.1.26:5000
echo ======================================
echo.
pause
