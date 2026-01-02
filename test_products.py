import requests
import json
from datetime import datetime

API_URL = "http://localhost:3000"

# Sample products
products = [
    {
        "name": "Áo thun nam cao cấp",
        "description": "Áo thun nam chất liệu cotton 100%, thoáng mát, bền bỉ",
        "price": 150000,
        "category": "Áo thun",
        "stock": 50,
        "images": ["https://via.placeholder.com/300x300?text=Ao+Thun+Nam"],
    },
    {
        "name": "Quần jean nữ trendy",
        "description": "Quần jean nữ theo xu hướng 2024, co giãn thoải mái",
        "price": 250000,
        "category": "Quần jean",
        "stock": 30,
        "images": ["https://via.placeholder.com/300x300?text=Quan+Jean+Nu"],
    },
    {
        "name": "Giày thể thao unisex",
        "description": "Giày thể thao đa năng, phù hợp mọi lứa tuổi",
        "price": 350000,
        "category": "Giày dép",
        "stock": 25,
        "images": ["https://via.placeholder.com/300x300?text=Giay+The+Thao"],
    },
]

print("=" * 50)
print("🛍️ ShopAI - Đẩy Sản Phẩm Lên MongoDB")
print("=" * 50)

# Register seller
print("\n🔐 Đăng ký tài khoản bán hàng...")
seller_email = f"seller{int(datetime.now().timestamp())}@example.com"
seller_data = {
    "email": seller_email,
    "password": "password123",
    "fullName": "Shop Bán Hàng",
    "role": "SELLER",
}

try:
    response = requests.post(f"{API_URL}/auth/register", json=seller_data)
    if response.status_code == 201 or response.status_code == 200:
        auth_data = response.json()
        token = auth_data.get("access_token")
        user_id = auth_data.get("user", {}).get("id")
        print(f"✅ Đăng ký thành công!")
        print(f"📧 Email: {seller_email}")
        print(f"🆔 User ID: {user_id}")
        print(f"🔑 Token: {token[:20]}...")
    else:
        print(f"❌ Lỗi: {response.status_code} - {response.text}")
        exit(1)
except Exception as e:
    print(f"❌ Lỗi: {e}")
    exit(1)

# Upload products
print("\n📦 Đẩy sản phẩm lên...")
headers = {
    "Authorization": f"Bearer {token}",
    "Content-Type": "application/json",
}

for product in products:
    try:
        response = requests.post(f"{API_URL}/products", json=product, headers=headers)
        if response.status_code == 201 or response.status_code == 200:
            data = response.json()
            product_id = data.get("_id") or data.get("id")
            print(f"✅ {product['name']} (ID: {product_id})")
        else:
            print(f"❌ {product['name']}: {response.status_code}")
    except Exception as e:
        print(f"❌ {product['name']}: {e}")

# Get all products
print("\n📋 Danh sách sản phẩm hiện có:")
try:
    response = requests.get(f"{API_URL}/products")
    if response.status_code == 200:
        all_products = response.json()
        print(f"\n📊 Tổng cộng: {len(all_products)} sản phẩm\n")
        
        for i, p in enumerate(all_products, 1):
            print(f"{i}. {p['name']}")
            print(f"   💰 Giá: {p['price']:,}đ")
            print(f"   📦 Kho: {p['stock']} sản phẩm")
            print(f"   ⭐ Rating: {p['rating']}/5 ({p['reviewCount']} reviews)")
            print()
except Exception as e:
    print(f"❌ Lỗi: {e}")

print("✨ Hoàn thành!")
print("📱 Frontend: npx expo start")
print("🔙 Backend: npm run start:dev")
