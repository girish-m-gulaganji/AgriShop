# AgriSupply Automated One-Click Deployment Script

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "🌱 AgriSupply - One-Click Cloud & Docker Deployment Setup" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green

# 1. Check Docker Availability
if (Get-Command "docker" -ErrorAction SilentlyContinue) {
    Write-Host "[1/3] Docker engine detected! Building containers via docker-compose..." -ForegroundColor Cyan
    docker-compose up --build -d
    Write-Host "✅ Docker deployment complete! Services running on ports 3000, 8081, and 3306." -ForegroundColor Green
} else {
    Write-Host "[1/3] Docker engine not detected. Launching native background services..." -ForegroundColor Yellow
    
    # 2. Build & Start Backend
    Write-Host "[2/3] Compiling Spring Boot Backend..." -ForegroundColor Cyan
    Set-Location "$PSScriptRoot\agrisupply\backend"
    mvn clean package -DskipTests

    Write-Host "[2/3] Starting Spring Boot Backend on port 8081..." -ForegroundColor Cyan
    Start-Process -FilePath "java" -ArgumentList "-jar","target/agrisupply-backend-0.0.1-SNAPSHOT.jar","--spring.profiles.active=h2" -NoNewWindow

    # 3. Start Web App
    Write-Host "[3/3] Starting Node.js Web Server..." -ForegroundColor Cyan
    Set-Location "$PSScriptRoot\fertilizer"
    Start-Process -FilePath "node" -ArgumentList "server.js" -NoNewWindow
    
    Write-Host "✅ Native deployment complete! Web Market: http://localhost:3000/shop.html" -ForegroundColor Green
    Write-Host "✅ Spring Boot API running at: http://localhost:8081" -ForegroundColor Green
}

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "🚀 AgriSupply System Ready!" -ForegroundColor Green
Write-Host "🛍️ Market UI:      http://localhost:3000/shop.html" -ForegroundColor Yellow
Write-Host "🛒 Cart UI:        http://localhost:3000/cart.html" -ForegroundColor Yellow
Write-Host "🏬 Seller Portal:  http://localhost:3000/seller-dashboard.html" -ForegroundColor Yellow
Write-Host "🚚 Delivery Fleet: http://localhost:3000/delivery-portal.html" -ForegroundColor Yellow
Write-Host "📊 Admin Console:  http://localhost:3000/admin-dashboard.html" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Green
