# ShopAI Frontend - React Native

E-commerce app với AI chat assistant, được xây dựng bằng React Native CLI (không dùng Expo).

## 🚀 Tính năng

- **Trang chủ**: Danh sách sản phẩm với tìm kiếm
- **Chi tiết sản phẩm**: Xem thông tin, thêm vào giỏ
- **Giỏ hàng**: Quản lý sản phẩm, thanh toán
- **AI Chat**: Trò chuyện với AI để gợi ý sản phẩm
- **Hồ sơ**: Quản lý thông tin cá nhân

## 📱 Cấu trúc

```
frontend/
├── src/
│   ├── screens/          # Các màn hình
│   │   ├── HomeScreen.tsx
│   │   ├── ProductDetailScreen.tsx
│   │   ├── CartScreen.tsx
│   │   ├── AIChatScreen.tsx
│   │   └── ProfileScreen.tsx
│   ├── services/         # API services
│   │   └── api.ts
│   ├── types/           # TypeScript types
│   │   └── index.ts
│   └── assets/          # Images, fonts
├── android/             # Android native code
├── ios/                 # iOS native code
├── App.tsx             # Main app component
└── index.js            # Entry point
```

## 🛠️ Cài đặt

### Yêu cầu:

- Node.js >= 20
- JDK 17 (Android)
- Android Studio + Android SDK
- Xcode (macOS cho iOS)

### Bước 1: Cài đặt dependencies

```bash
cd frontend
npm install
```

### Bước 2: Chạy backend

Đảm bảo backend đang chạy ở `http://localhost:3000`:

```bash
cd ../backend
npm run start:dev
```

### Bước 3: Chạy app

#### Android

```bash
npm run android
```

#### iOS (macOS only)

```bash
cd ios
pod install
cd ..
npm run ios
```

## 🔧 API Configuration

Cập nhật API URL trong `src/services/api.ts`:

```typescript
const API_URL = 'http://localhost:3000'; // Hoặc IP máy của bạn
```

**Lưu ý**: Nếu chạy trên thiết bị thật, thay `localhost` bằng IP máy của bạn (vd: `http://192.168.1.100:3000`)

## 📦 Dependencies chính

- React Native 0.83.1
- React Navigation (Bottom Tabs + Native Stack)
- TypeScript 5.8

## 🎨 Các màn hình

1. **HomeScreen**: Danh sách sản phẩm, tìm kiếm
2. **ProductDetailScreen**: Chi tiết, thêm vào giỏ
3. **CartScreen**: Quản lý giỏ hàng, thanh toán
4. **AIChatScreen**: Chat với AI assistant
5. **ProfileScreen**: Hồ sơ người dùng

## 🐛 Troubleshooting

Xem file chi tiết để biết thêm về cách xử lý lỗi khi build.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
