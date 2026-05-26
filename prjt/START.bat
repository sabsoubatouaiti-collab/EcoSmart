@echo off
REM ============================================================
REM EcoEnergy Pro - Startup Script
REM ============================================================

cls
echo.
echo ========================================
echo   EcoEnergy Pro - Application Launcher
echo ========================================
echo.

REM Check Python is installed
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python not found! Please install Python 3.x
    echo Visit: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo [✓] Python found
echo.

REM Navigate to project directory
cd /d "%~dp0"
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Cannot access project directory
    pause
    exit /b 1
)

echo [✓] Project directory: %CD%
echo.

REM Check if requirements installed
echo [*] Checking dependencies...
pip show flask >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [!] Installing dependencies from requirements.txt...
    pip install -r requirements.txt
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install dependencies
        pause
        exit /b 1
    )
)

echo [✓] Dependencies OK
echo.

REM Check if data directory exists
if not exist "data" (
    echo [*] Creating data directory...
    mkdir data
)

echo [✓] Data directory OK
echo.

REM Start the application
echo ========================================
echo Starting EcoEnergy Pro...
echo ========================================
echo.
echo [*] Server starting on http://127.0.0.1:5000
echo [*] Press CTRL+C to stop
echo.
echo Test Credentials:
echo   Email:    demo@ecoenergy.com
echo   Password: demo123
echo.
echo ========================================
echo.

python app.py

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Application failed to start
    echo Please check the error messages above
    pause
    exit /b 1
)

pause
