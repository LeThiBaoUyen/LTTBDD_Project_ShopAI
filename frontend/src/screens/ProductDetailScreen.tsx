import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Product } from '../types';
import { useCart } from '../context/CartContext';

export default function ProductDetailScreen({ route, navigation }: any) {
  const { product } = route.params as { product: Product };
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(
    product.availableSizes?.[0] || undefined,
  );
  const [selectedColor, setSelectedColor] = useState(
    product.availableColors?.[0] || undefined,
  );
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(product, quantity, {
      size: selectedSize,
      color: selectedColor,
    });
    Alert.alert('Thành công', `Đã thêm ${quantity} sản phẩm vào giỏ hàng`);
    navigation.goBack();
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, {
      size: selectedSize,
      color: selectedColor,
    });
    navigation.navigate('Cart');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết sản phẩm</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        <Image
          source={{ uri: product.image }}
          style={styles.productImage}
          resizeMode="cover"
        />

        <View style={styles.infoSection}>
          <Text style={styles.productName}>{product.name}</Text>

          <View style={styles.ratingSection}>
            <Text style={styles.rating}>⭐ {product.rating}</Text>
            <Text style={styles.reviews}>({product.reviews} nhận xét)</Text>
            <Text style={styles.seller}>Bán bởi: {product.seller}</Text>
          </View>

          <View style={styles.priceSection}>
            <Text style={styles.price}>{product.price.toLocaleString()}₫</Text>
            <Text style={styles.stock}>
              {product.stock > 0 ? `Có sẵn (${product.stock})` : 'Hết hàng'}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
          <Text style={styles.description}>{product.description}</Text>

          <Text style={styles.sectionTitle}>Đánh giá & Nhận xét</Text>
          <View style={styles.reviewsSection}>
            <View style={styles.ratingOverview}>
              <View style={styles.ratingScore}>
                <Text style={styles.ratingScoreText}>{product.rating}</Text>
                <Text style={styles.ratingScoreLabel}>trên 5</Text>
              </View>
              <View style={styles.ratingBars}>
                {[5, 4, 3, 2, 1].map(star => (
                  <View key={star} style={styles.ratingBar}>
                    <Text style={styles.ratingBarStar}>⭐ {star}</Text>
                    <View style={styles.barBackground}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${Math.random() * 100}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.ratingBarCount}>
                      {Math.floor(Math.random() * 50)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <Text style={styles.reviewsTitle}>
              💬 Nhận xét từ khách hàng ({product.reviews})
            </Text>
            <View style={styles.reviewsList}>
              {[1, 2, 3].map(i => (
                <View key={i} style={styles.reviewItem}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.reviewerName}>Khách hàng {i}</Text>
                    <Text style={styles.reviewRating}>⭐ {5 - i}</Text>
                  </View>
                  <Text style={styles.reviewDate}>{i} ngày trước</Text>
                  <Text style={styles.reviewText}>
                    {i === 1
                      ? 'Sản phẩm rất tốt, chất lượng đẹp, giao hàng nhanh!'
                      : i === 2
                      ? 'Ok lắm, đúng như hình ảnh. Sẽ mua lại.'
                      : 'Hàng chất lượng, shop tốt, sẽ giới thiệu bạn'}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <Text style={styles.sectionTitle}>Danh mục</Text>
          <Text style={styles.category}>{product.category}</Text>

          <View style={styles.optionSection}>
            <Text style={styles.sectionTitle}>Kích cỡ</Text>
            <View style={styles.optionRow}>
              {product.availableSizes?.length ? (
                product.availableSizes.map(size => (
                  <TouchableOpacity
                    key={size}
                    style={[
                      styles.optionChip,
                      selectedSize === size && styles.optionChipActive,
                    ]}
                    onPress={() => setSelectedSize(size)}
                  >
                    <Text
                      style={[
                        styles.optionChipText,
                        selectedSize === size && styles.optionChipTextActive,
                      ]}
                    >
                      {size}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.optionHint}>Không có size cụ thể</Text>
              )}
            </View>
          </View>

          <View style={styles.optionSection}>
            <Text style={styles.sectionTitle}>Màu sắc</Text>
            <View style={styles.optionRow}>
              {product.availableColors?.length ? (
                product.availableColors.map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.optionChip,
                      selectedColor === color && styles.optionChipActive,
                    ]}
                    onPress={() => setSelectedColor(color)}
                  >
                    <Text
                      style={[
                        styles.optionChipText,
                        selectedColor === color && styles.optionChipTextActive,
                      ]}
                    >
                      {color}
                    </Text>
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.optionHint}>Không có màu cụ thể</Text>
              )}
            </View>
          </View>

          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>Số lượng</Text>
            <View style={styles.quantityControl}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text style={styles.quantityButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.quantityText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() =>
                  setQuantity(Math.min(product.stock, quantity + 1))
                }
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.button, styles.cartButton]}
          onPress={handleAddToCart}
        >
          <Text style={styles.cartButtonText}>🛒 Thêm vào giỏ</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.buyButton]}
          onPress={handleBuyNow}
        >
          <Text style={styles.buyButtonText}>Mua ngay</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    fontSize: 16,
    color: '#0066cc',
    fontWeight: '600',
    width: 60,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  productImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#eee',
  },
  infoSection: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 10,
  },
  ratingSection: {
    marginBottom: 15,
  },
  rating: {
    fontSize: 14,
    color: '#f39c12',
    fontWeight: '600',
    marginBottom: 3,
  },
  reviews: {
    fontSize: 13,
    color: '#999',
    marginBottom: 3,
  },
  seller: {
    fontSize: 12,
    color: '#666',
  },
  priceSection: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#eee',
    marginBottom: 15,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 5,
  },
  stock: {
    fontSize: 13,
    color: '#27ae60',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginTop: 15,
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
  category: {
    fontSize: 13,
    color: '#666',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  optionSection: {
    marginTop: 10,
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fafafa',
  },
  optionChipActive: {
    borderColor: '#0066cc',
    backgroundColor: '#e6f0ff',
  },
  optionChipText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
  },
  optionChipTextActive: {
    color: '#0066cc',
  },
  optionHint: {
    fontSize: 12,
    color: '#999',
  },
  quantitySection: {
    marginBottom: 20,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  quantityText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 20,
    minWidth: 30,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#fff',
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#0066cc',
  },
  cartButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0066cc',
  },
  buyButton: {
    backgroundColor: '#0066cc',
  },
  buyButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  reviewsSection: {
    backgroundColor: '#fff',
    padding: 15,
    marginTop: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
  ratingOverview: {
    flexDirection: 'row',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  ratingScore: {
    width: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingScoreText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#f39c12',
  },
  ratingScoreLabel: {
    fontSize: 12,
    color: '#999',
  },
  ratingBars: {
    flex: 1,
    marginLeft: 15,
  },
  ratingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingBarStar: {
    fontSize: 12,
    color: '#333',
    width: 30,
  },
  barBackground: {
    flex: 1,
    height: 4,
    backgroundColor: '#eee',
    borderRadius: 2,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#f39c12',
    borderRadius: 2,
  },
  ratingBarCount: {
    fontSize: 12,
    color: '#999',
    width: 30,
    textAlign: 'right',
  },
  reviewsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  reviewsList: {
    gap: 12,
  },
  reviewItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#f39c12',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  reviewerName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  reviewRating: {
    fontSize: 12,
    color: '#f39c12',
  },
  reviewDate: {
    fontSize: 11,
    color: '#999',
    marginBottom: 6,
  },
  reviewText: {
    fontSize: 12,
    color: '#555',
    lineHeight: 18,
  },
});
