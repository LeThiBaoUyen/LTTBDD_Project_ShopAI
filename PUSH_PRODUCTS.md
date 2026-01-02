# 🛍️ Hướng Dẫn Đẩy Sản Phẩm Lên MongoDB

Backend ShopAI đã kết nối thành công với MongoDB Atlas. Dưới đây là hướng dẫn test API và đẩy sản phẩm lên.

## ✅ Điều kiện tiên quyết

- ✅ Backend chạy tại `http://localhost:3000`
- ✅ MongoDB Atlas đã kết nối
- ✅ Frontend sẽ lấy dữ liệu từ API

## 🚀 Cách đẩy sản phẩm lên

### Cách 1: Dùng Frontend (Khuyến nghị)

1. Chạy frontend:

```bash
cd frontend
npx expo start
```

2. Đăng ký tài khoản bán hàng
3. Điền form thêm sản phẩm
4. Sản phẩm sẽ được lưu vào MongoDB

### Cách 2: Dùng API trực tiếp (Testing)

#### Bước 1: Đăng ký tài khoản bán hàng

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "seller@example.com",
    "password": "password123",
    "fullName": "Shop Bán Hàng",
    "role": "SELLER"
  }'
```

**Response (lưu `access_token`):**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "67a1234567890abcdef12345",
    "email": "seller@example.com",
    "fullName": "Shop Bán Hàng",
    "role": "SELLER"
  }
}
```

#### Bước 2: Thêm sản phẩm

```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Áo thun nam cao cấp",
    "description": "Áo thun nam chất liệu cotton 100%, thoáng mát, bền bỉ",
    "price": 150000,
    "category": "Áo thun",
    "stock": 50,
    "images": [
      "https://via.placeholder.com/300x300?text=Ao+Thun+Nam"
    ]
  }'
```

#### Bước 3: Lấy danh sách sản phẩm

```bash
curl http://localhost:3000/products
```

## 📦 Sample Products

Bạn có thể copy script Python để đẩy nhiều sản phẩm cùng lúc:

```bash
python test_products.py
```

## 🔐 API Endpoints

### Authentication

- `POST /auth/register` - Đăng ký
- `POST /auth/login` - Đăng nhập
- `GET /auth/me` - Thông tin user hiện tại

### Products

- `GET /products` - Lấy danh sách sản phẩm
- `GET /products/:id` - Chi tiết sản phẩm
- `POST /products` - Tạo sản phẩm (yêu cầu token)
- `PATCH /products/:id` - Cập nhật (chỉ chủ sở hữu)
- `DELETE /products/:id` - Xóa (chỉ chủ sở hữu)

### Orders

- `GET /orders/my-orders` - Đơn hàng của tôi
- `GET /orders/seller-orders` - Đơn hàng nhận được
- `POST /orders` - Tạo đơn hàng

### Reviews

- `GET /reviews/product/:productId` - Reviews của sản phẩm
- `POST /reviews` - Tạo review

## 📊 Dữ liệu được lưu

Tất cả dữ liệu sẽ được lưu trong MongoDB Collections:

```
Database: shopai
├── users (tài khoản người dùng)
├── products (sản phẩm)
├── orders (đơn hàng)
└── reviews (đánh giá)
```

## ✨ Hoàn tất!

Sản phẩm đã được đẩy lên MongoDB và sẵn sàng để frontend lấy dữ liệu.

- 📱 **Frontend**: `npx expo start`
- 🔙 **Backend**: `npm run start:dev` (đang chạy)
- 💾 **Database**: MongoDB Atlas (đã kết nối)
