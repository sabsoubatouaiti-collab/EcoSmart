@echo off
REM ============================================================
REM EcoEnergy Pro - Complete Setup & Launch Script
REM Version: 2.0 (Multi-Device Ready)
REM Date: April 27, 2026
REM ============================================================

cls
echo.
echo ========================================
echo  EcoEnergy Pro - Multi-Device Edition
echo  Version 2.0
echo ========================================
echo.

REM Check Python is installed
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python not found!
    echo Please install Python 3.x from https://www.python.org/downloads/
    pause
    exit /b 1
)

echo [OK] Python is installed
echo.

REM Check if data directories exist
if not exist "data" (
    echo [CREATE] Creating data directory...
    mkdir data
)

REM Check dependencies
echo [CHECK] Verifying dependencies...
python -c "import flask" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [INSTALL] Installing Flask...
    pip install -q Flask==2.3.3 Werkzeug==2.3.7 python-dotenv==1.0.0
)

echo.
echo ========================================
echo  Server Configuration
echo ========================================
echo.

REM Get local IP
for /f "tokens=2 delims=: " %%a in ('ipconfig ^| find /i "IPv4 Address"') do set LOCAL_IP=%%a

if "%LOCAL_IP%"=="" (
    set LOCAL_IP=192.168.1.26
)

echo Local IP Address: %LOCAL_IP%
echo.
echo Starting EcoEnergy Pro...
echo.

REM Start the server
python app.py

REM If server crashes
echo.
echo [ERROR] Server stopped unexpectedly!
echo Check the error messages above.
echo.
pause
