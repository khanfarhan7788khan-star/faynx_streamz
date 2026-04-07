@echo off
titleFaynx Streamx Setup
color 0A
echo.
echo  ============================================
echo  Faynx Streamx - One-Click Setup
echo  ============================================
echo.

:: Check Node.js installed
node --version >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Node.js is not installed!
    echo.
    echo  Please download and install Node.js from:
    echo  https://nodejs.org/en/download
    echo.
    echo  After installing, run this script again.
    echo.
    pause
    exit /b 1
)

:: Check we're in the right folder
if not exist "package.json" (
    echo  [ERROR] package.json not found!
    echo.
    echo  Make sure you run this from INSIDE theFaynx Streamx folder.
    echo  The folder should contain: package.json, src/, public/
    echo.
    pause
    exit /b 1
)

echo  Node.js found: 
node --version
echo.
echo  [1/3] Installing packages (firebase + next.js)...
echo  This takes 2-4 minutes on first run.
echo.
call npm install
if errorlevel 1 (
    echo.
    echo  [ERROR] npm install failed!
    echo  Try running: npm install --legacy-peer-deps
    pause
    exit /b 1
)

echo.
echo  [2/3] Configuring environment...
if not exist ".env.local" (
    copy ".env.local.example" ".env.local" >nul
    echo  Created .env.local
    echo.
    echo  ============================================
    echo   ACTION REQUIRED: Add your TMDB API key
    echo  ============================================
    echo.
    echo  1. Go to: https://www.themoviedb.org/settings/api
    echo  2. Sign up FREE and create an API key
    echo  3. In the file that opens, replace:
    echo     your_tmdb_api_key_here
    echo     with your actual key
    echo  4. Save and close Notepad
    echo.
    echo  Firebase is already pre-configured - no changes needed!
    echo.
    pause
    notepad ".env.local"
) else (
    echo  .env.local already configured
)

echo.
echo  [3/3] StartingFaynx Streamx...
echo.
echo  ============================================
echo   Open your browser at: http://localhost:3000
echo   Press Ctrl+C in this window to stop
echo  ============================================
echo.
call npm run dev
