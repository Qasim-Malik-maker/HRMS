# PowerShell script to stop local development environment

Write-Host "Stopping HRMS services..." -ForegroundColor Yellow

docker-compose -f docker-compose.local.yml down

Write-Host "✓ Services stopped" -ForegroundColor Green
Write-Host ""
Write-Host "To remove all data (fresh start):" -ForegroundColor Gray
Write-Host "  docker-compose -f docker-compose.local.yml down -v" -ForegroundColor White

