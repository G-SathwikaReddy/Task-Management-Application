@echo off
REM Start Backend Server for Task Management App
REM This script starts the FastAPI backend server

echo.
echo ========================================
echo   Starting Task Management Backend
echo ========================================
echo.

REM Change to backend directory
cd backend

REM Create virtual environment if it doesn't exist
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies
echo Installing dependencies...
pip install fastapi uvicorn sqlalchemy requests -q

REM Start the server
echo.
echo ========================================
echo   Backend running on:
echo   http://localhost:8000
echo ========================================
echo.
echo Press Ctrl+C to stop the server
echo.

python -m uvicorn main:app --reload --port 8000

pause
