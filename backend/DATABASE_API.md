# ShopAI Backend - API Documentation

## Database Connection

Backend đã kết nối với MongoDB Atlas sử dụng Mongoose ODM.

### Cấu hình MongoDB:

- **URI**: `mongodb+srv://shopai_user:Shopai123@cluster0.tdowe.mongodb.net/shopai`
- **File config**: `.env`

## Các Collections và Models

### 1. Users Collection

**Schema**: `/src/users/schemas/user.schema.ts`

- `email` (unique)
- `password` (hashed with bcrypt)
- `fullName`
- `role` (BUYER | SELLER)
- `isActive`
- `avatar`, `phone`, `address`
- `timestamps`

### 2. Products Collection

**Schema**: `/src/products/schemas/product.schema.ts`

- `name`
- `description`
- `price`
- `stock`
- `category`
- `images` (array)
- `sellerId` (reference to User)
- `rating`
- `reviewCount`
- `isActive`
- `timestamps`

### 3. Orders Collection

**Schema**: `/src/orders/schemas/order.schema.ts`

- `buyerId` (reference to User)
- `sellerId` (reference to User)
- `items` (array of {productId, productName, quantity, price})
- `totalPrice`
- `deliveryAddress`
- `status` (PENDING | PROCESSING | SHIPPED | DELIVERED)
- `notes`
- `timestamps`

### 4. Reviews Collection

**Schema**: `/src/reviews/schemas/review.schema.ts`

- `productId` (reference to Product)
- `userId` (reference to User)
- `rating` (1-5)
- `comment`
- `helpfulCount`
- `timestamps`

## API Endpoints

### Users

- `POST /users` - Create user (register)
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete/deactivate user

### Products

- `POST /products` - Create product (seller only)
- `GET /products` - Get all products with pagination
- `GET /products/:id` - Get product detail
- `GET /products/seller/:sellerId` - Get seller's products
- `PATCH /products/:id` - Update product (seller only)
- `DELETE /products/:id` - Delete product (seller only)

### Orders

- `POST /orders` - Create order
- `GET /orders/buyer/:buyerId` - Get buyer's orders
- `GET /orders/seller/:sellerId` - Get seller's orders
- `GET /orders/:id` - Get order detail
- `PATCH /orders/:id/status` - Update order status

### Reviews

- `POST /reviews` - Create review
- `GET /reviews/product/:productId` - Get product reviews
- `GET /reviews/user/:userId` - Get user's reviews

## Data Flow

```
Frontend (React Native)
    ↓
Backend API (NestJS)
    ↓
MongoDB Atlas Database
    ↓
Return Response to Frontend
```

## Environment Variables

Tạo file `.env` trong folder `backend/` với nội dung:

```
MONGODB_URI=mongodb+srv://shopai_user:Shopai123@cluster0.tdowe.mongodb.net/shopai
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
PORT=3000
```

## Running the Backend

```bash
# Development mode
npm run start:dev

# Production build
npm run build
npm run start:prod

# Watch mode
npm run start:dev
```

## Key Features

✅ MongoDB integration with Mongoose
✅ User authentication & authorization
✅ Product management
✅ Order processing
✅ Review system
✅ CORS enabled for React Native app
✅ Global validation pipes
✅ Error handling
