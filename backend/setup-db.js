const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://shopai_user:Shopai123@cluster0.tdowe.mongodb.net/shopai';

// User Schema
const userSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  password: String,
  fullName: String,
  role: String,
  createdAt: { type: Date, default: Date.now },
});

// Product Schema
const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  stock: Number,
  category: String,
  availableSizes: [String],
  availableColors: [String],
  images: [String],
  sellerId: mongoose.Schema.Types.ObjectId,
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);

const run = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // 1. Tạo seller nếu chưa có
    let seller = await User.findOne({ email: 'seller@shopai.com' });
    if (!seller) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      seller = await User.create({
        email: 'seller@shopai.com',
        password: hashedPassword,
        fullName: 'Shop Fashion',
        role: 'SELLER',
      });
      console.log(`✅ Tạo seller: ${seller.fullName}`);
    } else {
      console.log(`✅ Seller đã tồn tại: ${seller.fullName}`);
    }

    // 2. Tạo buyer nếu chưa có
    let buyer = await User.findOne({ email: 'buyer@shopai.com' });
    if (!buyer) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      buyer = await User.create({
        email: 'buyer@shopai.com',
        password: hashedPassword,
        fullName: 'Lê Thị Bảo Uyên',
        role: 'BUYER',
      });
      console.log(`✅ Tạo buyer: ${buyer.fullName}`);
    } else {
      console.log(`✅ Buyer đã tồn tại: ${buyer.fullName}`);
    }

    // 3. Xóa sản phẩm cũ
    await Product.deleteMany({ sellerId: seller._id });
    console.log('🧹 Xóa sản phẩm cũ');

    // 4. Thêm sản phẩm mới
    const products = [
      {
        name: 'Áo thun cotton nam - Trắng',
        description:
          'Áo thun 100% cotton, co giãn tốt, thoáng mát. Phù hợp mặc hàng ngày',
        price: 89000,
        stock: 50,
        category: 'Áo thun',
        availableSizes: ['S', 'M', 'L', 'XL'],
        availableColors: ['Trắng', 'Đen', 'Xám'],
        images: ['https://via.placeholder.com/300?text=Áo+thun+trắng'],
        sellerId: seller._id,
        rating: 4.5,
        reviewCount: 12,
        soldCount: 25,
      },
      {
        name: 'Quần jean nam - Xanh đậm',
        description:
          'Quần jean chất lượng cao, form ôm vừa vặn. Thích hợp cho mọi dịp',
        price: 249000,
        stock: 30,
        category: 'Quần jean',
        availableSizes: ['28', '29', '30', '31', '32'],
        availableColors: ['Xanh đậm', 'Đen'],
        images: ['https://via.placeholder.com/300?text=Quần+jean+xanh'],
        sellerId: seller._id,
        rating: 4.8,
        reviewCount: 28,
        soldCount: 45,
      },
      {
        name: 'Giày thể thao nam - Đen',
        description:
          'Giày thể thao thoáng khí, đế bền. Không thấm nước, dễ vệ sinh',
        price: 349000,
        stock: 20,
        category: 'Giày dép',
        availableSizes: ['39', '40', '41', '42', '43'],
        availableColors: ['Đen', 'Trắng'],
        images: ['https://via.placeholder.com/300?text=Giày+thể+thao'],
        sellerId: seller._id,
        rating: 4.6,
        reviewCount: 18,
        soldCount: 32,
      },
      {
        name: 'Áo sơ mi nam - Trắng',
        description:
          'Áo sơ mi linen cao cấp, thoáng mát, chống nhăn. Phù hợp công sở',
        price: 199000,
        stock: 40,
        category: 'Áo sơ mi',
        availableSizes: ['M', 'L', 'XL'],
        availableColors: ['Trắng', 'Xanh nhạt'],
        images: ['https://via.placeholder.com/300?text=Áo+sơ+mi+trắng'],
        sellerId: seller._id,
        rating: 4.7,
        reviewCount: 22,
        soldCount: 35,
      },
      {
        name: 'Mũ nón lưỡi trai - Đen',
        description:
          'Mũ nón thời trang, chất liệu tốt, bền bỉ. Phù hợp với mọi lứa tuổi',
        price: 79000,
        stock: 60,
        category: 'Mũ nón',
        availableSizes: ['Free size'],
        availableColors: ['Đen', 'Trắng', 'Xanh navy'],
        images: ['https://via.placeholder.com/300?text=Mũ+lưỡi+trai'],
        sellerId: seller._id,
        rating: 4.4,
        reviewCount: 15,
        soldCount: 20,
      },
      {
        name: 'Áo hoodie nam - Xám',
        description:
          'Hoodie ấm áp, form rộng thoải mái. Chất liệu fleece mềm mịn',
        price: 299000,
        stock: 25,
        category: 'Áo hoodie',
        availableSizes: ['M', 'L', 'XL', 'XXL'],
        availableColors: ['Xám', 'Đen', 'Nâu'],
        images: ['https://via.placeholder.com/300?text=Áo+hoodie'],
        sellerId: seller._id,
        rating: 4.9,
        reviewCount: 35,
        soldCount: 55,
      },
      {
        name: 'Quần short nam - Xanh lá',
        description:
          'Quần short thích hợp cho mùa hè, vải thoáng mát, nhanh khô',
        price: 129000,
        stock: 45,
        category: 'Quần short',
        availableSizes: ['M', 'L', 'XL'],
        availableColors: ['Xanh lá', 'Đen', 'Xám'],
        images: ['https://via.placeholder.com/300?text=Quần+short'],
        sellerId: seller._id,
        rating: 4.5,
        reviewCount: 14,
        soldCount: 28,
      },
      {
        name: 'Dép xỏ ngón nam - Đen',
        description:
          'Dép mềm mại, thoáng khí, dễ vệ sinh. Phù hợp cho mọi lứa tuổi',
        price: 49000,
        stock: 80,
        category: 'Giày dép',
        availableSizes: ['39', '40', '41', '42'],
        availableColors: ['Đen', 'Nâu'],
        images: ['https://via.placeholder.com/300?text=Dép+xỏ+ngón'],
        sellerId: seller._id,
        rating: 4.3,
        reviewCount: 10,
        soldCount: 15,
      },
    ];

    const result = await Product.insertMany(products);
    console.log(`\n✅ Đã thêm ${result.length} sản phẩm vào database\n`);

    console.log('📦 Danh sách sản phẩm:');
    result.forEach((p, i) => {
      console.log(
        `${i + 1}. ${p.name} - ${p.price.toLocaleString('vi-VN')}₫ (Kho: ${p.stock})`,
      );
    });

    console.log('\n👤 Tài khoản Buyer:');
    console.log('   Email: buyer@shopai.com');
    console.log('   Password: password123');
    console.log('\n🎉 Xong! Reload app để xem sản phẩm');
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    process.exit(1);
  }
};

run();
