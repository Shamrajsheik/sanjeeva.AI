# Install Python 3.10 for MongoDB Atlas Compatibility
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   Python 3.10 Installation Helper" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "MongoDB Atlas works best with Python 3.10" -ForegroundColor Yellow
Write-Host "`nDownload Python 3.10.11 from:" -ForegroundColor Cyan
Write-Host "https://www.python.org/ftp/python/3.10.11/python-3.10.11-amd64.exe" -ForegroundColor Blue

Write-Host "`nDirect download starting..." -ForegroundColor Yellow
Start-Process "https://www.python.org/ftp/python/3.10.11/python-3.10.11-amd64.exe"

Write-Host "`nInstallation Instructions:" -ForegroundColor Yellow
Write-Host "1. Run the downloaded installer" -ForegroundColor White
Write-Host "2. CHECK 'Add Python 3.10 to PATH'" -ForegroundColor Green
Write-Host "3. Click 'Install Now'" -ForegroundColor White
Write-Host "4. After installation, close this window and run:" -ForegroundColor White
Write-Host "   .\fix_atlas.ps1" -ForegroundColor Cyan

Write-Host "`nPress any key when installation is complete..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
