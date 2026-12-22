@echo off
title Smash Speed Dev Launcher
echo ========================================================
echo         SMASH SPEED DEV LAUNCHER (HOT RELOAD)
echo ========================================================
echo.

start "Smash Speed - Backend" cmd /k "cd /d "%~dp0backend" && python app.py"
start "Smash Speed - Frontend (Dev)" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"

timeout /t 3 /nobreak >nul
start http://localhost:3000
