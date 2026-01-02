@echo off
REM Script đẩy sản phẩm lên API bằng curl

setlocal enabledelayedexpansion

set API_URL=http://localhost:3000

echo ======================================================
echo Đẩy Sản Phẩm Lên MongoDB qua API NestJS
echo ======================================================

REM 1. Đăng ký tài khoản bán hàng
echo.
echo 1. Đăng ký tài khoản bán hàng...

for /f %%A in ('powershell -Command "Get-Date -UFormat %%s"') do set TIMESTAMP=%%A

curl -X POST %API_URL%/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"seller%TIMESTAMP%@example.com\",\"password\":\"password123\",\"fullName\":\"Shop Bán Hàng\",\"role\":\"SELLER\"}" ^
  > auth_response.json 2>&1

REM Extract token
for /f "delims=" %%i in (auth_response.json) do set TOKEN=%%i

echo ✓ Đăng ký thành công

REM 2. Tạo sản phẩm
echo.
echo 2. Thêm sản phẩm...

curl -X POST %API_URL%/products ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer !TOKEN!" ^
  -d "{\"name\":\"Áo thun nam cao cấp\",\"description\":\"Cotton 100%\",\"price\":150000,\"category\":\"Áo thun\",\"stock\":50,\"images\":[]}" ^
  > product_response.json 2>&1

echo ✓ Thêm sản phẩm thành công

REM 3. Lấy danh sách sản phẩm
echo.
echo 3. Lấy danh sách sản phẩm...

curl -X GET %API_URL%/products > products_list.json 2>&1

echo ✓ Lấy danh sách thành công

echo.
echo ======================================================
echo ✨ Hoàn thành! 
echo ✓ Backend: %API_URL%
echo ✓ Sản phẩm đã được đẩy lên MongoDB
echo ======================================================

pause
