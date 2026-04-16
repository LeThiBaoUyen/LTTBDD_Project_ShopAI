import React, { useEffect, useMemo, useState } from 'react';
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
import { useIsFocused } from '@react-navigation/native';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { productService, reviewService } from '../services/api';

interface ProductReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt?: string;
  userId?: {
    fullName?: string;
  };
}

export default function ProductDetailScreen({ route, navigation }: any) {
  const { product } = route.params as { product: Product };
  const isFocused = useIsFocused();
  const [currentProduct, setCurrentProduct] = useState<Product>(product);
  const [productReviews, setProductReviews] = useState<ProductReview[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(
    product.availableSizes?.[0] || undefined,
  );
  const [selectedColor, setSelectedColor] = useState(
    product.availableColors?.[0] || undefined,
  );
  const { addToCart } = useCart();

  useEffect(() => {
    setCurrentProduct(product);
  }, [product]);

  useEffect(() => {
    const productId = currentProduct?._id || currentProduct?.id;
    if (!isFocused || !productId) return;

    const loadProductData = async () => {
      const [latestProduct, reviews] = await Promise.all([
        productService.getProduct(String(productId)),
        reviewService.getProductReviews(String(productId)),
      ]);

      if (latestProduct) {
        setCurrentProduct(latestProduct);
      }

      if (Array.isArray(reviews)) {
        setProductReviews(reviews);
      }
    };

    loadProductData();
  }, [isFocused, currentProduct?._id, currentProduct?.id]);

  const averageRating = useMemo(() => {
    if (productReviews.length === 0) {
      return Number(currentProduct.rating || 0);
    }

    const total = productReviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0,
    );

    return Number((total / productReviews.length).toFixed(1));
  }, [productReviews, currentProduct.rating]);

  const totalReviews =
    productReviews.length > 0
      ? productReviews.length
      : Number(currentProduct.reviews || 0);

  const ratingDistribution = useMemo(() => {
    const counts = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    productReviews.forEach(review => {
      const star = Number(review.rating || 0);
      if (star >= 1 && star <= 5) {
        counts[star as 1 | 2 | 3 | 4 | 5] += 1;
      }
    });

    return counts;
  }, [productReviews]);

  const handleAddToCart = () => {
    addToCart(currentProduct, quantity, {
      size: selectedSize,
      color: selectedColor,
    });
    Alert.alert('Thành công', `Đã thêm ${quantity} sản phẩm vào giỏ hàng`);
    navigation.goBack();
  };

  const handleBuyNow = () => {
    addToCart(currentProduct, quantity, {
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
          source={{ uri: currentProduct.image }}
          style={styles.productImage}
          resizeMode="cover"
        />

        <View style={styles.infoSection}>
          <Text style={styles.productName}>{currentProduct.name}</Text>

          <View style={styles.ratingSection}>
            <Text style={styles.rating}>⭐ {averageRating}</Text>
            <Text style={styles.reviews}>({totalReviews} nhận xét)</Text>
            <Text style={styles.seller}>Bán bởi: {currentProduct.seller}</Text>
          </View>

          <View style={styles.priceSection}>
            <Text style={styles.price}>{currentProduct.price.toLocaleString()}₫</Text>
            <Text style={styles.stock}>
              {currentProduct.stock > 0
                ? `Có sẵn (${currentProduct.stock})`
                : 'Hết hàng'}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
          <Text style={styles.description}>{currentProduct.description}</Text>

          <Text style={styles.sectionTitle}>Đánh giá & Nhận xét</Text>
          <View style={styles.reviewsSection}>
            <View style={styles.ratingOverview}>
              <View style={styles.ratingScore}>
                <Text style={styles.ratingScoreText}>{averageRating}</Text>
                <Text style={styles.ratingScoreLabel}>trên 5</Text>
              </View>
              <View style={styles.ratingBars}>
                {[5, 4, 3, 2, 1].map((star, index) => (
                  <View key={`rating-bar-${star}-${index}`} style={styles.ratingBar}>
                    <Text style={styles.ratingBarStar}>⭐ {star}</Text>
                    <View style={styles.barBackground}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width:
                              totalReviews > 0
                                ? `${(ratingDistribution[star as 1 | 2 | 3 | 4 | 5] / totalReviews) * 100}%`
                                : '0%',
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.ratingBarCount}>
                      {ratingDistribution[star as 1 | 2 | 3 | 4 | 5]}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <Text style={styles.reviewsTitle}>
              💬 Nhận xét từ khách hàng ({totalReviews})
            </Text>
            <View style={styles.reviewsList}>
              {productReviews.length === 0 ? (
                <Text style={styles.noReviewsText}>
                  Chưa có đánh giá nào cho sản phẩm này.
                </Text>
              ) : (
                productReviews.map((review, index) => (
                  <View
                    key={`${review?._id || 'review'}-${index}`}
                    style={styles.reviewItem}
                  >
                    <View style={styles.reviewHeader}>
                      <Text style={styles.reviewerName}>
                        {review.userId?.fullName || 'Khách hàng'}
                      </Text>
                      <Text style={styles.reviewRating}>⭐ {review.rating}</Text>
                    </View>
                    <Text style={styles.reviewDate}>
                      {review.createdAt
                        ? new Date(review.createdAt).toLocaleDateString('vi-VN')
                        : 'Vừa xong'}
                    </Text>
                    <Text style={styles.reviewText}>{review.comment}</Text>
                  </View>
                ))
              )}
            </View>
          </View>

          <Text style={styles.sectionTitle}>Danh mục</Text>
          <Text style={styles.category}>{currentProduct.category}</Text>

          <View style={styles.optionSection}>
            <Text style={styles.sectionTitle}>Kích cỡ</Text>
            <View style={styles.optionRow}>
              {currentProduct.availableSizes?.length ? (
                currentProduct.availableSizes.map((size, index) => (
                  <TouchableOpacity
                    key={`size-${size}-${index}`}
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
              {currentProduct.availableColors?.length ? (
                currentProduct.availableColors.map((color, index) => (
                  <TouchableOpacity
                    key={`color-${color}-${index}`}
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
                  setQuantity(Math.min(currentProduct.stock, quantity + 1))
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
  noReviewsText: {
    fontSize: 13,
    color: '#777',
    fontStyle: 'italic',
  },
});
