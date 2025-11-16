# Start Sanjeeva Pro Backend Server
Write-Host "Starting Sanjeeva Pro Backend Server..." -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green

# Navigate to backend directory
Set-Location $PSScriptRoot

# Start the server
Write-Host "`nStarting FastAPI server on http://localhost:8000" -ForegroundColor Yellow
Write-Host "API Documentation: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host "Health Check: http://localhost:8000/health" -ForegroundColor Cyan
Write-Host "`nPress Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "================================`n" -ForegroundColor Green

python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
