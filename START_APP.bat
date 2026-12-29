@echo off
title Subbu Men's Parlour - Local Server Launcher
echo ============================================
echo   Starting Subbu Men's Parlour
echo ============================================
echo.
start "Subbu Backend (Port 3001)" cmd /k "cd /d "%~dp0server" && npm start"
timeout /t 2 /nobreak > nul
start "Subbu Frontend (Port 5173)" cmd /k "cd /d "%~dp0" && npm run dev"
echo.
echo Both servers started!
echo Website: http://localhost:5173
echo Admin:   http://localhost:5173/admin
echo API:     http://localhost:3001/api/health
echo.
pause
