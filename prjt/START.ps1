# ============================================================
# EcoEnergy Pro - PowerShell Startup Script
# ============================================================

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  EcoEnergy Pro - Application Launcher" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Check Python is installed
try {
    $pythonVersion = python --version 2>&1
    Write-Host "[✓] Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Python not found! Please install Python 3.x" -ForegroundColor Red
    Write-Host "Visit: https://www.python.org/downloads/" -ForegroundColor Yellow
    exit 1
}

Write-Host ""

# Navigate to project directory
$projectPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectPath
Write-Host "[✓] Project directory: $projectPath" -ForegroundColor Green
Write-Host ""

# Check dependencies
Write-Host "[*] Checking dependencies..." -ForegroundColor Yellow
$flaskCheck = pip show flask 2>&1 | Select-String "Name: Flask"

if (-not $flaskCheck) {
    Write-Host "[!] Installing dependencies from requirements.txt..." -ForegroundColor Yellow
    pip install -r requirements.txt
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
}

Write-Host "[✓] Dependencies OK" -ForegroundColor Green
Write-Host ""

# Check data directory
if (-not (Test-Path "data")) {
    Write-Host "[*] Creating data directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path "data" -Force | Out-Null
}

Write-Host "[✓] Data directory OK" -ForegroundColor Green
Write-Host ""

# Start the application
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting EcoEnergy Pro..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "[*] Server starting on http://127.0.0.1:5000" -ForegroundColor Green
Write-Host "[*] Press CTRL+C to stop" -ForegroundColor Yellow
Write-Host ""
Write-Host "Test Credentials:" -ForegroundColor Cyan
Write-Host "  Email:    demo@ecoenergy.com" -ForegroundColor Green
Write-Host "  Password: demo123" -ForegroundColor Green
Write-Host ""
Write-Host "========================================`n" -ForegroundColor Cyan

# Run the app
python app.py

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n[ERROR] Application failed to start" -ForegroundColor Red
    Write-Host "Please check the error messages above" -ForegroundColor Red
    exit 1
}
