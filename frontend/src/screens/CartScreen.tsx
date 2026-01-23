import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { useCart } from '../context/CartContext';
import { CartItem } from '../types';
import { useState } from 'react';

export default function CartScreen({ navigation }: any) {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    getCartTotal,
    clearCart,
    updateVariant,
  } = useCart();
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [tempVariant, setTempVariant] = useState({ size: '', color: '' });

  const handleRemoveItem = (cartKey: string) => {
    Alert.alert(
      'Xóa sản phẩm',
      'Bạn có chắc muốn xóa sản phẩm này khỏi giỏ hàng?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => removeFromCart(cartKey),
        },
      ],
    );
  };

  const handleEditVariant = (item: CartItem) => {
    setEditingItem(item);
    setTempVariant({
      size: item.selectedSize || '',
      color: item.selectedColor || '',
    });
  };

  const handleSaveVariant = () => {
    if (editingItem) {
      updateVariant(editingItem.cartKey, tempVariant.size, tempVariant.color);
      Alert.alert('Thành công', 'Đã cập nhật size/màu cho sản phẩm');
      setEditingItem(null);
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Thông báo', 'Giỏ hàng trống!');
      return;
    }
    navigation.navigate('Checkout');
  };

  // Nhóm sản phẩm theo category
  const groupedItems = cartItems.reduce((acc: any, item) => {
    const category = item.category || 'Khác';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {});

  const getCategoryIcon = (category: string) => {
    const categoryIcons: any = {
      'Áo thun': '👕',
      'Áo sơ mi': '👔',
      'Áo hoodie': '🧥',
      'Quần jean': '👖',
      'Quần short': '🩳',
      'Giày dép': '👟',
      'Mũ nón': '🧢',
      Khác: '🛍️',
    };
    return categoryIcons[category] || '📦';
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartItemContainer}>
      <Image source={{ uri: item.image }} style={styles.itemImage} />
      <View style={styles.itemDetails}>
        <Text style={styles.itemName} numberOfLines={2}>
          {item.name}
        </Text>
        {(item.selectedSize || item.selectedColor) && (
          <Text style={styles.variantText}>
            {item.selectedSize ? `Size: ${item.selectedSize}` : ''}
            {item.selectedSize && item.selectedColor ? ' | ' : ''}
            {item.selectedColor ? `Màu: ${item.selectedColor}` : ''}
          </Text>
        )}
        <Text style={styles.itemPrice}>{item.price.toLocaleString()}₫</Text>
        <View style={styles.quantityControl}>
          <TouchableOpacity
            style={styles.quantityBtn}
            onPress={() => updateQuantity(item.cartKey, item.quantity - 1)}
          >
            <Text style={styles.quantityBtnText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.quantityValue}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.quantityBtn}
            onPress={() => updateQuantity(item.cartKey, item.quantity + 1)}
          >
            <Text style={styles.quantityBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.deleteBtn}>
        <TouchableOpacity onPress={() => handleRemoveItem(item.cartKey)}>
          <Text style={styles.deleteIcon}>🗑</Text>
        </TouchableOpacity>
        {(item.selectedSize || item.selectedColor) && (
          <TouchableOpacity onPress={() => handleEditVariant(item)}>
            <Text style={styles.editIcon}>✏️</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderCategoryGroup = (category: string, items: CartItem[]) => (
    <View key={category} style={styles.categorySection}>
      <View style={styles.categoryHeader}>
        <Text style={styles.categoryIcon}>{getCategoryIcon(category)}</Text>
        <Text style={styles.categoryTitle}>{category}</Text>
        <Text style={styles.categoryCount}>{items.length}</Text>
      </View>
      {items.map((item, index) => (
        <View key={item.cartKey || `${category}-${index}`}>
          {renderCartItem({ item })}
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛒 Giỏ hàng</Text>
        <Text style={styles.itemCount}>{cartItems.length} sản phẩm</Text>
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛍️</Text>
          <Text style={styles.emptyText}>Giỏ hàng trống</Text>
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.continueButtonText}>Tiếp tục mua sắm</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView
            style={styles.listContainer}
            showsVerticalScrollIndicator={false}
          >
            {Object.entries(groupedItems).map(([category, items]: any) =>
              renderCategoryGroup(category, items),
            )}
          </ScrollView>

          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tạm tính:</Text>
              <Text style={styles.summaryValue}>
                {getCartTotal().toLocaleString()}₫
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Phí vận chuyển:</Text>
              <Text style={styles.summaryValue}>Miễn phí</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Tổng cộng:</Text>
              <Text style={styles.totalValue}>
                {getCartTotal().toLocaleString()}₫
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.checkoutButton}
            onPress={handleCheckout}
          >
            <Text style={styles.checkoutButtonText}>Thanh toán</Text>
          </TouchableOpacity>
        </>
      )}

      {/* Modal chỉnh sửa size/màu */}
      <Modal
        visible={!!editingItem}
        animationType="slide"
        transparent
        onRequestClose={() => setEditingItem(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chỉnh sửa size & màu sắc</Text>
              <TouchableOpacity onPress={() => setEditingItem(null)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {editingItem?.availableSizes &&
                editingItem.availableSizes.length > 0 && (
                  <View style={styles.variantGroup}>
                    <Text style={styles.variantLabel}>Kích cỡ</Text>
                    <View style={styles.variantOptions}>
                      {editingItem.availableSizes.map(size => (
                        <TouchableOpacity
                          key={size}
                          style={[
                            styles.variantOption,
                            tempVariant.size === size &&
                              styles.variantOptionActive,
                          ]}
                          onPress={() =>
                            setTempVariant(prev => ({
                              ...prev,
                              size,
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.variantOptionText,
                              tempVariant.size === size &&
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

              {editingItem?.availableColors &&
                editingItem.availableColors.length > 0 && (
                  <View style={styles.variantGroup}>
                    <Text style={styles.variantLabel}>Màu sắc</Text>
                    <View style={styles.variantOptions}>
                      {editingItem.availableColors.map(color => (
                        <TouchableOpacity
                          key={color}
                          style={[
                            styles.variantOption,
                            tempVariant.color === color &&
                              styles.variantOptionActive,
                          ]}
                          onPress={() =>
                            setTempVariant(prev => ({
                              ...prev,
                              color,
                            }))
                          }
                        >
                          <Text
                            style={[
                              styles.variantOptionText,
                              tempVariant.color === color &&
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
                onPress={() => setEditingItem(null)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleSaveVariant}
              >
                <Text style={styles.confirmButtonText}>Lưu thay đổi</Text>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  itemCount: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 20,
  },
  continueButton: {
    backgroundColor: '#0066cc',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 6,
  },
  continueButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  listContainer: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  categorySection: {
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 1,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  categoryTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    flex: 1,
  },
  categoryCount: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0066cc',
    backgroundColor: '#e6f0ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  cartItemContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    padding: 10,
    alignItems: 'center',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 6,
    backgroundColor: '#eee',
    marginRight: 10,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 8,
  },
  variantText: {
    fontSize: 12,
    color: '#555',
    marginBottom: 6,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityBtn: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityBtnText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  quantityValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginHorizontal: 10,
    minWidth: 20,
    textAlign: 'center',
  },
  deleteBtn: {
    padding: 8,
    flexDirection: 'row',
    gap: 8,
  },
  deleteIcon: {
    fontSize: 16,
  },
  editIcon: {
    fontSize: 14,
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
  summaryContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#666',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
  },
  totalRow: {
    paddingTopMargin: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 8,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e74c3c',
  },
  checkoutButton: {
    marginHorizontal: 15,
    marginVertical: 12,
    backgroundColor: '#0066cc',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  freeShipping: {
    color: '#27ae60',
  },
  freeShippingNote: {
    fontSize: 12,
    color: '#27ae60',
    marginTop: 8,
    fontStyle: 'italic',
  },
});
