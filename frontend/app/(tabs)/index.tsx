import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "expo-router";
import { productService } from "@/services/product-service";
import { Product } from "@/types/product";
import { UserRole } from "@/types/user";
import { useCart } from "@/contexts/cart-context";

export default function HomeScreen() {
  const { user, isLoading: authLoading, logout } = useAuth();
  const { itemCount, addItem, isInCart } = useCart();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // AI Features states - Chatbot format
  const [activeTab, setActiveTab] = useState<"chat" | "analysis">("chat");
  const [chatMessages, setChatMessages] = useState<
    Array<{ type: "user" | "ai"; text: string }>
  >([
    {
      type: "ai",
      text: "Xin chào! Tôi là AI Assistant. Hãy hỏi tôi về sản phẩm 😊",
    },
  ]);
  const [chatInput, setChatInput] = useState("");

  const [analysisMessages, setAnalysisMessages] = useState<
    Array<{ type: "user" | "ai"; text: string }>
  >([{ type: "ai", text: "Nhập tên sản phẩm để tôi phân tích chi tiết 🔍" }]);
  const [analysisInput, setAnalysisInput] = useState("");

  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/(auth)/login");
    } else if (user) {
      loadProducts();
    }
  }, [user, authLoading]);

  const loadProducts = async () => {
    try {
      const data = await productService.getAll();
      setProducts(data);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  // AI Chat Assistant - Chatbot style (call Gemini via Backend)
  const handleSendChatMessage = async () => {
    if (!chatInput.trim()) return;

    // Add user message
    const userMsg = { type: "user" as const, text: chatInput };
    setChatMessages((prev) => [...prev, userMsg]);
    const queryText = chatInput;
    setChatInput("");

    setAiLoading(true);
    try {
      const response = await fetch("http://localhost:3000/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryText }),
      });
      const data = await response.json();

      if (data.success) {
        setChatMessages((prev) => [
          ...prev,
          { type: "ai", text: data.message },
        ]);
      } else {
        setChatMessages((prev) => [
          ...prev,
          { type: "ai", text: "❌ " + data.message },
        ]);
      }
    } catch (error) {
      setChatMessages((prev) => [
        ...prev,
        {
          type: "ai",
          text: "❌ Lỗi kết nối. Kiểm tra backend có chạy trên port 3000 không?",
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // AI Product Analysis - Chatbot style (call Gemini via Backend)
  const handleSendAnalysisMessage = async () => {
    if (!analysisInput.trim()) return;

    // Add user message
    const userMsg = { type: "user" as const, text: analysisInput };
    setAnalysisMessages((prev) => [...prev, userMsg]);
    const productName = analysisInput;
    setAnalysisInput("");

    setAiLoading(true);
    try {
      const response = await fetch("http://localhost:3000/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName }),
      });
      const data = await response.json();

      if (data.success) {
        setAnalysisMessages((prev) => [
          ...prev,
          { type: "ai", text: data.message },
        ]);
      } else {
        setAnalysisMessages((prev) => [
          ...prev,
          { type: "ai", text: "❌ " + data.message },
        ]);
      }
    } catch (error) {
      setAnalysisMessages((prev) => [
        ...prev,
        {
          type: "ai",
          text: "❌ Lỗi kết nối. Kiểm tra backend có chạy trên port 3000 không?",
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // Personalized Recommendations - Gợi ý sản phẩm dựa trên đánh giá và lượt bán
  const loadRecommendations = () => {
    const sorted = [...products]
      .sort((a, b) => {
        const scoreA = ((a.rating || 5) * (a.soldCount || 0)) / 100;
        const scoreB = ((b.rating || 5) * (b.soldCount || 0)) / 100;
        return scoreB - scoreA;
      })
      .slice(0, 4);
    setRecommendations(sorted);
  };

  useEffect(() => {
    loadRecommendations();
  }, [products]);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { id: "all", name: "Tất cả", icon: "🏠" },
    { id: "Áo thun", name: "Áo thun", icon: "👕" },
    { id: "Quần jean", name: "Quần", icon: "👖" },
    { id: "Giày dép", name: "Giày", icon: "👟" },
    { id: "Áo hoodie", name: "Hoodie", icon: "🧥" },
  ];

  if (authLoading || isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#8B7FDB" />
      </View>
    );
  }

  if (!user) {
    return null;
  }

  // Seller view - redirect to seller dashboard
  if (user.role === UserRole.SELLER) {
    return null; // Seller cannot view buyer home
  }

  const renderProductCard = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() =>
        router.push({
          pathname: "/(buyer)/product-detail",
          params: { id: item.id },
        })
      }
    >
      <View style={styles.cardImageContainer}>
        <Image
          source={{
            uri: item.images?.[0] || "https://picsum.photos/150/150",
          }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <View style={styles.sellerBadge}>
          <Text style={styles.sellerBadgeText}>
            {item.sellerName?.charAt(0).toUpperCase() || "S"}
          </Text>
        </View>
      </View>
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.min((item.soldCount || 0) / 100, 1) * 100}%` },
          ]}
        />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.productName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.productPrice}>
          {item.price?.toLocaleString("vi-VN")} ₫
        </Text>
        <View style={styles.cardStats}>
          <Text style={styles.statText}>⭐ {item.rating || 5}</Text>
          <Text style={styles.statText}>Bán: {item.soldCount || 0}</Text>
        </View>
        <View style={styles.cardButtons}>
          <TouchableOpacity
            style={styles.detailButton}
            onPress={() =>
              router.push({
                pathname: "/(buyer)/product-detail",
                params: { id: item.id },
              })
            }
          >
            <Text style={styles.detailButtonText}>Chi tiết</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.cartButton,
              isInCart(item.id) && styles.cartButtonAdded,
            ]}
            onPress={async () => {
              await addItem(item, 1);
              Alert.alert("Thành công", "Đã thêm vào giỏ hàng");
            }}
          >
            <Text
              style={[
                styles.cartButtonText,
                isInCart(item.id) && styles.cartButtonTextAdded,
              ]}
            >
              {isInCart(item.id) ? "✓ Giỏ" : "🛒"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Sidebar */}
      <View style={styles.sidebar}>
        <View style={styles.sidebarHeader}>
          <Text style={styles.logoText}>Storage</Text>
        </View>

        <TouchableOpacity style={[styles.menuItem, styles.menuItemActive]}>
          <Text style={styles.menuIcon}>🏠</Text>
          <Text style={[styles.menuText, styles.menuTextActive]}>Storage</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuIcon}>📊</Text>
          <Text style={styles.menuText}>Stockings</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuIcon}>👥</Text>
          <Text style={styles.menuText}>Customers</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/(buyer)/cart")}
        >
          <Text style={styles.menuIcon}>🛒</Text>
          <Text style={styles.menuText}>Cart</Text>
          {itemCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{itemCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuItem}>
          <Text style={styles.menuIcon}>🔍</Text>
          <Text style={styles.menuText}>Filters</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <View style={styles.searchContainer}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search"
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.topBarRight}>
            <TouchableOpacity style={styles.iconButton}>
              <Text style={styles.iconButtonText}>👤</Text>
            </TouchableOpacity>
            <View style={styles.userInfo}>
              <TouchableOpacity onPress={handleLogout}>
                <Text style={styles.onlineStatus}>Online</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContainer}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryChip,
                selectedCategory === cat.id && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={styles.categoryIcon}>{cat.icon}</Text>
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat.id && styles.categoryTextActive,
                ]}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Product Grid */}
        <FlatList
          data={filteredProducts}
          keyExtractor={(item, index) => item.id || `product-${index}`}
          renderItem={renderProductCard}
          numColumns={4}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.gridRow}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Không tìm thấy sản phẩm</Text>
            </View>
          }
        />
      </View>

      {/* AI Chatbot Panel */}
      <View style={styles.aiPanel}>
        <View style={styles.aiHeader}>
          <Text style={styles.aiTitle}>🤖 AI Assistant</Text>
        </View>

        {/* Tab buttons */}
        <View style={styles.aiTabs}>
          <TouchableOpacity
            style={[styles.aiTab, activeTab === "chat" && styles.aiTabActive]}
            onPress={() => setActiveTab("chat")}
          >
            <Text
              style={[
                styles.aiTabText,
                activeTab === "chat" && styles.aiTabTextActive,
              ]}
            >
              💬 Chat
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.aiTab,
              activeTab === "analysis" && styles.aiTabActive,
            ]}
            onPress={() => setActiveTab("analysis")}
          >
            <Text
              style={[
                styles.aiTabText,
                activeTab === "analysis" && styles.aiTabTextActive,
              ]}
            >
              🔍 Phân tích
            </Text>
          </TouchableOpacity>
        </View>

        {/* Chat messages area */}
        <View style={styles.aiChatContainer}>
          {activeTab === "chat" ? (
            <>
              <FlatList
                data={chatMessages}
                keyExtractor={(_, idx) => idx.toString()}
                scrollEnabled={true}
                contentContainerStyle={styles.aiMessagesList}
                renderItem={({ item }) => (
                  <View
                    style={[
                      styles.aiMessage,
                      item.type === "user"
                        ? styles.aiMessageUser
                        : styles.aiMessageAi,
                    ]}
                  >
                    <View
                      style={[
                        styles.aiMessageBubble,
                        item.type === "user"
                          ? styles.aiMessageBubbleUser
                          : styles.aiMessageBubbleAi,
                      ]}
                    >
                      <Text
                        style={[
                          styles.aiMessageText,
                          item.type === "user"
                            ? styles.aiMessageTextUser
                            : styles.aiMessageTextAi,
                        ]}
                      >
                        {item.text}
                      </Text>
                    </View>
                  </View>
                )}
              />

              {/* Chat input */}
              <View style={styles.aiInputContainer}>
                <TextInput
                  style={styles.aiChatInput}
                  placeholder="Hỏi gì đó..."
                  value={chatInput}
                  onChangeText={setChatInput}
                  placeholderTextColor="#999"
                  editable={!aiLoading}
                />
                <TouchableOpacity
                  style={[
                    styles.aiSendButton,
                    aiLoading && styles.aiSendButtonDisabled,
                  ]}
                  onPress={handleSendChatMessage}
                  disabled={aiLoading}
                >
                  {aiLoading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.aiSendButtonText}>📤</Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <FlatList
                data={analysisMessages}
                keyExtractor={(_, idx) => idx.toString()}
                scrollEnabled={true}
                contentContainerStyle={styles.aiMessagesList}
                renderItem={({ item }) => (
                  <View
                    style={[
                      styles.aiMessage,
                      item.type === "user"
                        ? styles.aiMessageUser
                        : styles.aiMessageAi,
                    ]}
                  >
                    <View
                      style={[
                        styles.aiMessageBubble,
                        item.type === "user"
                          ? styles.aiMessageBubbleUser
                          : styles.aiMessageBubbleAi,
                      ]}
                    >
                      <Text
                        style={[
                          styles.aiMessageText,
                          item.type === "user"
                            ? styles.aiMessageTextUser
                            : styles.aiMessageTextAi,
                        ]}
                      >
                        {item.text}
                      </Text>
                    </View>
                  </View>
                )}
              />

              {/* Analysis input */}
              <View style={styles.aiInputContainer}>
                <TextInput
                  style={styles.aiChatInput}
                  placeholder="Tên sản phẩm..."
                  value={analysisInput}
                  onChangeText={setAnalysisInput}
                  placeholderTextColor="#999"
                  editable={!aiLoading}
                />
                <TouchableOpacity
                  style={[
                    styles.aiSendButton,
                    aiLoading && styles.aiSendButtonDisabled,
                  ]}
                  onPress={handleSendAnalysisMessage}
                  disabled={aiLoading}
                >
                  {aiLoading ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.aiSendButtonText}>📤</Text>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F5F5F7",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  // Sidebar styles
  sidebar: {
    width: 220,
    backgroundColor: "#FFFFFF",
    paddingTop: 60,
    paddingHorizontal: 20,
    borderRightWidth: 1,
    borderRightColor: "#E8E8E8",
  },
  sidebarHeader: {
    marginBottom: 40,
  },
  logoText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1D1D1F",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    position: "relative",
  },
  menuItemActive: {
    backgroundColor: "#F0F0F5",
  },
  menuIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  menuText: {
    fontSize: 15,
    color: "#86868B",
    fontWeight: "500",
  },
  menuTextActive: {
    color: "#1D1D1F",
    fontWeight: "600",
  },
  cartBadge: {
    position: "absolute",
    right: 12,
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  cartBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
  // Main content styles
  mainContent: {
    flex: 1,
    paddingTop: 60,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#1D1D1F",
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconButtonText: {
    fontSize: 20,
  },
  userInfo: {
    backgroundColor: "#8B7FDB",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  onlineStatus: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  // Category filter
  categoryScroll: {
    marginBottom: 20,
  },
  categoryContainer: {
    paddingHorizontal: 24,
    gap: 12,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryChipActive: {
    backgroundColor: "#8B7FDB",
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    color: "#86868B",
    fontWeight: "500",
  },
  categoryTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  // Product grid
  gridContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  gridRow: {
    gap: 16,
    marginBottom: 16,
  },
  productCard: {
    flex: 1,
    maxWidth: "23%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardImageContainer: {
    position: "relative",
    aspectRatio: 1,
    backgroundColor: "#F0F0F5",
  },
  cardImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  cardContent: {
    padding: 12,
    gap: 6,
  },
  productName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1D1D1F",
    lineHeight: 16,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8B7FDB",
    marginVertical: 4,
  },
  cardStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  statText: {
    fontSize: 11,
    color: "#86868B",
  },
  cardButtons: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  detailButton: {
    flex: 1,
    backgroundColor: "#8B7FDB",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  detailButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  cartButton: {
    flex: 1,
    backgroundColor: "#F0F0F5",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  cartButtonAdded: {
    backgroundColor: "#8B7FDB",
    borderColor: "#8B7FDB",
  },
  cartButtonText: {
    color: "#1D1D1F",
    fontSize: 14,
    fontWeight: "600",
  },
  cartButtonTextAdded: {
    color: "#FFFFFF",
  },
  sellerBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#8B7FDB",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  sellerBadgeText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  progressBar: {
    height: 4,
    backgroundColor: "#E8E8EA",
    marginTop: 8,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#8B7FDB",
    borderRadius: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: "#86868B",
  },
  // AI Chatbot Panel styles
  aiPanel: {
    width: 360,
    backgroundColor: "#FFFFFF",
    borderLeftWidth: 1,
    borderLeftColor: "#E8E8E8",
    flexDirection: "column",
  },
  aiHeader: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E8E8E8",
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1D1D1F",
  },
  aiTabs: {
    flexDirection: "row",
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 8,
  },
  aiTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#F5F5F7",
    alignItems: "center",
  },
  aiTabActive: {
    backgroundColor: "#8B7FDB",
  },
  aiTabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#86868B",
  },
  aiTabTextActive: {
    color: "#FFFFFF",
  },
  aiChatContainer: {
    flex: 1,
    flexDirection: "column",
  },
  aiMessagesList: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  aiMessage: {
    marginVertical: 6,
    flexDirection: "row",
  },
  aiMessageUser: {
    justifyContent: "flex-end",
  },
  aiMessageAi: {
    justifyContent: "flex-start",
  },
  aiMessageBubble: {
    maxWidth: "80%",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  aiMessageBubbleUser: {
    backgroundColor: "#8B7FDB",
  },
  aiMessageBubbleAi: {
    backgroundColor: "#F0F0F5",
  },
  aiMessageText: {
    fontSize: 12,
    lineHeight: 16,
  },
  aiMessageTextUser: {
    color: "#FFFFFF",
    fontWeight: "500",
  },
  aiMessageTextAi: {
    color: "#1D1D1F",
  },
  aiInputContainer: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#E8E8E8",
    gap: 8,
  },
  aiChatInput: {
    flex: 1,
    backgroundColor: "#F5F5F7",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 12,
    color: "#1D1D1F",
  },
  aiSendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#8B7FDB",
    justifyContent: "center",
    alignItems: "center",
  },
  aiSendButtonDisabled: {
    backgroundColor: "#C0C0C0",
    opacity: 0.6,
  },
  aiSendButtonText: {
    fontSize: 16,
  },
  // Old AI styles (kept for reference, can be deleted)
  aiCard: {
    backgroundColor: "#F9F9FB",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  aiCardTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8B7FDB",
    marginBottom: 4,
  },
  aiCardSubtitle: {
    fontSize: 11,
    color: "#86868B",
    marginBottom: 10,
  },
  aiInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E8E8E8",
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    marginBottom: 10,
    color: "#1D1D1F",
  },
  aiButton: {
    backgroundColor: "#8B7FDB",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  aiButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
  aiResultsList: {
    marginTop: 10,
  },
  aiResultItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    padding: 8,
    marginVertical: 4,
    borderLeftWidth: 3,
    borderLeftColor: "#8B7FDB",
  },
  aiResultText: {
    fontSize: 11,
    color: "#1D1D1F",
    fontWeight: "500",
  },
  aiResultPrice: {
    fontSize: 10,
    color: "#FF6B6B",
    marginTop: 2,
  },
  aiAnalysisResult: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  aiAnalysisText: {
    fontSize: 10,
    color: "#1D1D1F",
    lineHeight: 14,
  },
  aiRecommendItem: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 8,
    marginVertical: 6,
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E8E8E8",
  },
  aiRecommendInfo: {
    flex: 1,
    marginRight: 8,
  },
  aiRecommendName: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1D1D1F",
  },
  aiRecommendRating: {
    fontSize: 9,
    color: "#86868B",
    marginTop: 2,
  },
  aiRecommendPrice: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FF6B6B",
  },
});
