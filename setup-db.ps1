# PowerShell script to setup database

Write-Host "Setting up database..." -ForegroundColor Yellow
Write-Host ""

# Check if backend container is running
$backendRunning = docker ps --filter "name=hrms-backend-local" --format "{{.Names}}"

if (-not $backendRunning) {
    Write-Host "✗ Backend container is not running!" -ForegroundColor Red
    Write-Host "Please start services first:" -ForegroundColor Yellow
    Write-Host "  docker-compose -f docker-compose.local.yml up -d" -ForegroundColor White
    exit 1
}

Write-Host "Running database migrations..." -ForegroundColor Yellow
docker exec -it hrms-backend-local sh -c "cd apps/backend && pnpm prisma migrate dev"

Write-Host ""
Write-Host "Generating Prisma Client..." -ForegroundColor Yellow
docker exec -it hrms-backend-local sh -c "cd apps/backend && pnpm prisma generate"

Write-Host ""
Write-Host "✓ Database setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Optional: Seed database with sample data" -ForegroundColor Gray
Write-Host "  docker exec -it hrms-backend-local sh -c 'cd apps/backend && pnpm prisma:seed'" -ForegroundColor White

