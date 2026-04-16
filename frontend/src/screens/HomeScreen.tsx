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
  Modal,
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

  const [showVariantModal, setShowVariantModal] = useState(false);
  const [selectedProductForVariant, setSelectedProductForVariant] =
    useState<Product | null>(null);
  const [variantSelection, setVariantSelection] = useState({
    size: '',
    color: '',
  });
  const [isBuyNow, setIsBuyNow] = useState(false);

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
    console.log('handleAddToCart called', product.name);
    console.log('Available sizes:', product.availableSizes);
    console.log('Available colors:', product.availableColors);

    // Nếu sản phẩm có size/màu, hiển thị modal chọn
    if (product.availableSizes?.length || product.availableColors?.length) {
      console.log('Showing variant modal');
      setSelectedProductForVariant(product);
      setVariantSelection({
        size: product.availableSizes?.[0] || '',
        color: product.availableColors?.[0] || '',
      });
      setIsBuyNow(false);
      setShowVariantModal(true);
    } else {
      console.log('Adding to cart directly');
      // Không có size/màu, thêm thẳng vào giỏ
      addToCart(product, 1);
      Alert.alert('Thành công! 🎉', `Đã thêm "${product.name}" vào giỏ hàng`, [
        { text: 'OK' },
      ]);
    }
  };

  const handleBuyNow = (product: Product) => {
    console.log('handleBuyNow called', product.name);
    console.log('Available sizes:', product.availableSizes);
    console.log('Available colors:', product.availableColors);

    // Nếu sản phẩm có size/màu, hiển thị modal chọn
    if (product.availableSizes?.length || product.availableColors?.length) {
      console.log('Showing variant modal for buy now');
      setSelectedProductForVariant(product);
      setVariantSelection({
        size: product.availableSizes?.[0] || '',
        color: product.availableColors?.[0] || '',
      });
      setIsBuyNow(true);
      setShowVariantModal(true);
    } else {
      console.log('Buy now - adding to cart and navigating');
      // Không có size/màu, thêm vào giỏ và chuyển sang checkout
      addToCart(product, 1);
      navigation.navigate('Cart');
    }
  };

  const handleConfirmVariant = () => {
    console.log('handleConfirmVariant called');
    console.log('Selected product:', selectedProductForVariant?.name);
    console.log('Variant selection:', variantSelection);
    console.log('isBuyNow:', isBuyNow);

    if (selectedProductForVariant) {
      addToCart(selectedProductForVariant, 1, {
        size: variantSelection.size,
        color: variantSelection.color,
      });

      setShowVariantModal(false);
      setSelectedProductForVariant(null);

      if (isBuyNow) {
        console.log('Navigating to Cart');
        // Nếu là mua ngay, chuyển sang giỏ hàng
        navigation.navigate('Cart');
      } else {
        console.log('Showing success alert');
        // Nếu là thêm vào giỏ, hiển thị thông báo
        Alert.alert(
          'Thành công! 🎉',
          `Đã thêm "${selectedProductForVariant.name}" vào giỏ hàng`,
          [{ text: 'OK' }],
        );
      }
    }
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
          style={styles.addToCartButton}
          onPress={() => handleAddToCart(item)}
        >
          <Text style={styles.addToCartButtonText}>🛒 Thêm</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buyNowButton}
          onPress={() => handleBuyNow(item)}
        >
          <Text style={styles.buyNowButtonText}>Mua ngay</Text>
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
          {BANNERS.map((banner, index) => (
            <View
              key={`dot-${banner.id}`}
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

      {products.length === 0 && !loading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Không có sản phẩm</Text>
        </View>
      ) : (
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
      )}

      {/* Modal chọn Size/Màu */}
      <Modal
        visible={showVariantModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowVariantModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn size & màu sắc</Text>
              <TouchableOpacity onPress={() => setShowVariantModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {selectedProductForVariant?.availableSizes &&
                selectedProductForVariant.availableSizes.length > 0 && (
                  <View style={styles.variantGroup}>
                    <Text style={styles.variantLabel}>Kích cỡ</Text>
                    <View style={styles.variantOptions}>
                      {selectedProductForVariant.availableSizes.map(size => (
                        <TouchableOpacity
                          key={size}
                          style={[
                            styles.variantOption,
                            variantSelection.size === size &&
                              styles.variantOptionActive,
                          ]}
                          onPress={() =>
                            setVariantSelection(prev => ({
                              ...prev,
                              size,
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.variantOptionText,
                              variantSelection.size === size &&
                                styles.variantOptionTextActive,
                            ]}
                          >
                            {size}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}

              {selectedProductForVariant?.availableColors &&
                selectedProductForVariant.availableColors.length > 0 && (
                  <View style={styles.variantGroup}>
                    <Text style={styles.variantLabel}>Màu sắc</Text>
                    <View style={styles.variantOptions}>
                      {selectedProductForVariant.availableColors.map(color => (
                        <TouchableOpacity
                          key={color}
                          style={[
                            styles.variantOption,
                            variantSelection.color === color &&
                              styles.variantOptionActive,
                          ]}
                          onPress={() =>
                            setVariantSelection(prev => ({
                              ...prev,
                              color,
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.variantOptionText,
                              variantSelection.color === color &&
                                styles.variantOptionTextActive,
                            ]}
                          >
                            {color}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowVariantModal(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirmVariant}
              >
                <Text style={styles.confirmButtonText}>Thêm vào giỏ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    width: '48%',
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
  addToCartButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  addToCartButtonText: {
    fontSize: 12,
    color: '#0066cc',
    fontWeight: '600',
  },
  buyNowButton: {
    flex: 1,
    backgroundColor: '#0066cc',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  buyNowButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  closeButton: {
    fontSize: 24,
    color: '#999',
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  variantGroup: {
    marginBottom: 24,
  },
  variantLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  variantOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  variantOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#f9f9f9',
  },
  variantOptionActive: {
    borderColor: '#0066cc',
    backgroundColor: '#e6f0ff',
  },
  variantOptionText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
  },
  variantOptionTextActive: {
    color: '#0066cc',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#0066cc',
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '500',
  },
});
