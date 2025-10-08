@echo off
echo Starting PeerVerse Development Environment...
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd BACKEND && node server.js"

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server" cmd /k "cd FRONTEND\frontone && npm start"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
pause