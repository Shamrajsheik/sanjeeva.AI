# Sanjeeva Pro Backend Startup Script for Windows PowerShell
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   Sanjeeva Pro Healthcare Backend" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Check if virtual environment exists
if (Test-Path "venv") {
    Write-Host "✓ Virtual environment found" -ForegroundColor Green
} else {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "✓ Virtual environment created" -ForegroundColor Green
}

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& "venv\Scripts\Activate.ps1"

# Check if .env file exists
if (Test-Path ".env") {
    Write-Host "✓ .env file found" -ForegroundColor Green
} else {
    if (Test-Path "env.template") {
        Write-Host "Creating .env from template..." -ForegroundColor Yellow
        Copy-Item "env.template" ".env"
        Write-Host "✓ .env file created - Please update with your credentials!" -ForegroundColor Yellow
    }
}

# Install/Update dependencies
Write-Host "`nInstalling dependencies..." -ForegroundColor Yellow
pip install -q --upgrade pip
pip install -q -r requirements.txt
Write-Host "✓ Dependencies installed" -ForegroundColor Green

# Start the server
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   Starting Sanjeeva Pro API Server" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "API Documentation: " -NoNewline
Write-Host "http://localhost:8000/docs" -ForegroundColor Blue
Write-Host "Health Check: " -NoNewline
Write-Host "http://localhost:8000/health`n" -ForegroundColor Blue

# Run the server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
