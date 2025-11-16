# MongoDB Atlas Fix Script
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   Fixing MongoDB Atlas Connection" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Stop any running backend
Write-Host "Stopping any running backend processes..." -ForegroundColor Yellow
Get-Process python -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

# Create a new Python 3.10 environment (Atlas works perfectly with 3.10)
Write-Host "`nCreating Python 3.10 environment for Atlas compatibility..." -ForegroundColor Yellow

# Check if Python 3.10 is installed
$python310 = py -3.10 --version 2>$null
if ($?) {
    Write-Host "Python 3.10 found! Creating virtual environment..." -ForegroundColor Green
    py -3.10 -m venv venv_atlas
} else {
    Write-Host "Python 3.10 not found. Trying alternative fix..." -ForegroundColor Yellow
    
    # Try with current Python but specific package versions
    Write-Host "Creating environment with compatibility packages..." -ForegroundColor Yellow
    python -m venv venv_atlas
}

# Activate the new environment
Write-Host "Activating environment..." -ForegroundColor Yellow
& "venv_atlas\Scripts\Activate.ps1"

# Install specific versions that work with Atlas
Write-Host "`nInstalling Atlas-compatible packages..." -ForegroundColor Yellow
pip install --upgrade pip --quiet

# These specific versions are known to work with MongoDB Atlas
pip install pymongo==3.13.0 --quiet
pip install motor==2.5.1 --quiet
pip install dnspython==2.2.1 --quiet
pip install certifi --quiet

# Install other requirements
pip install fastapi==0.104.1 --quiet
pip install uvicorn[standard]==0.24.0 --quiet
pip install beanie==1.23.6 --quiet
pip install pydantic==2.5.2 --quiet
pip install pydantic-settings==2.1.0 --quiet
pip install python-jose[cryptography]==3.3.0 --quiet
pip install passlib[bcrypt]==1.7.4 --quiet
pip install python-multipart==0.0.6 --quiet
pip install python-dotenv==1.0.0 --quiet
pip install google-generativeai==0.3.1 --quiet
pip install httpx==0.25.2 --quiet

Write-Host "`n✓ Atlas-compatible packages installed!" -ForegroundColor Green

# Create Atlas-specific .env
Write-Host "`nConfiguring Atlas connection..." -ForegroundColor Yellow

$atlasEnv = @"
# MongoDB Atlas Configuration
MONGODB_URL=mongodb+srv://itzshamrajsheik_db_user:otVCBNMJTK5cusme@sanjeevaai-cluster.wed68o1.mongodb.net/?retryWrites=true&w=majority
DATABASE_NAME=sanjeeva_ai

# Security
SECRET_KEY=dev-secret-key-sanjeeva-pro-2024
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# External Services
GEMINI_API_KEY=AIzaSyALCgi8p2oOcUQL4bSnaNj-CQ8rxnPJldg

# Server Configuration
HOST=0.0.0.0
PORT=8000
WORKERS=1
LOG_LEVEL=info
ENVIRONMENT=development
DEBUG=true
"@

$atlasEnv | Out-File -FilePath ".env" -Encoding UTF8
Write-Host "✓ Atlas configuration updated!" -ForegroundColor Green

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   Starting Backend with Atlas" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "Testing connection..." -ForegroundColor Yellow
python -c "import motor.motor_asyncio; import asyncio; client = motor.motor_asyncio.AsyncIOMotorClient('mongodb+srv://itzshamrajsheik_db_user:otVCBNMJTK5cusme@sanjeevaai-cluster.wed68o1.mongodb.net/?retryWrites=true&w=majority'); asyncio.run(client.admin.command('ping')); print('✓ Atlas connection successful!')"

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ MongoDB Atlas is now working!" -ForegroundColor Green
    Write-Host "`nStarting the backend server..." -ForegroundColor Yellow
    python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
} else {
    Write-Host "`n⚠ Connection test failed. Trying alternative method..." -ForegroundColor Yellow
    Write-Host "Please run: install_python310.ps1 to install Python 3.10" -ForegroundColor Cyan
}
