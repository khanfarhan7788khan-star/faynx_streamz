@echo off
echo ================================================
echo   Faynx Streamx - Setup Script
echo ================================================
echo.

:: Check if we're in the right folder
if not exist "package.json" (
    echo ERROR: package.json not found!
    echo Please run this script from the Faynx Streamx folder.
    pause
    exit /b 1
)

echo Step 1: Installing dependencies (this may take 2-3 minutes)...
echo.
call npm install
if errorlevel 1 (
    echo ERROR: npm install failed. Make sure Node.js is installed.
    echo Download Node.js from: https://nodejs.org
    pause
    exit /b 1
)

echo.
echo Step 2: Setting up environment file...
if not exist ".env.local" (
    copy .env.local.example .env.local
    echo Created .env.local from example
    echo.
    echo IMPORTANT: You need a free TMDB API key!
    echo 1. Go to: https://www.themoviedb.org/settings/api
    echo 2. Sign up for free and create an API key
    echo 3. Open .env.local with Notepad and replace:
    echo    your_tmdb_api_key_here
    echo    with your actual API key
    echo.
    notepad .env.local
) else (
    echo .env.local already exists, skipping...
)

echo.
echo Step 3: Starting the development server...
echo.
echo Once started, open your browser and go to:
echo    http://localhost:3000
echo.
echo Press Ctrl+C to stop the server.
echo.
call npm run dev
