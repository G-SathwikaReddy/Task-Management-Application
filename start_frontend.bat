@echo off
REM Start Frontend Server for Task Management App
REM This script starts the Vite development server

echo.
echo ========================================
echo   Starting Task Management Frontend
echo ========================================
echo.

REM Change to frontend directory
cd frontend

REM Check if node_modules exists
if not exist node_modules (
    echo Installing npm dependencies...
    call npm install
)

REM Start the dev server
echo.
echo ========================================
echo   Frontend running on:
echo   http://localhost:5173
echo ========================================
echo.
echo Make sure backend is running!
echo Run start_backend.bat in another window
echo.
echo Press Ctrl+C to stop
echo.

call npm run dev

pause
