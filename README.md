# ShopAI - Ứng dụng mua bán với AI Assistant

## 📱 Tổng quan dự án

Ứng dụng ShopAI với 2 vai trò chính:

- **Người mua (Buyer)**: Tìm kiếm, mua sản phẩm, đánh giá
- **Người bán (Seller)**: Đăng bán, quản lý đơn hàng, phân tích doanh số

## 🏗️ Cấu trúc dự án

```
ShopAI_LeThiBaoUyen/
├── backend/                 # NestJS Backend API
│   └── src/
│       ├── auth/           # Authentication (Login, Register, JWT)
│       ├── users/          # Quản lý người dùng
│       ├── products/       # Quản lý sản phẩm
│       ├── orders/         # Quản lý đơn hàng
│       ├── reviews/        # Đánh giá sản phẩm
│       ├── analytics/      # Phân tích doanh số (cho Seller)
│       └── common/         # Enums, Decorators, Guards
│
└── frontend/               # React Native (Expo) App
    ├── app/
    │   ├── (auth)/        # Màn hình Login & Register
    │   ├── (tabs)/        # Home, Products, Orders
    │   ├── (buyer)/       # Screens dành cho Buyer
    │   └── (seller)/      # Screens dành cho Seller
    ├── services/          # API Services (auth, products, orders)
    ├── contexts/          # Auth Context (quản lý state người dùng)
    └── types/             # TypeScript interfaces
```

## 🚀 Cách chạy dự án

### Backend (NestJS)

1. **Cài đặt dependencies** (nếu chưa):

```bash
cd backend
npm install
```

2. **Chạy server**:

```bash
npm run start:dev
```

Server sẽ chạy tại: `http://localhost:3000`

### Frontend (React Native/Expo)

1. **Dọn dẹp node_modules** (do lỗi đĩa đầy):

```bash
cd frontend
rmdir /s /q node_modules
```

2. **Cài đặt lại dependencies**:

```bash
npm install
```

3. **Cài dependencies cho Auth** (quan trọng):

```bash
npm install @react-native-async-storage/async-storage @react-native-picker/picker
```

4. **Chạy app**:

```bash
npx expo start
```

## 🔑 Tính năng chính

### 👤 Người mua (Buyer)

- ✅ Đăng ký/Đăng nhập
- ✅ Xem danh sách sản phẩm
- ✅ Tìm kiếm sản phẩm
- ✅ Đặt hàng
- ✅ Đánh giá và review sản phẩm
- 🔄 AI Assistant (Coming soon)
- 🔄 Chia sẻ với bạn bè (Coming soon)

### 🏪 Người bán (Seller)

- ✅ Đăng ký/Đăng nhập với thông tin cửa hàng
- ✅ Đăng bán sản phẩm
- ✅ Quản lý sản phẩm của mình
- ✅ Xem đơn hàng
- ✅ Cập nhật trạng thái đơn hàng
- ✅ Xem thống kê doanh số
- 🔄 Real-time chat với khách (Coming soon)

## 🔐 API Endpoints

### Auth

- `POST /auth/register` - Đăng ký
- `POST /auth/login` - Đăng nhập
- `GET /auth/me` - Lấy thông tin user hiện tại

### Products

- `GET /products` - Lấy danh sách sản phẩm
- `GET /products/:id` - Chi tiết sản phẩm
- `POST /products` - Tạo sản phẩm (Seller only)
- `PATCH /products/:id` - Cập nhật sản phẩm (Seller only)
- `DELETE /products/:id` - Xóa sản phẩm (Seller only)

### Orders

- `POST /orders` - Tạo đơn hàng (Buyer only)
- `GET /orders/my-orders` - Đơn hàng của tôi (Buyer)
- `GET /orders/seller-orders` - Đơn hàng cần xử lý (Seller)
- `PATCH /orders/:id/status` - Cập nhật trạng thái (Seller only)

### Reviews

- `POST /reviews` - Tạo đánh giá (Buyer only)
- `GET /reviews/product/:productId` - Reviews của sản phẩm

### Analytics (Seller only)

- `GET /analytics/dashboard` - Thống kê tổng quan
- `GET /analytics/revenue?period=month` - Doanh thu theo kỳ

## 📝 Cách sử dụng

### 1. Đăng ký tài khoản

**Người mua:**

- Email, mật khẩu, họ tên, số điện thoại
- Chọn vai trò: "Người mua"

**Người bán:**

- Email, mật khẩu, họ tên, số điện thoại
- Chọn vai trò: "Người bán"
- Tên cửa hàng, mô tả cửa hàng

### 2. Đăng nhập

- Nhập email và mật khẩu
- Tự động redirect đến màn hình phù hợp theo role

### 3. Sử dụng app

- **Buyer**: Xem sản phẩm → Đặt hàng → Đánh giá
- **Seller**: Thêm sản phẩm → Quản lý đơn → Xem thống kê

## 🛠️ Tech Stack

### Backend

- NestJS
- JWT Authentication
- Bcrypt (mã hóa mật khẩu)
- Class-validator
- Passport JWT

### Frontend

- React Native (Expo)
- Expo Router
- TypeScript
- AsyncStorage (lưu token)
- Picker (chọn role)

## 📦 Dependencies cần thiết

### Backend

```json
{
  "@nestjs/jwt": "latest",
  "@nestjs/passport": "latest",
  "passport-jwt": "latest",
  "bcrypt": "latest",
  "class-validator": "latest",
  "class-transformer": "latest"
}
```

### Frontend

```json
{
  "@react-native-async-storage/async-storage": "latest",
  "@react-native-picker/picker": "latest"
}
```

## ⚠️ Lưu ý

1. **URL Backend**: Trong file `frontend/services/api-client.ts`, thay đổi `API_URL` nếu backend chạy ở port khác hoặc máy khác:

```typescript
const API_URL = "http://localhost:3000"; // Thay đổi nếu cần
```

2. **Mock Database**: Hiện tại Backend đang dùng array trong memory. Để persist data, cần tích hợp database (TypeORM + PostgreSQL/MySQL).

3. **JWT Secret**: Trong production, thay đổi JWT secret trong `backend/src/auth/auth.module.ts`

## 📞 Support

Nếu gặp lỗi, kiểm tra:

1. Backend đã chạy chưa? (`npm run start:dev`)
2. Đã cài đủ dependencies? (`npm install`)
3. Port 3000 có bị chiếm không?
4. AsyncStorage đã được cài chưa?

---

**Developed by**: Lê Thị Bảo Uyên
**Date**: January 2026
