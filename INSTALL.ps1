Write-Host ""
Write-Host "  ============================================" -ForegroundColor Cyan
Write-Host "  Faynx Streamx - Setup Script" -ForegroundColor Cyan
Write-Host "  ============================================" -ForegroundColor Cyan
Write-Host ""

# Check Node
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "  [ERROR] Node.js not installed!" -ForegroundColor Red
    Write-Host "  Download from: https://nodejs.org" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"; exit 1
}

if (-not (Test-Path "package.json")) {
    Write-Host "  [ERROR] Run this from inside theFaynx Streamx folder!" -ForegroundColor Red
    Read-Host "Press Enter to exit"; exit 1
}

Write-Host "  [1/3] Installing packages..." -ForegroundColor Green
npm install
if ($LASTEXITCODE -ne 0) { Write-Host "  npm install failed!" -ForegroundColor Red; Read-Host; exit 1 }

Write-Host ""
Write-Host "  [2/3] Configuring environment..." -ForegroundColor Green
if (-not (Test-Path ".env.local")) {
    Copy-Item ".env.local.example" ".env.local"
    Write-Host ""
    Write-Host "  ACTION: Add your TMDB API key to .env.local" -ForegroundColor Yellow
    Write-Host "  Get free key: https://www.themoviedb.org/settings/api" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to open .env.local in Notepad"
    Start-Process notepad ".env.local" -Wait
}

Write-Host ""
Write-Host "  [3/3] LaunchingFaynx Streamx..." -ForegroundColor Green
Write-Host ""
Write-Host "  Open browser: http://localhost:3000" -ForegroundColor Cyan
Write-Host "  Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""
npm run dev
