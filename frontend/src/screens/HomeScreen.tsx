import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
  SafeAreaView,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { Product } from '../types';
import { productService } from '../services/api';
import { useCart } from '../context/CartContext';

const { width } = Dimensions.get('window');

const BANNERS = [
  {
    id: '1',
    image:
      'https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=800&h=300&fit=crop',
    title: 'Ưu đãi mùa hè',
  },
  {
    id: '2',
    image:
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=300&fit=crop',
    title: 'Thời trang mới',
  },
  {
    id: '3',
    image:
      'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&h=300&fit=crop',
    title: 'Giảm giá đặc biệt',
  },
];

const QUICK_LINKS = [
  { id: '1', icon: '⚡', title: 'Deal Sốc', color: '#ff5722' },
  { id: '2', icon: '🎁', title: 'Voucher', color: '#ff9800' },
  { id: '3', icon: '🔥', title: 'Flash Sale', color: '#f44336' },
  { id: '4', icon: '🏆', title: 'Top Deal', color: '#ff6b6b' },
  { id: '5', icon: '💎', title: 'Hàng Hiệu', color: '#9c27b0' },
  { id: '6', icon: '🎯', title: 'Mã Giảm Giá', color: '#2196f3' },
];

const CATEGORIES = [
  { id: 'all', name: 'Tất cả', icon: '🏪' },
  { id: 'Áo thun', name: 'Áo thun', icon: '👕' },
  { id: 'Áo sơ mi', name: 'Áo sơ mi', icon: '👔' },
  { id: 'Áo hoodie', name: 'Hoodie', icon: '🧥' },
  { id: 'Quần jean', name: 'Quần jean', icon: '👖' },
  { id: 'Quần short', name: 'Short', icon: '🩳' },
  { id: 'Giày dép', name: 'Giày dép', icon: '👟' },
  { id: 'Mũ nón', name: 'Mũ nón', icon: '🧢' },
];

export default function HomeScreen({ navigation }: any) {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentBanner, setCurrentBanner] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % BANNERS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const loadProducts = async (category?: string) => {
    setLoading(true);
    const data = await productService.getProducts(undefined, category);
    setProducts(data);
    setLoading(false);
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setSearch('');
    if (categoryId === 'all') {
      loadProducts();
    } else {
      loadProducts(categoryId);
    }
  };

  const handleSearch = async (text: string) => {
    setSearch(text);
    if (text.length > 0) {
      setLoading(true);
      const data = await productService.searchProducts(text);
      setProducts(data);
      setLoading(false);
    } else {
      handleCategorySelect(selectedCategory);
    }
  };

  const handleAddToCart = (product: Product) => {
    console.log('Adding to cart:', {
      name: product.name,
      id: product.id,
      _id: product._id,
    });
    addToCart(product, 1);
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <View style={styles.productCard}>
      <TouchableOpacity
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
      >
        <Image
          source={{ uri: item.image }}
          style={styles.productImage}
          resizeMode="cover"
        />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name}
          </Text>
          <Text style={styles.price}>{item.price.toLocaleString()}₫</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.rating}>⭐ {item.rating}</Text>
            <Text style={styles.reviews}>({item.reviews} reviews)</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => handleAddToCart(item)}
        >
          <Text style={styles.cartButtonText}>🛒 Giỏ hàng</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.detailButton}
          onPress={() =>
            navigation.navigate('ProductDetail', { product: item })
          }
        >
          <Text style={styles.detailButtonText}>Chi tiết</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>ShopAI</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm sản phẩm..."
          value={search}
          onChangeText={handleSearch}
          placeholderTextColor="#999"
        />
      </View>

      {/* Banner Carousel */}
      <View style={styles.bannerContainer}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={e => {
            const page = Math.round(e.nativeEvent.contentOffset.x / width);
            setCurrentBanner(page);
          }}
          scrollEventThrottle={16}
        >
          {BANNERS.map(banner => (
            <Image
              key={banner.id}
              source={{ uri: banner.image }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
          ))}
        </ScrollView>
        <View style={styles.bannerIndicator}>
          {BANNERS.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, currentBanner === index && styles.activeDot]}
            />
          ))}
        </View>
      </View>

      {/* Quick Links */}
      <View style={styles.quickLinksContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickLinksContent}
        >
          {QUICK_LINKS.map(link => (
            <TouchableOpacity key={link.id} style={styles.quickLinkItem}>
              <View
                style={[
                  styles.quickLinkIcon,
                  { backgroundColor: `${link.color}15` },
                ]}
              >
                <Text style={styles.quickLinkEmoji}>{link.icon}</Text>
              </View>
              <Text style={styles.quickLinkText}>{link.title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Category Filter */}
      <View style={styles.categoryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryButton,
                selectedCategory === cat.id && styles.categoryButtonActive,
              ]}
              onPress={() => handleCategorySelect(cat.id)}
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
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item, index) =>
          item.id || item._id || `product-${index}`
        }
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContainer}
        refreshing={loading}
        onRefresh={() => handleCategorySelect(selectedCategory)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  searchContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#333',
  },
  bannerContainer: {
    height: 160,
    backgroundColor: '#fff',
    marginBottom: 2,
  },
  bannerImage: {
    width: width,
    height: 160,
    backgroundColor: '#eee',
  },
  bannerIndicator: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
    marginHorizontal: 3,
    opacity: 0.5,
  },
  activeDot: {
    width: 20,
    opacity: 1,
  },
  quickLinksContainer: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  quickLinksContent: {
    paddingHorizontal: 10,
  },
  quickLinkItem: {
    alignItems: 'center',
    marginHorizontal: 8,
    width: 70,
  },
  quickLinkIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  quickLinkEmoji: {
    fontSize: 24,
  },
  quickLinkText: {
    fontSize: 11,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
  },
  categoryContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryButton: {
    alignItems: 'center',
    marginHorizontal: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    minWidth: 70,
  },
  categoryButtonActive: {
    backgroundColor: '#0066cc',
  },
  categoryIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  listContainer: {
    paddingVertical: 10,
  },
  productCard: {
    flex: 1,
    margin: 5,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  productImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#eee',
  },
  productInfo: {
    padding: 10,
  },
  productName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  price: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 5,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 12,
    color: '#f39c12',
    marginRight: 5,
  },
  reviews: {
    fontSize: 11,
    color: '#999',
  },
  actionButtons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 8,
  },
  cartButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  cartButtonText: {
    fontSize: 12,
    color: '#0066cc',
    fontWeight: '600',
  },
  detailButton: {
    flex: 1,
    backgroundColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  detailButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
});
