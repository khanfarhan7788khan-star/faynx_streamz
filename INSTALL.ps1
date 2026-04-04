Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Faynx Streamx - Setup Script" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path "package.json")) {
    Write-Host "ERROR: package.json not found!" -ForegroundColor Red
    Write-Host "Please run this script from inside the Faynx Streamx folder." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Step 1: Installing dependencies..." -ForegroundColor Green
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: npm install failed. Is Node.js installed?" -ForegroundColor Red
    Write-Host "Download Node.js from: https://nodejs.org" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Step 2: Setting up .env.local..." -ForegroundColor Green
if (-not (Test-Path ".env.local")) {
    Copy-Item ".env.local.example" ".env.local"
    Write-Host "Created .env.local" -ForegroundColor Green
    Write-Host ""
    Write-Host "IMPORTANT: Add your free TMDB API key!" -ForegroundColor Yellow
    Write-Host "1. Visit: https://www.themoviedb.org/settings/api" -ForegroundColor White
    Write-Host "2. Sign up and create a free API key" -ForegroundColor White
    Write-Host "3. Opening .env.local for editing..." -ForegroundColor White
    Write-Host ""
    Start-Process notepad ".env.local" -Wait
} else {
    Write-Host ".env.local already exists" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Step 3: Starting Faynx Streamx..." -ForegroundColor Green
Write-Host ""
Write-Host "Open your browser at: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the server." -ForegroundColor Gray
Write-Host ""
npm run dev
