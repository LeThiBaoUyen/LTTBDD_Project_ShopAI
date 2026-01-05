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
  sellerId: mongoose.Schema.Types.ObjectId,
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  soldCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Product = mongoose.model('Product', productSchema);

const fixProductImages = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Tìm tất cả sản phẩm
    const products = await Product.find({});
    console.log(`📦 Tìm thấy ${products.length} sản phẩm`);

    let fixed = 0;
    let skipped = 0;

    for (const product of products) {
      let needsUpdate = false;
      const newImages = [];

      // Kiểm tra từng URL
      for (const imageUrl of product.images || []) {
        // Kiểm tra URL có hợp lệ không
        if (
          !imageUrl ||
          imageUrl.includes('via.placeholder.com') || // via.placeholder đã ngừng hoạt động
          imageUrl.startsWith('300?text=') ||
          !imageUrl.startsWith('http')
        ) {
          // URL không hợp lệ, thay thế
          needsUpdate = true;
          const seed = product.name.replace(/[^a-zA-Z0-9]/g, '');
          newImages.push(`https://picsum.photos/seed/${seed}/300/300`);
        } else {
          // URL hợp lệ, giữ nguyên
          newImages.push(imageUrl);
        }
      }

      // Nếu không có ảnh nào, thêm placeholder
      if (newImages.length === 0) {
        needsUpdate = true;
        const seed = product.name.replace(/[^a-zA-Z0-9]/g, '');
        newImages.push(`https://picsum.photos/seed/${seed}/300/300`);
      }

      if (needsUpdate) {
        product.images = newImages;
        await product.save();
        fixed++;
        console.log(
          `✅ Fixed: ${product.name} -> ${newImages[0].substring(0, 60)}...`,
        );
      } else {
        skipped++;
      }
    }

    console.log('\n📊 KẾT QUẢ:');
    console.log(`   - Đã sửa: ${fixed} sản phẩm`);
    console.log(`   - Bỏ qua: ${skipped} sản phẩm`);
    console.log(`   - Tổng: ${products.length} sản phẩm`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error.message);
    process.exit(1);
  }
};

fixProductImages();
