@echo off
echo ================================================
echo   Faynx Streamx with Firebase Auth - Setup
echo ================================================
echo.

if not exist "package.json" (
    echo ERROR: Run this from the Faynx Streamx folder!
    pause & exit /b 1
)

echo [1/3] Installing dependencies (firebase + next.js)...
call npm install
if errorlevel 1 (
    echo ERROR: npm install failed. Download Node.js from https://nodejs.org
    pause & exit /b 1
)

echo.
echo [2/3] Setting up environment...
if not exist ".env.local" (
    copy .env.local.example .env.local
    echo Created .env.local
    echo.
    echo IMPORTANT: Add your TMDB API key!
    echo  - Get free key: https://www.themoviedb.org/settings/api
    echo  - Firebase keys are already pre-filled
    echo.
    notepad .env.local
) else (
    echo .env.local already exists
)

echo.
echo [3/3] Starting Faynx Streamx...
echo.
echo  Open browser: http://localhost:3000
echo  Firebase Auth: Email, Google, GitHub sign-in ready!
echo  Press Ctrl+C to stop.
echo.
call npm run dev
