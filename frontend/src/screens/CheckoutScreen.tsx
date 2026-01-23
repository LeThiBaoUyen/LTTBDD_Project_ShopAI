import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/api';

export default function CheckoutScreen({ navigation }: any) {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');

  // Form state
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const validateForm = () => {
    if (!fullName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên đầy đủ');
      return false;
    }
    if (!phone.trim() || phone.length < 10) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại hợp lệ');
      return false;
    }
    if (!address.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ giao hàng');
      return false;
    }
    if (cartItems.length === 0) {
      Alert.alert('Lỗi', 'Giỏ hàng trống');
      return false;
    }
    return true;
  };

  const handleCheckout = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const orderData = {
        items: cartItems.map(item => ({
          productId: item._id || item.id,
          productName: item.name,
          quantity: item.quantity,
          price: item.price,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
        })),
        buyerName: fullName,
        phone,
        deliveryAddress: address,
        notes,
        paymentMethod,
        totalPrice: getCartTotal(),
      };

      const response = await orderService.createOrder(orderData);

      if (response && response._id) {
        Alert.alert(
          'Thành công! 🎉',
          `Đơn hàng #${response._id?.slice(-8)} đã được tạo\n\nPhương thức: ${
            paymentMethod === 'cash'
              ? 'Thanh toán khi nhận hàng'
              : 'Thẻ tín dụng'
          }`,
          [
            {
              text: 'Xem đơn hàng',
              onPress: () => {
                clearCart();
                navigation.navigate('Orders', {
                  screen: 'OrdersList',
                  params: { orderId: response._id },
                });
              },
            },
            {
              text: 'Về trang chủ',
              onPress: () => {
                clearCart();
                navigation.navigate('Home');
              },
            },
          ],
        );
      }
    } catch (error) {
      console.error('Lỗi thanh toán:', error);
      Alert.alert('Lỗi', 'Không thể tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const total = getCartTotal();
  const shipping = total > 200000 ? 0 : 25000;
  const finalTotal = total + shipping;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thanh toán</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Thông tin giao hàng */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Thông tin giao hàng</Text>

          <TextInput
            style={styles.input}
            placeholder="Tên đầy đủ *"
            value={fullName}
            onChangeText={setFullName}
            placeholderTextColor="#999"
          />

          <TextInput
            style={styles.input}
            placeholder="Số điện thoại *"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholderTextColor="#999"
          />

          <TextInput
            style={[styles.input, styles.textAreaInput]}
            placeholder="Địa chỉ giao hàng *"
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={3}
            placeholderTextColor="#999"
          />

          <TextInput
            style={[styles.input, styles.textAreaInput]}
            placeholder="Ghi chú (tuỳ chọn)"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={2}
            placeholderTextColor="#999"
          />
        </View>

        {/* Phương thức thanh toán */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💳 Phương thức thanh toán</Text>

          <TouchableOpacity
            style={[
              styles.paymentOption,
              paymentMethod === 'cash' && styles.paymentOptionActive,
            ]}
            onPress={() => setPaymentMethod('cash')}
          >
            <View
              style={[
                styles.radioButton,
                paymentMethod === 'cash' && styles.radioButtonActive,
              ]}
            />
            <View style={styles.paymentOptionContent}>
              <Text style={styles.paymentOptionTitle}>
                Thanh toán khi nhận hàng
              </Text>
              <Text style={styles.paymentOptionDesc}>
                COD - Không cần thanh toán trước
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.paymentOption,
              paymentMethod === 'card' && styles.paymentOptionActive,
            ]}
            onPress={() => setPaymentMethod('card')}
          >
            <View
              style={[
                styles.radioButton,
                paymentMethod === 'card' && styles.radioButtonActive,
              ]}
            />
            <View style={styles.paymentOptionContent}>
              <Text style={styles.paymentOptionTitle}>
                Thẻ tín dụng / Debit
              </Text>
              <Text style={styles.paymentOptionDesc}>
                Visa, Mastercard, JCB
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Danh sách sản phẩm */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            🛒 Danh sách sản phẩm ({cartItems.length})
          </Text>
          {cartItems.map((item, index) => (
            <View key={index} style={styles.orderItem}>
              <View style={styles.orderItemInfo}>
                <Text style={styles.orderItemName} numberOfLines={2}>
                  {item.name}
                </Text>
                {(item.selectedSize || item.selectedColor) && (
                  <Text style={styles.orderItemVariant}>
                    {item.selectedSize ? `Size: ${item.selectedSize}` : ''}
                    {item.selectedSize && item.selectedColor ? ' | ' : ''}
                    {item.selectedColor ? `Màu: ${item.selectedColor}` : ''}
                  </Text>
                )}
                <Text style={styles.orderItemQty}>
                  x{item.quantity} × {item.price.toLocaleString()}₫
                </Text>
              </View>
              <Text style={styles.orderItemPrice}>
                {(item.price * item.quantity).toLocaleString()}₫
              </Text>
            </View>
          ))}
        </View>

        {/* Tóm tắt giá */}
        <View style={styles.section}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Tổng sản phẩm:</Text>
            <Text style={styles.priceValue}>{total.toLocaleString()}₫</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Phí vận chuyển:</Text>
            <Text style={styles.priceValue}>
              {shipping === 0 ? (
                <Text style={styles.freeShipping}>Miễn phí</Text>
              ) : (
                `${shipping.toLocaleString()}₫`
              )}
            </Text>
          </View>

          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Tổng tiền:</Text>
            <Text style={styles.totalValue}>
              {finalTotal.toLocaleString()}₫
            </Text>
          </View>

          {shipping === 0 && (
            <Text style={styles.freeShippingNote}>
              ✓ Miễn phí vận chuyển cho đơn hàng trên 200k
            </Text>
          )}
        </View>
      </ScrollView>

      {/* Action Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.checkoutButton,
            loading && styles.checkoutButtonDisabled,
          ]}
          onPress={handleCheckout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.checkoutButtonText}>
              Xác nhận thanh toán {finalTotal.toLocaleString()}₫
            </Text>
          )}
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
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 8,
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#fff',
  },
  textAreaInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  paymentOptionActive: {
    borderColor: '#0066cc',
    backgroundColor: '#f0f7ff',
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonActive: {
    borderColor: '#0066cc',
    backgroundColor: '#0066cc',
  },
  paymentOptionContent: {
    flex: 1,
  },
  paymentOptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  paymentOptionDesc: {
    fontSize: 12,
    color: '#999',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  orderItemInfo: {
    flex: 1,
    marginRight: 10,
  },
  orderItemName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  orderItemVariant: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  orderItemQty: {
    fontSize: 12,
    color: '#999',
  },
  orderItemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e74c3c',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  priceLabel: {
    fontSize: 13,
    color: '#666',
  },
  priceValue: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
  },
  totalRow: {
    borderBottomWidth: 0,
    paddingVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#e74c3c',
  },
  freeShipping: {
    color: '#27ae60',
    fontWeight: '600',
  },
  freeShippingNote: {
    fontSize: 12,
    color: '#27ae60',
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  checkoutButton: {
    backgroundColor: '#0066cc',
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutButtonDisabled: {
    opacity: 0.6,
  },
  checkoutButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});
