@echo off
REM Master Startup Script for Task Management App
REM This starts both backend and frontend servers

echo.
echo =========================================
echo   TASK MANAGEMENT APP - STARTUP WIZARD
echo =========================================
echo.
echo This script will start:
echo   1. Backend (FastAPI) on http://localhost:8000
echo   2. Frontend (React) on http://localhost:5173
echo.
echo You will need TWO terminal windows!
echo.
pause

REM Check if running from correct directory
if not exist backend (
    echo.
    echo ERROR: backend folder not found!
    echo Please run this script from the project root directory
    echo (where the backend and frontend folders are)
    echo.
    pause
    exit /b 1
)

if not exist frontend (
    echo.
    echo ERROR: frontend folder not found!
    echo Please run this script from the project root directory
    echo.
    pause
    exit /b 1
)

echo.
echo =========================================
echo   Step 1: Starting Backend...
echo =========================================
echo.

REM Start backend in new window
start "Task Management - Backend Server" cmd /k "call start_backend.bat"

echo Waiting for backend to start... (5 seconds)
timeout /t 5 /nobreak

echo.
echo =========================================
echo   Step 2: Starting Frontend...
echo =========================================
echo.

REM Start frontend in new window
start "Task Management - Frontend Server" cmd /k "call start_frontend.bat"

echo.
echo =========================================
echo   BOTH SERVERS STARTING!
echo =========================================
echo.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo.
echo Two new windows should have opened.
echo If not, run these commands manually:
echo.
echo   Backend: start_backend.bat
echo   Frontend: start_frontend.bat
echo.
pause
