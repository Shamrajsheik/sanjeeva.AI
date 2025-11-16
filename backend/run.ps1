Write-Host "🚀 Starting Sanjeeva Pro Backend API..." -ForegroundColor Green
Write-Host ""

# Check if MongoDB is running
try {
    $mongoCheck = Test-NetConnection -ComputerName localhost -Port 27017 -InformationLevel Quiet
    if ($mongoCheck) {
        Write-Host "✅ MongoDB is running" -ForegroundColor Green
    } else {
        Write-Host "⚠️  MongoDB is not running. Please start MongoDB or use Docker:" -ForegroundColor Yellow
        Write-Host "   docker run -d -p 27017:27017 --name sanjeeva-mongodb mongo:latest" -ForegroundColor Cyan
    }
} catch {
    Write-Host "⚠️  Could not check MongoDB status" -ForegroundColor Yellow
}

# Create virtual environment if it doesn't exist
if (!(Test-Path "venv")) {
    Write-Host "📦 Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
}

# Activate virtual environment
Write-Host "📦 Activating virtual environment..." -ForegroundColor Yellow
& ".\venv\Scripts\Activate.ps1"

# Install requirements
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
pip install -q -r requirements.txt

# Seed database
Write-Host "🌱 Seeding database..." -ForegroundColor Yellow
python scripts/seed_data.py

# Start the server
Write-Host ""
Write-Host "🎉 Starting API server at http://localhost:8000" -ForegroundColor Green
Write-Host "📚 API Documentation: http://localhost:8000/api/docs" -ForegroundColor Cyan
Write-Host ""

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
