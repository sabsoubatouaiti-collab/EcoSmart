# EcoEnergy Pro - Competition Mode (Public Access)
# One click to get a PUBLIC URL for judges!

Write-Host ""
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host "         ECOENERGY PRO - COMPETITION MODE" -ForegroundColor Green
Write-Host "====================================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Installing pyngrok for public access..." -ForegroundColor Yellow
python -m pip install pyngrok -q 2>$null

Write-Host "Starting your app with PUBLIC URL..." -ForegroundColor Yellow
Write-Host ""

$env:PUBLIC = "true"
python app.py

Read-Host "Press Enter to exit"
