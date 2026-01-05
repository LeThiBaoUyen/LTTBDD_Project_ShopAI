import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Image,
  TextInput,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/contexts/auth-context";
import { productService } from "@/services/product-service";
import { orderService } from "@/services/order-service";
import { Product } from "@/types/product";
import { apiClient } from "@/services/api-client";

const { width } = Dimensions.get("window");

export default function SellerHomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState("dashboard");

  // Stats states
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
  });

  // AI Chat states
  const [chatMessages, setChatMessages] = useState<
    Array<{ type: "user" | "ai"; text: string }>
  >([
    {
      type: "ai",
      text: "Xin chào! Tôi là AI Assistant cho người bán. Hãy hỏi tôi về phân tích sản phẩm, xu hướng bán hàng, tối ưu doanh số 📊",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    loadSellerData();
  }, [user]);

  const loadSellerData = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      const data = await productService.getSellerProducts(user.id);
      setProducts(data);

      // Calculate stats
      const totalRevenue = data.reduce(
        (sum, p) => sum + p.price * (p.soldCount || 0),
        0
      );
      const totalOrders = data.reduce((sum, p) => sum + (p.soldCount || 0), 0);

      setStats({
        totalProducts: data.length,
        totalRevenue,
        totalOrders,
        pendingOrders: Math.floor(totalOrders * 0.1), // Mock: 10% pending
      });
    } catch (error) {
      console.error("Error loading products:", error);
      Alert.alert("Lỗi", "Không thể tải dữ liệu");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = chatInput.trim();
    setChatMessages((prev) => [...prev, { type: "user", text: userMessage }]);
    setChatInput("");
    setAiLoading(true);

    try {
      const response = await apiClient.post("/ai/chat", {
        message: userMessage,
      });

      setChatMessages((prev) => [
        ...prev,
        { type: "ai", text: response.data.response },
      ]);
    } catch (error: any) {
      Alert.alert("Lỗi", "Không thể kết nối AI");
      setChatMessages((prev) => [
        ...prev,
        {
          type: "ai",
          text: "Xin lỗi, tôi gặp lỗi khi xử lý yêu cầu. Vui lòng thử lại! 🙏",
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    Alert.alert("Xác nhận", "Bạn có chắc muốn xóa sản phẩm này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await productService.delete(productId);
            loadSellerData();
            Alert.alert("Thành công", "Sản phẩm đã được xóa");
          } catch (error: any) {
            Alert.alert("Lỗi", error.message);
          }
        },
      },
    ]);
  };

  const renderDashboard = () => (
    <ScrollView style={styles.content}>
      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: "#FF6B6B" }]}>
          <Text style={styles.statValue}>{stats.totalProducts}</Text>
          <Text style={styles.statLabel}>Sản phẩm</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#4ECDC4" }]}>
          <Text style={styles.statValue}>{stats.totalOrders}</Text>
          <Text style={styles.statLabel}>Đơn hàng</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#45B7D1" }]}>
          <Text style={styles.statValue}>
            {(stats.totalRevenue / 1000000).toFixed(1)}M
          </Text>
          <Text style={styles.statLabel}>Doanh thu</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#FFA07A" }]}>
          <Text style={styles.statValue}>{stats.pendingOrders}</Text>
          <Text style={styles.statLabel}>Chờ xử lý</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thao tác nhanh</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionBtn}
            onPress={() => router.push("/(seller)/add-product")}
          >
            <Text style={styles.quickActionIcon}>📦</Text>
            <Text style={styles.quickActionText}>Thêm sản phẩm</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionBtn}
            onPress={() => setActiveMenu("orders")}
          >
            <Text style={styles.quickActionIcon}>🛒</Text>
            <Text style={styles.quickActionText}>Đơn hàng</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionBtn}
            onPress={() => setActiveMenu("analytics")}
          >
            <Text style={styles.quickActionIcon}>📊</Text>
            <Text style={styles.quickActionText}>Phân tích</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionBtn}
            onPress={() => setShowChat(!showChat)}
          >
            <Text style={styles.quickActionIcon}>🤖</Text>
            <Text style={styles.quickActionText}>AI Chat</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Products */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sản phẩm gần đây</Text>
          <TouchableOpacity onPress={() => setActiveMenu("products")}>
            <Text style={styles.seeAllText}>Xem tất cả →</Text>
          </TouchableOpacity>
        </View>
        {products.slice(0, 3).map((product) => (
          <View key={product.id} style={styles.productRow}>
            <Image
              source={{ uri: product.image }}
              style={styles.productImage}
            />
            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={1}>
                {product.name}
              </Text>
              <Text style={styles.productPrice}>
                {product.price.toLocaleString("vi-VN")} ₫
              </Text>
              <Text style={styles.productStock}>
                Kho: {product.stock} • Đã bán: {product.soldCount || 0}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderProductItem = ({ item }: { item: Product }) => (
    <View style={styles.productCard}>
      <Image source={{ uri: item.image }} style={styles.productImageLarge} />
      <View style={styles.productInfoCard}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productDesc} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.productDetails}>
          <Text style={styles.price}>
            {item.price.toLocaleString("vi-VN")} ₫
          </Text>
          <Text style={styles.stock}>
            Kho: {item.stock} | ⭐ {item.rating} ({item.reviewCount})
          </Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.editBtn]}
            onPress={() =>
              router.push({
                pathname: "/(seller)/edit-product",
                params: { id: item.id },
              })
            }
          >
            <Text style={styles.actionText}>Sửa</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => handleDeleteProduct(item.id)}
          >
            <Text style={styles.actionText}>Xóa</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderProducts = () => (
    <View style={styles.content}>
      <View style={styles.productsHeader}>
        <Text style={styles.pageTitle}>Quản lý sản phẩm</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push("/(seller)/add-product")}
        >
          <Text style={styles.addButtonText}>+ Thêm sản phẩm</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={renderProductItem}
        contentContainerStyle={styles.productsListContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Chưa có sản phẩm nào</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => router.push("/(seller)/add-product")}
            >
              <Text style={styles.emptyButtonText}>Thêm sản phẩm ngay</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );

  const renderOrders = () => (
    <View style={styles.content}>
      <Text style={styles.pageTitle}>Quản lý đơn hàng</Text>
      <View style={styles.comingSoon}>
        <Text style={styles.comingSoonText}>🚧 Đang phát triển 🚧</Text>
        <Text style={styles.comingSoonDesc}>
          Chức năng quản lý đơn hàng sẽ sớm ra mắt
        </Text>
      </View>
    </View>
  );

  const renderAnalytics = () => (
    <View style={styles.content}>
      <Text style={styles.pageTitle}>Phân tích doanh số</Text>
      <View style={styles.comingSoon}>
        <Text style={styles.comingSoonText}>📊 Đang phát triển 📊</Text>
        <Text style={styles.comingSoonDesc}>
          Báo cáo chi tiết sẽ sớm được cập nhật
        </Text>
      </View>
    </View>
  );

  const renderChat = () => (
    <View style={styles.chatContainer}>
      <View style={styles.chatHeader}>
        <Text style={styles.chatTitle}>🤖 AI Assistant</Text>
        <TouchableOpacity onPress={() => setShowChat(false)}>
          <Text style={styles.chatClose}>✕</Text>
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.chatMessages}>
        {chatMessages.map((msg, index) => (
          <View
            key={index}
            style={[
              styles.chatBubble,
              msg.type === "user" ? styles.userBubble : styles.aiBubble,
            ]}
          >
            <Text
              style={[
                styles.chatText,
                msg.type === "user" ? styles.userText : styles.aiText,
              ]}
            >
              {msg.text}
            </Text>
          </View>
        ))}
        {aiLoading && (
          <View style={[styles.chatBubble, styles.aiBubble]}>
            <ActivityIndicator size="small" color="#666" />
          </View>
        )}
      </ScrollView>
      <View style={styles.chatInputContainer}>
        <TextInput
          style={styles.chatInput}
          value={chatInput}
          onChangeText={setChatInput}
          placeholder="Hỏi AI về sản phẩm, doanh số..."
          multiline
          onSubmitEditing={handleSendMessage}
        />
        <TouchableOpacity
          style={styles.sendButton}
          onPress={handleSendMessage}
          disabled={aiLoading || !chatInput.trim()}
        >
          <Text style={styles.sendButtonText}>➤</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Sidebar */}
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.sidebarTitle}>🏪 Người bán</Text>
          <Text style={styles.sidebarSubtitle}>{user?.username}</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.menuItem,
            activeMenu === "dashboard" && styles.menuItemActive,
          ]}
          onPress={() => {
            setActiveMenu("dashboard");
            setShowChat(false);
          }}
        >
          <Text style={styles.menuIcon}>📊</Text>
          <Text
            style={[
              styles.menuText,
              activeMenu === "dashboard" && styles.menuTextActive,
            ]}
          >
            Dashboard
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.menuItem,
            activeMenu === "products" && styles.menuItemActive,
          ]}
          onPress={() => {
            setActiveMenu("products");
            setShowChat(false);
          }}
        >
          <Text style={styles.menuIcon}>📦</Text>
          <Text
            style={[
              styles.menuText,
              activeMenu === "products" && styles.menuTextActive,
            ]}
          >
            Sản phẩm
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.menuItem,
            activeMenu === "orders" && styles.menuItemActive,
          ]}
          onPress={() => {
            setActiveMenu("orders");
            setShowChat(false);
          }}
        >
          <Text style={styles.menuIcon}>🛒</Text>
          <Text
            style={[
              styles.menuText,
              activeMenu === "orders" && styles.menuTextActive,
            ]}
          >
            Đơn hàng
          </Text>
          {stats.pendingOrders > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{stats.pendingOrders}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.menuItem,
            activeMenu === "analytics" && styles.menuItemActive,
          ]}
          onPress={() => {
            setActiveMenu("analytics");
            setShowChat(false);
          }}
        >
          <Text style={styles.menuIcon}>📈</Text>
          <Text
            style={[
              styles.menuText,
              activeMenu === "analytics" && styles.menuTextActive,
            ]}
          >
            Phân tích
          </Text>
        </TouchableOpacity>

        <View style={styles.sidebarDivider} />

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => {
            Alert.alert("Đăng xuất", "Bạn có chắc muốn đăng xuất?", [
              { text: "Hủy", style: "cancel" },
              {
                text: "Đăng xuất",
                style: "destructive",
                onPress: logout,
              },
            ]);
          }}
        >
          <Text style={styles.menuIcon}>🚪</Text>
          <Text style={styles.menuText}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.main}>
        {activeMenu === "dashboard" && renderDashboard()}
        {activeMenu === "products" && renderProducts()}
        {activeMenu === "orders" && renderOrders()}
        {activeMenu === "analytics" && renderAnalytics()}
      </View>

      {/* AI Chat Floating Button */}
      {!showChat && (
        <TouchableOpacity
          style={styles.chatFloatingButton}
          onPress={() => setShowChat(true)}
        >
          <Text style={styles.chatFloatingIcon}>🤖</Text>
        </TouchableOpacity>
      )}

      {/* AI Chat Panel */}
      {showChat && renderChat()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F5F5F5",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },

  // Sidebar
  sidebar: {
    width: 250,
    backgroundColor: "#FFF",
    borderRightWidth: 1,
    borderRightColor: "#E0E0E0",
    paddingTop: 20,
  },
  sidebarHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    marginBottom: 10,
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF6B6B",
    marginBottom: 4,
  },
  sidebarSubtitle: {
    fontSize: 12,
    color: "#666",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    marginHorizontal: 10,
    marginVertical: 2,
    borderRadius: 8,
  },
  menuItemActive: {
    backgroundColor: "#FFF5F5",
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  menuText: {
    fontSize: 15,
    color: "#333",
    flex: 1,
  },
  menuTextActive: {
    color: "#FF6B6B",
    fontWeight: "600",
  },
  badge: {
    backgroundColor: "#FF6B6B",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: "center",
  },
  badgeText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "bold",
  },
  sidebarDivider: {
    height: 1,
    backgroundColor: "#E0E0E0",
    marginVertical: 10,
    marginHorizontal: 20,
  },

  // Main Content
  main: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    flex: 1,
  },

  // Dashboard
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 12,
  },
  statCard: {
    width: (width - 250 - 48) / 2,
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: "#FFF",
    opacity: 0.9,
  },
  section: {
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  seeAllText: {
    fontSize: 14,
    color: "#FF6B6B",
    fontWeight: "600",
  },
  quickActions: {
    flexDirection: "row",
    gap: 12,
  },
  quickActionBtn: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    backgroundColor: "#F8F8F8",
    borderRadius: 12,
  },
  quickActionIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "600",
  },
  productRow: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: "#F0F0F0",
    marginRight: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FF6B6B",
    marginBottom: 4,
  },
  productStock: {
    fontSize: 12,
    color: "#666",
  },

  // Products List
  productsHeader: {
    backgroundColor: "#FFF",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: "#FF6B6B",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
  },
  addButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
  productsListContent: {
    padding: 16,
  },
  productCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImageLarge: {
    width: "100%",
    height: 200,
    backgroundColor: "#F0F0F0",
  },
  productInfoCard: {
    padding: 16,
  },
  productDesc: {
    fontSize: 13,
    color: "#666",
    marginBottom: 12,
    lineHeight: 18,
  },
  productDetails: {
    marginBottom: 12,
  },
  price: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FF6B6B",
    marginBottom: 4,
  },
  stock: {
    fontSize: 13,
    color: "#666",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  editBtn: {
    backgroundColor: "#007AFF",
  },
  deleteBtn: {
    backgroundColor: "#FF3B30",
  },
  actionText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    marginBottom: 20,
  },
  emptyButton: {
    backgroundColor: "#FF6B6B",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },

  // Coming Soon
  comingSoon: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  comingSoonText: {
    fontSize: 32,
    marginBottom: 16,
  },
  comingSoonDesc: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },

  // AI Chat
  chatFloatingButton: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FF6B6B",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  chatFloatingIcon: {
    fontSize: 28,
  },
  chatContainer: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 350,
    height: 500,
    backgroundColor: "#FFF",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  chatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#FF6B6B",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  chatTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFF",
  },
  chatClose: {
    fontSize: 20,
    color: "#FFF",
    fontWeight: "bold",
  },
  chatMessages: {
    flex: 1,
    padding: 16,
  },
  chatBubble: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#FF6B6B",
  },
  aiBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#F0F0F0",
  },
  chatText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: "#FFF",
  },
  aiText: {
    color: "#333",
  },
  chatInputContainer: {
    flexDirection: "row",
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
    alignItems: "center",
  },
  chatInput: {
    flex: 1,
    backgroundColor: "#F8F8F8",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 80,
    marginRight: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FF6B6B",
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});
