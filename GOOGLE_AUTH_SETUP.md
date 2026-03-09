# Hướng dẫn cấu hình Google OAuth và Email Verification

## 📋 Tính năng đã thêm

1. ✅ **Đăng ký bằng Google OAuth**
2. ✅ **Xác thực email cho đăng ký thường**
3. ✅ **Gửi lại email xác thực**
4. ✅ **Đăng nhập bằng Google**

---

## 🔧 Cấu hình Backend

### 1. Cài đặt dependencies

Dependencies đã được cài đặt:
```bash
npm install --save @nestjs/passport passport-google-oauth20 @types/passport-google-oauth20 nodemailer @types/nodemailer
```

### 2. Cấu hình Google OAuth

#### Bước 1: Tạo Google Cloud Project
1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project mới hoặc chọn project có sẵn
3. Kích hoạt **Google+ API**

#### Bước 2: Tạo OAuth 2.0 credentials
1. Vào **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Chọn **Web application**
4. Thêm **Authorized redirect URIs**:
   - `http://localhost:3000/auth/google/callback`
   - `https://yourdomain.com/auth/google/callback` (cho production)
5. Lưu **Client ID** và **Client Secret**

#### Bước 3: Cấu hình .env
Cập nhật file `backend/.env`:

```env
# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Email Configuration (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# Frontend URL
FRONTEND_URL=http://localhost:19006
```

### 3. Cấu hình Gmail để gửi email

#### Bước 1: Bật 2-Step Verification
1. Truy cập [Google Account Security](https://myaccount.google.com/security)
2. Bật **2-Step Verification**

#### Bước 2: Tạo App Password
1. Vào **Security** → **App passwords**
2. Chọn **Mail** và thiết bị của bạn
3. Copy **App Password** (16 ký tự)
4. Sử dụng password này trong `EMAIL_PASSWORD`

### 4. Khởi động Backend
```bash
cd backend
npm run start:dev
```

---

## 📱 Cấu hình Frontend (React Native)

### 1. Cài đặt dependencies

Dependencies đã được cài đặt:
```bash
npm install --save @react-native-google-signin/google-signin
```

### 2. Cấu hình Android

#### Bước 1: Cập nhật build.gradle
Thêm vào `android/build.gradle`:
```gradle
buildscript {
    dependencies {
        classpath 'com.google.gms:google-services:4.3.15'
    }
}
```

Thêm vào `android/app/build.gradle`:
```gradle
apply plugin: 'com.google.gms.google-services'

dependencies {
    implementation 'com.google.android.gms:play-services-auth:20.7.0'
}
```

#### Bước 2: Tải google-services.json
1. Truy cập [Firebase Console](https://console.firebase.google.com/)
2. Thêm Android app với package name từ `android/app/build.gradle`
3. Tải `google-services.json`
4. Đặt vào `android/app/google-services.json`

### 3. Cấu hình iOS

#### Bước 1: Cập nhật Info.plist
Thêm vào `ios/frontend/Info.plist`:
```xml
<key>GIDClientID</key>
<string>YOUR_IOS_CLIENT_ID</string>
<key>CFBundleURLTypes</key>
<array>
    <dict>
        <key>CFBundleURLSchemes</key>
        <array>
            <string>com.googleusercontent.apps.YOUR_CLIENT_ID</string>
        </array>
    </dict>
</array>
```

#### Bước 2: Cài đặt CocoaPods
```bash
cd ios
pod install
cd ..
```

### 4. Cập nhật Web Client ID

Cập nhật file `frontend/src/screens/LoginScreen.tsx` và `RegisterScreen.tsx`:
```typescript
GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com', // Từ Google Cloud Console
  offlineAccess: true,
});
```

### 5. Khởi động Frontend
```bash
cd frontend
npm start
# Hoặc
npm run android
npm run ios
```

---

## 🧪 Testing

### 1. Test đăng ký thường
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "fullName": "Test User"
  }'
```

Kiểm tra email để xác thực.

### 2. Test xác thực email
```bash
curl "http://localhost:3000/auth/verify-email?token=YOUR_TOKEN"
```

### 3. Test đăng nhập
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### 4. Test gửi lại email xác thực
```bash
curl -X POST http://localhost:3000/auth/resend-verification \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

---

## 📊 Database Schema Changes

Các trường mới đã được thêm vào User schema:

```typescript
{
  googleId?: string;              // ID từ Google
  provider: 'local' | 'google';   // Loại đăng ký
  isEmailVerified: boolean;       // Trạng thái xác thực email
  emailVerificationToken?: string;    // Token xác thực
  emailVerificationExpires?: Date;    // Thời gian hết hạn token
}
```

---

## 🔐 Security Notes

1. **Không commit** file `.env` vào Git
2. **Thay đổi** JWT_SECRET trong production
3. **Sử dụng HTTPS** cho production
4. **Giới hạn số lần** gửi lại email xác thực (rate limiting)
5. **Token expiration**: Email verification token hết hạn sau 24 giờ

---

## 🐛 Troubleshooting

### Lỗi Google Sign-In không hoạt động
- Kiểm tra `webClientId` đúng chưa
- Kiểm tra SHA-1 fingerprint trong Firebase Console
- Clear cache: `cd android && ./gradlew clean`

### Lỗi không nhận được email
- Kiểm tra App Password đúng chưa
- Kiểm tra email không bị vào spam
- Test với Mailtrap hoặc Gmail khác

### Lỗi "Email already verified"
- User đã xác thực email rồi, có thể đăng nhập trực tiếp

---

## 📝 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Đăng ký tài khoản mới |
| POST | `/auth/login` | Đăng nhập |
| GET | `/auth/verify-email?token=` | Xác thực email |
| POST | `/auth/resend-verification` | Gửi lại email xác thực |
| GET | `/auth/google` | Redirect đến Google OAuth |
| GET | `/auth/google/callback` | Callback từ Google |
| POST | `/auth/google/mobile` | Google login cho mobile |
| GET | `/auth/me` | Lấy thông tin user hiện tại |

---

## 🎉 Done!

Chúc bạn thành công! Nếu có lỗi, vui lòng kiểm tra lại cấu hình hoặc xem logs.
