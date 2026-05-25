@echo off
title KR OOP Launcher

echo Starting backend...
start "Backend - FastAPI" cmd /k "cd /d %~dp0backend && py -m uvicorn main:app --reload"

timeout /t 3 > nul

echo Starting frontend...
start "Frontend - Vite" cmd /k "cd /d %~dp0frontend && npm.cmd run dev"

timeout /t 3 > nul

echo Opening browser...
start http://localhost:5173/

echo.
echo Project launched.
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo.
pause