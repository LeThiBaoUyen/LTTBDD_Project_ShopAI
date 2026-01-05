# Script để test API - Chạy script này khi server đang chạy
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "    TEST API - SHOPAI BACKEND" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# 1. Test root endpoint
Write-Host "1. Testing root endpoint..." -ForegroundColor Yellow
try {
    $root = Invoke-RestMethod -Uri "http://localhost:3000" -Method GET
    Write-Host "✓ Root endpoint working!" -ForegroundColor Green
    Write-Host "Response: $root`n" -ForegroundColor Gray
} catch {
    Write-Host "✗ Root endpoint failed: $_`n" -ForegroundColor Red
    exit 1
}

# 2. Test products endpoint
Write-Host "2. Testing /products endpoint..." -ForegroundColor Yellow
try {
    $products = Invoke-RestMethod -Uri "http://localhost:3000/products" -Method GET
    Write-Host "✓ Products endpoint working!" -ForegroundColor Green
    Write-Host "Tổng số sản phẩm: $($products.Count)" -ForegroundColor Green
    
    if ($products.Count -gt 0) {
        Write-Host "`nSản phẩm mẫu (3 đầu tiên):" -ForegroundColor Cyan
        $products | Select-Object -First 3 name, price, category, rating | Format-Table -AutoSize
    }
} catch {
    Write-Host "✗ Products endpoint failed: $_`n" -ForegroundColor Red
}

# 3. Test AI chat endpoint
Write-Host "3. Testing /ai/chat endpoint..." -ForegroundColor Yellow
try {
    $body = @{ message = "cho tôi xem sản phẩm dưới 100k" } | ConvertTo-Json
    $result = Invoke-RestMethod -Uri "http://localhost:3000/ai/chat" -Method POST -Body $body -ContentType "application/json"
    Write-Host "✓ AI chat endpoint working!" -ForegroundColor Green
    Write-Host "`nKết quả AI cho query 'sản phẩm dưới 100k':" -ForegroundColor Cyan
    Write-Host $result.response -ForegroundColor White
} catch {
    Write-Host "✗ AI chat endpoint failed: $_" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "        TEST COMPLETED" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan
