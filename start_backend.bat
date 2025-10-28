@echo off
echo ========================================
echo Cinema Booking System - Backend Setup
echo ========================================
echo.

cd /d "%~dp0"

echo Step 1: Applying database migrations...
python manage.py migrate

echo.
echo Step 2: Starting Django server...
echo Backend will be available at: http://localhost:8000
echo Admin panel at: http://localhost:8000/admin
echo API at: http://localhost:8000/api
echo.
echo Press Ctrl+C to stop the server
echo.

python manage.py runserver
