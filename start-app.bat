@echo off
echo.
echo ╔════════════════════════════════════════════════════════╗
echo ║     Aarogya Connect - Quick Start                     ║
echo ╚════════════════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js 20+ first.
    echo    Download from: https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Docker is running
docker ps >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Docker is not running. Please start Docker Desktop.
    pause
    exit /b 1
)

echo ✓ Node.js and Docker are available
echo.

REM Run the quick start script
echo Running setup verification...
node scripts/quick-start.js

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Setup verification failed. Please check the errors above.
    pause
    exit /b 1
)

echo.
echo ═══════════════════════════════════════════════════════
echo.
echo 🚀 Starting all services...
echo.
echo Press Ctrl+C to stop all services
echo.

REM Start all services
npm run dev
