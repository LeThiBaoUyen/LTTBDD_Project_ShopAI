const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://shopai_user:Shopai123@cluster0.tdowe.mongodb.net/shopai';

// Product Schema
const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  stock: Number,
  category: String,
  images: [String],
  availableSizes: { type: [String], default: [] },
  availableColors: { type: [String], default: [] },
  sellerId: mongoose.Schema.Types.ObjectId,
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Product = mongoose.model('Product', productSchema);

// User Schema để lấy seller
const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  fullName: String,
  role: String,
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

const seedProducts = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Lấy seller đầu tiên
    const seller = await User.findOne({ role: 'SELLER' });

    if (!seller) {
      console.log('❌ Không tìm thấy seller nào. Vui lòng tạo seller trước');
      process.exit(1);
    }

    console.log(`📦 Sử dụng seller: ${seller.fullName} (${seller.email})`);

    const products = [
      {
        name: 'Áo thun cotton nam',
        description:
          'Áo thun 100% cotton, co giãn tốt, thoáng mát. Phù hợp mặc hàng ngày',
        price: 89000,
        stock: 50,
        category: 'Áo thun',
        images: [
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop',
        ],
        availableSizes: ['S', 'M', 'L', 'XL', 'XXL'],
        availableColors: ['Trắng', 'Đen', 'Xanh', 'Đỏ'],
        sellerId: seller._id,
        rating: 4.5,
        reviewCount: 12,
        soldCount: 25,
      },
      {
        name: 'Quần jean nam',
        description:
          'Quần jean chất lượng cao, form ôm vừa vặn. Thích hợp cho mọi dịp',
        price: 249000,
        stock: 30,
        category: 'Quần jean',
        images: [
          'https://images.unsplash.com/photo-1542272454315-7f6fabf11b83?w=300&h=300&fit=crop',
        ],
        availableSizes: ['28', '30', '32', '34', '36'],
        availableColors: ['Xanh đậm', 'Xanh nhạt', 'Đen'],
        sellerId: seller._id,
        rating: 4.8,
        reviewCount: 28,
        soldCount: 45,
      },
      {
        name: 'Giày thể thao nam',
        description:
          'Giày thể thao thoáng khí, đế bền. Không thấm nước, dễ vệ sinh',
        price: 349000,
        stock: 20,
        category: 'Giày dép',
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop',
        ],
        availableSizes: ['36', '37', '38', '39', '40', '41', '42', '43'],
        availableColors: ['Đen', 'Trắng', 'Xám', 'Xanh'],
        sellerId: seller._id,
        rating: 4.6,
        reviewCount: 18,
        soldCount: 32,
      },
      {
        name: 'Áo sơ mi nam',
        description:
          'Áo sơ mi linen cao cấp, thoáng mát, chống nhăn. Phù hợp công sở',
        price: 199000,
        stock: 40,
        category: 'Áo sơ mi',
        images: [
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=300&h=300&fit=crop',
        ],
        availableSizes: ['S', 'M', 'L', 'XL'],
        availableColors: ['Trắng', 'Xanh nhạt', 'Hồng nhạt', 'Vàng'],
        sellerId: seller._id,
        rating: 4.7,
        reviewCount: 22,
        soldCount: 35,
      },
      {
        name: 'Mũ nón lưỡi trai',
        description:
          'Mũ nón thời trang, chất liệu tốt, bền bỉ. Phù hợp với mọi lứa tuổi',
        price: 79000,
        stock: 60,
        category: 'Mũ nón',
        images: [
          'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=300&h=300&fit=crop',
        ],
        availableSizes: ['Một kích cỡ'],
        availableColors: ['Đen', 'Trắng', 'Xám', 'Nâu', 'Xanh'],
        sellerId: seller._id,
        rating: 4.4,
        reviewCount: 15,
        soldCount: 20,
      },
      {
        name: 'Áo hoodie nam',
        description:
          'Hoodie ấm áp, form rộng thoải mái. Chất liệu fleece mềm mịn',
        price: 299000,
        stock: 25,
        category: 'Áo hoodie',
        images: [
          'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=300&h=300&fit=crop',
        ],
        availableSizes: ['S', 'M', 'L', 'XL', 'XXL'],
        availableColors: ['Xám', 'Đen', 'Trắng', 'Xanh đậm'],
        sellerId: seller._id,
        rating: 4.9,
        reviewCount: 35,
        soldCount: 55,
      },
      {
        name: 'Quần short nam',
        description:
          'Quần short thích hợp cho mùa hè, vải thoáng mát, nhanh khô',
        price: 129000,
        stock: 45,
        category: 'Quần short',
        images: [
          'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=300&h=300&fit=crop',
        ],
        availableSizes: ['S', 'M', 'L', 'XL'],
        availableColors: ['Xanh lá', 'Đen', 'Trắng', 'Xám'],
        sellerId: seller._id,
        rating: 4.5,
        reviewCount: 14,
        soldCount: 28,
      },
      {
        name: 'Dép xỏ ngón nam',
        description:
          'Dép mềm mại, thoáng khí, dễ vệ sinh. Phù hợp cho mọi lứa tuổi',
        price: 49000,
        stock: 80,
        category: 'Giày dép',
        images: [
          'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=300&h=300&fit=crop',
        ],
        availableSizes: ['36', '37', '38', '39', '40', '41', '42'],
        availableColors: ['Đen', 'Xanh', 'Trắng', 'Hồng'],
        sellerId: seller._id,
        rating: 4.3,
        reviewCount: 10,
        soldCount: 15,
      },
    ];

    // Xóa sản phẩm cũ của seller này
    await Product.deleteMany({ sellerId: seller._id });
    console.log('🧹 Xóa sản phẩm cũ');

    // Thêm sản phẩm mới
    const result = await Product.insertMany(products);
    console.log(`✅ Đã thêm ${result.length} sản phẩm vào database`);

    // Hiển thị danh sách
    console.log('\n📦 Danh sách sản phẩm:');
    result.forEach((p, i) => {
      console.log(
        `${i + 1}. ${p.name} - ${p.price.toLocaleString('vi-VN')}₫ (${p.stock} cái)`,
      );
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    process.exit(1);
  }
};

seedProducts();
