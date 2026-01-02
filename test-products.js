#!/usr/bin/env node

/**
 * Script test đẩy sản phẩm lên MongoDB qua API
 * Chạy: node test-products.js
 */

const API_URL = "http://localhost:3000";

// Sample products
const sampleProducts = [
  {
    name: "Áo thun nam cao cấp",
    description: "Áo thun nam chất liệu cotton 100%, thoáng mát, bền bỉ",
    price: 150000,
    category: "Áo thun",
    stock: 50,
    images: ["https://via.placeholder.com/300x300?text=Ao+Thun+Nam"],
  },
  {
    name: "Quần jean nữ trendy",
    description: "Quần jean nữ theo xu hướng 2024, co giãn thoải mái",
    price: 250000,
    category: "Quần jean",
    stock: 30,
    images: ["https://via.placeholder.com/300x300?text=Quan+Jean+Nu"],
  },
  {
    name: "Giày thể thao unisex",
    description: "Giày thể thao đa năng, phù hợp mọi lứa tuổi",
    price: 350000,
    category: "Giày dép",
    stock: 25,
    images: ["https://via.placeholder.com/300x300?text=Giay+The+Thao"],
  },
  {
    name: "Mũ snapback đẹp",
    description: "Mũ snapback phom chuẩn, chất liệu vải cao cấp",
    price: 120000,
    category: "Phụ kiện",
    stock: 40,
    images: ["https://via.placeholder.com/300x300?text=Mu+Snapback"],
  },
  {
    name: "Ba lô laptop 15 inch",
    description: "Ba lô có ngăn riêng cho laptop, khóa kéo bền bỉ",
    price: 450000,
    category: "Ba lô",
    stock: 20,
    images: ["https://via.placeholder.com/300x300?text=Ba+Lo+Laptop"],
  },
];

// Register seller account
async function registerSeller() {
  try {
    console.log("🔐 Đăng ký tài khoản bán hàng...");
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `seller${Date.now()}@example.com`,
        password: "password123",
        fullName: "Shop Bán Hàng",
        role: "SELLER",
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("❌ Lỗi đăng ký:", error);
      return null;
    }

    const data = await response.json();
    console.log("✅ Đăng ký thành công!");
    console.log(`📧 Email: ${data.user.email}`);
    console.log(`🆔 User ID: ${data.user.id}`);
    console.log(`🔑 Token: ${data.access_token.substring(0, 20)}...`);

    return data.access_token;
  } catch (error) {
    console.error("❌ Lỗi:", error);
    return null;
  }
}

// Create products
async function createProducts(token) {
  console.log("\n📦 Đẩy sản phẩm lên...");

  for (const product of sampleProducts) {
    try {
      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(product),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error(`❌ ${product.name}: ${error.message}`);
        continue;
      }

      const data = await response.json();
      console.log(`✅ ${product.name} (${data._id || data.id})`);
    } catch (error) {
      console.error(`❌ ${product.name}: ${error.message}`);
    }
  }
}

// Get all products
async function getAllProducts() {
  console.log("\n📋 Danh sách sản phẩm hiện có:");

  try {
    const response = await fetch(`${API_URL}/products`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      console.error("❌ Lỗi lấy danh sách sản phẩm");
      return;
    }

    const products = await response.json();
    console.log(`\n📊 Tổng cộng: ${products.length} sản phẩm\n`);

    products.forEach((p, i) => {
      console.log(`${i + 1}. ${p.name}`);
      console.log(`   💰 Giá: ${p.price.toLocaleString()}đ`);
      console.log(`   📦 Kho: ${p.stock} sản phẩm`);
      console.log(`   ⭐ Rating: ${p.rating}/5 (${p.reviewCount} reviews)`);
      console.log("");
    });
  } catch (error) {
    console.error("❌ Lỗi:", error);
  }
}

// Main
async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("🛍️  ShopAI - Test Đẩy Sản Phẩm Lên MongoDB");
  console.log("═══════════════════════════════════════════\n");

  // Register seller
  const token = await registerSeller();

  if (!token) {
    console.error("❌ Không thể đăng ký tài khoản");
    process.exit(1);
  }

  // Create products
  await createProducts(token);

  // Get all products
  await getAllProducts();

  console.log("\n✨ Hoàn thành!");
  console.log("📱 Frontend URL: http://localhost:8081");
  console.log("🔙 Backend URL: http://localhost:3000");
}

main().catch(console.error);
