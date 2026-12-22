@echo off
title Smash Speed Launcher
echo ========================================================
echo               SMASH SPEED LAUNCHER
echo          "Every smash has a number."
echo ========================================================
echo.

echo [1/2] Starting Flask Computer Vision Backend on port 5000...
start "Smash Speed - Backend (Flask)" cmd /k "cd /d "%~dp0backend" && python app.py"

echo [2/2] Starting Next.js Production Frontend on port 3000...
start "Smash Speed - Frontend (Next.js)" cmd /k "cd /d "%~dp0frontend" && npm.cmd start"

echo.
echo Waiting 3 seconds for servers to initialize...
timeout /t 3 /nobreak >nul

echo Opening Smash Speed in your browser...
start http://localhost:3000

echo.
echo ========================================================
echo Smash Speed is now running!
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo ========================================================
echo Keep the backend and frontend terminal windows open.
pause
