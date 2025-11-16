# Sanjeeva Pro Backend - Quick Start with Docker MongoDB
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   Sanjeeva Pro Healthcare Backend" -ForegroundColor Cyan
Write-Host "   Quick Start with Docker MongoDB" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Check if Docker is installed
$dockerExists = Get-Command docker -ErrorAction SilentlyContinue
if (-not $dockerExists) {
    Write-Host "[ERROR] Docker is not installed!" -ForegroundColor Red
    Write-Host "Please install Docker Desktop from: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    exit 1
}

# Check if MongoDB container exists
$mongoContainer = docker ps -a --filter "name=sanjeeva-mongodb" --format "{{.Names}}"

if ($mongoContainer) {
    Write-Host "Starting existing MongoDB container..." -ForegroundColor Yellow
    docker start sanjeeva-mongodb
} else {
    Write-Host "Creating new MongoDB container..." -ForegroundColor Yellow
    docker run -d `
        --name sanjeeva-mongodb `
        -p 27017:27017 `
        -e MONGO_INITDB_DATABASE=sanjeeva_pro `
        mongo:latest
}

Write-Host "MongoDB is running on localhost:27017" -ForegroundColor Green

# Update .env to use local MongoDB
Write-Host "`nUpdating configuration to use local MongoDB..." -ForegroundColor Yellow

$envContent = @"
# Sanjeeva Pro Backend - Local MongoDB Configuration
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=sanjeeva_pro
SECRET_KEY=dev-secret-key-sanjeeva-pro-2024-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
GEMINI_API_KEY=AIzaSyALCgi8p2oOcUQL4bSnaNj-CQ8rxnPJldg
HOST=0.0.0.0
PORT=8000
WORKERS=1
LOG_LEVEL=info
ENVIRONMENT=development
DEBUG=true
"@

$envContent | Out-File -FilePath ".env" -Encoding UTF8
Write-Host ".env file updated for local MongoDB" -ForegroundColor Green

# Activate virtual environment and start server
Write-Host "`nStarting backend server..." -ForegroundColor Yellow

if (Test-Path "venv_fresh") {
    & "venv_fresh\Scripts\Activate.ps1"
} elseif (Test-Path "venv_py311") {
    & "venv_py311\Scripts\Activate.ps1"
} elseif (Test-Path "venv") {
    & "venv\Scripts\Activate.ps1"
} else {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    py -3.11 -m venv venv_fresh
    & "venv_fresh\Scripts\Activate.ps1"
    pip install -q -r requirements.txt
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   Backend Starting with Local MongoDB" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "API Documentation: " -NoNewline
Write-Host "http://localhost:8000/docs" -ForegroundColor Blue
Write-Host "Health Check: " -NoNewline
Write-Host "http://localhost:8000/health`n" -ForegroundColor Blue

Write-Host "To seed the database, open a new terminal and run:" -ForegroundColor Yellow
Write-Host "  cd backend" -ForegroundColor Cyan
Write-Host "  venv_fresh\Scripts\activate" -ForegroundColor Cyan
Write-Host "  python scripts/seed_data.py" -ForegroundColor Cyan

# Start the server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
