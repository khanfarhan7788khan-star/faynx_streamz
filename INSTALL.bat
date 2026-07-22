@echo off
title FAYNX STREAMX - Setup
color 0D
echo.
echo  ╔══════════════════════════════════════════╗
echo  ║       FAYNX STREAMX  v1.0  SETUP        ║
echo  ╚══════════════════════════════════════════╝
echo.

node --version >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Node.js is NOT installed.
    echo  Download: https://nodejs.org/en/download
    echo.
    pause & exit /b 1
)
if not exist "package.json" (
    echo  [ERROR] Run this from inside the StreamVault folder.
    echo  The folder should contain package.json
    echo.
    pause & exit /b 1
)

echo  Node.js detected:
node --version
echo.
echo  [1/3] Installing packages  (firebase + next.js)...
echo        This takes 2-4 minutes the first time.
echo.
call npm install
if errorlevel 1 (
    echo  [ERROR] npm install failed.
    echo  Try: npm install --legacy-peer-deps
    pause & exit /b 1
)

echo.
echo  [2/3] Configuring .env.local...
if not exist ".env.local" (
    copy ".env.local.example" ".env.local" >nul
    echo  Created .env.local
    echo.
    echo  ┌─────────────────────────────────────────┐
    echo  │  ACTION REQUIRED: Add your TMDB API key │
    echo  │                                         │
    echo  │  1. Visit: themoviedb.org/settings/api  │
    echo  │  2. Sign up FREE and get your key       │
    echo  │  3. Paste it in the Notepad that opens  │
    echo  │  4. Save the file and close Notepad     │
    echo  │                                         │
    echo  │  Firebase is already pre-configured ✓   │
    echo  └─────────────────────────────────────────┘
    echo.
    pause
    notepad ".env.local"
) else (
    echo  .env.local already exists - skipping.
)

echo.
echo  [3/3] Starting FAYNX STREAMX...
echo.
echo  ╔══════════════════════════════════════════╗
echo  ║  Open your browser at:                  ║
echo  ║  http://localhost:3000                  ║
echo  ║                                         ║
echo  ║  Press Ctrl+C to stop the server        ║
echo  ╚══════════════════════════════════════════╝
echo.
call npm run dev
