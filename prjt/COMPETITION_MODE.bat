@echo off
REM EcoEnergy Pro - Competition Mode (Public Access)
REM One click to get a PUBLIC URL for judges!

cd /d "%~dp0"

echo.
echo ====================================================================
echo           ECOENERGY PRO - COMPETITION MODE
echo ====================================================================
echo.
echo Installing pyngrok for public access...

pip install pyngrok -q

echo Starting your app with PUBLIC URL...
echo.

set PUBLIC=true
python app.py

pause
