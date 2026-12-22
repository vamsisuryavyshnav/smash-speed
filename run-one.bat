@echo off
title Smash Speed - One Server
echo Starting Smash Speed (frontend + API) on http://localhost:5000 ...
echo.
cd /d "%~dp0backend"
start "" http://localhost:5000
python app.py
