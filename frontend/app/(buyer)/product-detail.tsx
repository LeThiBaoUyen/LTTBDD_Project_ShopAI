import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  TextInput,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuth } from "@/contexts/auth-context";
import { useCart } from "@/contexts/cart-context";
import { productService } from "@/services/product-service";
import { reviewService } from "@/services/review-service";
import { Product } from "@/types/product";
import { Review } from "@/types/review";

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const { addItem, isInCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOrdering, setIsOrdering] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    loadProduct();
    loadReviews();
  }, [id]);

  const loadProduct = async () => {
    try {
      if (!id || typeof id !== "string") return;
      const data = await productService.getById(id);
      setProduct(data);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải sản phẩm");
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      if (!id || typeof id !== "string") return;
      const data = await reviewService.getProductReviews(id);
      setReviews(data);
    } catch (error) {
      console.error("Error loading reviews:", error);
    }
  };

  const handleAddToCart = async () => {
    if (!product || !user) return;

    const qty = parseInt(quantity) || 1;

    if (qty > product.stock) {
      Alert.alert("Lỗi", "Số lượng vượt quá hàng có sẵn");
      return;
    }

    try {
      setIsOrdering(true);
      await addItem(product, qty);
      Alert.alert("Thành công", "Đã thêm vào giỏ hàng", [
        { text: "Xem giỏ hàng", onPress: () => router.push("/(buyer)/cart") },
        { text: "Tiếp tục mua", style: "cancel" },
      ]);
    } catch (error: any) {
      Alert.alert("Lỗi", error.message);
    } finally {
      setIsOrdering(false);
    }
  };

  const handleBuyNow = async () => {
    if (!product) return;
    const qty = parseInt(quantity) || 1;
    await addItem(product, qty);
    router.push("/(buyer)/cart");
  };

  const handleSubmitReview = async () => {
    if (!product || !reviewComment.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập nội dung đánh giá");
      return;
    }

    try {
      setIsSubmittingReview(true);
      await reviewService.createReview({
        productId: product.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      Alert.alert("Thành công", "Đã gửi đánh giá");
      setShowReviewForm(false);
      setReviewComment("");
      setReviewRating(5);
      loadReviews();
      loadProduct(); // Reload để cập nhật rating
    } catch (error: any) {
      Alert.alert("Lỗi", error.message || "Không thể gửi đánh giá");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centerContainer}>
        <Text>Sản phẩm không tồn tại</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Product Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{
            uri:
              product.images?.[0] ||
              product.image ||
              "https://picsum.photos/300/300",
          }}
          style={styles.image}
          resizeMode="cover"
          onError={() => console.log("Image failed to load, using placeholder")}
        />
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingText}>⭐ {product.rating}</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Product Info */}
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.category}>{product.category}</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{product.reviewCount}</Text>
              <Text style={styles.statLabel}>Đánh giá</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{product.stock}</Text>
              <Text style={styles.statLabel}>Còn hàng</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{product.soldCount || 0}</Text>
              <Text style={styles.statLabel}>Đã bán</Text>
            </View>
          </View>
        </View>

        {/* Price Section */}
        <View style={styles.priceSection}>
          <Text style={styles.price}>
            {product.price.toLocaleString("vi-VN")} ₫
          </Text>
        </View>

        {/* Description */}
        <View style={styles.descSection}>
          <Text style={styles.sectionTitle}>Mô tả sản phẩm</Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>

        {/* Quantity Section */}
        <View style={styles.quantitySection}>
          <Text style={styles.sectionTitle}>Số lượng</Text>
          <View style={styles.quantityInput}>
            <TouchableOpacity
              onPress={() => {
                const qty = Math.max(1, parseInt(quantity) - 1);
                setQuantity(qty.toString());
              }}
              style={styles.quantityBtn}
            >
              <Text style={styles.quantityBtnText}>−</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.quantityValue}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="numeric"
              textAlign="center"
            />
            <TouchableOpacity
              onPress={() => {
                const qty = Math.min(product.stock, parseInt(quantity) + 1);
                setQuantity(qty.toString());
              }}
              style={styles.quantityBtn}
            >
              <Text style={styles.quantityBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Seller Info */}
        <View style={styles.sellerSection}>
          <Text style={styles.sectionTitle}>Thông tin người bán</Text>
          <View style={styles.sellerCard}>
            <View style={styles.sellerAvatar}>
              <Text style={styles.avatarText}>
                {product.sellerId?.charAt(0).toUpperCase() || "S"}
              </Text>
            </View>
            <View style={styles.sellerInfo}>
              <Text style={styles.sellerName}>Cửa hàng</Text>
              <Text style={styles.sellerRating}>
                ⭐ {product.rating} ({product.reviewCount} đánh giá)
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={[styles.button, styles.cartButton]}
            onPress={handleAddToCart}
            disabled={isOrdering || product.stock === 0}
          >
            {isOrdering ? (
              <ActivityIndicator color="#FF6B6B" />
            ) : (
              <Text style={styles.cartButtonText}>🛒 Giỏ hàng</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buyButton]}
            onPress={handleBuyNow}
            disabled={isOrdering || product.stock === 0}
          >
            <Text style={styles.buyButtonText}>Mua ngay</Text>
          </TouchableOpacity>
        </View>

        {product.stock === 0 && (
          <View style={styles.outOfStockBanner}>
            <Text style={styles.outOfStockText}>Hết hàng</Text>
          </View>
        )}

        {/* Reviews Section */}
        <View style={styles.reviewsSection}>
          <View style={styles.reviewsHeader}>
            <Text style={styles.sectionTitle}>Đánh giá ({reviews.length})</Text>
            {user && (
              <TouchableOpacity
                style={styles.addReviewBtn}
                onPress={() => setShowReviewForm(!showReviewForm)}
              >
                <Text style={styles.addReviewBtnText}>
                  {showReviewForm ? "Hủy" : "+ Viết đánh giá"}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Review Form */}
          {showReviewForm && (
            <View style={styles.reviewForm}>
              <Text style={styles.formLabel}>Đánh giá của bạn:</Text>
              <View style={styles.starsInput}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setReviewRating(star)}
                  >
                    <Text style={styles.starIcon}>
                      {star <= reviewRating ? "⭐" : "☆"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                style={styles.reviewInput}
                placeholder="Nhập nhận xét của bạn..."
                value={reviewComment}
                onChangeText={setReviewComment}
                multiline
                numberOfLines={4}
                editable={!isSubmittingReview}
              />
              <TouchableOpacity
                style={styles.submitReviewBtn}
                onPress={handleSubmitReview}
                disabled={isSubmittingReview}
              >
                {isSubmittingReview ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitReviewText}>Gửi đánh giá</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Review List */}
          {reviews.length === 0 ? (
            <Text style={styles.noReviews}>Chưa có đánh giá nào</Text>
          ) : (
            reviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewerInfo}>
                    <View style={styles.reviewerAvatar}>
                      <Text style={styles.reviewerAvatarText}>
                        {review.userName?.charAt(0).toUpperCase() || "U"}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.reviewerName}>
                        {review.userName || "Người dùng"}
                      </Text>
                      <View style={styles.reviewStars}>
                        {Array.from({ length: 5 }, (_, i) => (
                          <Text key={i} style={styles.reviewStar}>
                            {i < review.rating ? "⭐" : "☆"}
                          </Text>
                        ))}
                      </View>
                    </View>
                  </View>
                  <Text style={styles.reviewDate}>
                    {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                  </Text>
                </View>
                <Text style={styles.reviewComment}>{review.comment}</Text>
              </View>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 300,
    backgroundColor: "#fff",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  ratingBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: "#FF6B6B",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  ratingText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  content: {
    padding: 16,
  },
  productInfo: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  productName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  category: {
    fontSize: 14,
    color: "#999",
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  stat: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF6B6B",
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  priceSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#FF6B6B",
  },
  price: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FF6B6B",
  },
  descSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: "#666",
    lineHeight: 22,
  },
  quantitySection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  quantityInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    overflow: "hidden",
  },
  quantityBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#f5f5f5",
  },
  quantityBtnText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  quantityValue: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
    color: "#333",
  },
  sellerSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  sellerCard: {
    flexDirection: "row",
    alignItems: "center",
  },
  sellerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FF6B6B",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  sellerInfo: {
    flex: 1,
  },
  sellerName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  sellerRating: {
    fontSize: 13,
    color: "#999",
    marginTop: 2,
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cartButton: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#FF6B6B",
  },
  cartButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF6B6B",
  },
  buyButton: {
    backgroundColor: "#FF6B6B",
  },
  buyButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  outOfStockBanner: {
    backgroundColor: "#FFE8E8",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  outOfStockText: {
    color: "#FF6B6B",
    fontWeight: "bold",
    fontSize: 14,
  },
  reviewsSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  reviewsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  addReviewBtn: {
    backgroundColor: "#FF6B6B",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addReviewBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  reviewForm: {
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  starsInput: {
    flexDirection: "row",
    marginBottom: 12,
  },
  starIcon: {
    fontSize: 30,
    marginRight: 4,
  },
  reviewInput: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    fontSize: 14,
    textAlignVertical: "top",
    marginBottom: 12,
  },
  submitReviewBtn: {
    backgroundColor: "#FF6B6B",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  submitReviewText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  noReviews: {
    textAlign: "center",
    color: "#999",
    fontSize: 14,
    paddingVertical: 20,
  },
  reviewCard: {
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingVertical: 12,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  reviewerInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  reviewerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FF6B6B",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  reviewerAvatarText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  reviewStars: {
    flexDirection: "row",
    marginTop: 2,
  },
  reviewStar: {
    fontSize: 14,
  },
  reviewDate: {
    fontSize: 12,
    color: "#999",
  },
  reviewComment: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
});
