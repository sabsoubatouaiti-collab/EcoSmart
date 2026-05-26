# EcoEnergy Pro - Firewall Setup Script
# Run this as Administrator to enable remote mobile access

Write-Host "======================================"
Write-Host "EcoEnergy Pro - Firewall Configuration"
Write-Host "======================================"
Write-Host ""

# Check if running as admin
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")

if (-not $isAdmin) {
    Write-Host "ERROR: This script must run as Administrator!" -ForegroundColor Red
    Write-Host ""
    Write-Host "HOW TO FIX:" -ForegroundColor Yellow
    Write-Host "1. Right-click on PowerShell"
    Write-Host "2. Select 'Run as Administrator'"
    Write-Host "3. Run this command:"
    Write-Host "   cd C:\Users\Asus\Desktop\prjt"
    Write-Host "   .\FIREWALL_SETUP.ps1"
    Write-Host ""
    exit 1
}

Write-Host "✓ Running as Administrator" -ForegroundColor Green
Write-Host ""

# Add firewall rule
Write-Host "Adding firewall rule for port 5000..." -ForegroundColor Cyan
netsh advfirewall firewall add rule name="EcoEnergy Pro" dir=in action=allow protocol=tcp localport=5000 description="Allow EcoEnergy Pro mobile access"

Write-Host ""
Write-Host "✓ Firewall configured successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "======================================"
Write-Host "NEXT STEPS"
Write-Host "======================================"
Write-Host "1. Make sure your Flask server is running"
Write-Host "2. On your phone (same WiFi), open browser:"
Write-Host "   http://192.168.1.26:5000"
Write-Host "3. You should see the EcoEnergy Pro login page"
Write-Host ""
Write-Host "Server running at: http://192.168.1.26:5000"
Write-Host "======================================"
