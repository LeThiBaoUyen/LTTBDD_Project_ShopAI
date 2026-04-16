import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { orderService } from '../services/api';
import { productService } from '../services/api';
import { AuthContext } from '../context/AuthContext';

interface OrderItem {
  productId?: string;
  productName: string;
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  updatedAt?: string;
  createdAt: string;
  paymentMethod: string;
  paid: boolean;
  buyerName: string;
  phone: string;
  deliveryAddress: string;
  items: OrderItem[];
  notes?: string;
  totalPrice: number;
}
import AddressSelector from '../components/AddressSelector';

const statusLabels = {
  pending: '⏳ Chờ xác nhận',
  processing: '📦 Đang chuẩn bị',
  shipped: '🚚 Đang giao',
  delivered: '✅ Đã nhận',
  cancelled: '❌ Đã hủy',
};

const statusColors = {
  pending: '#ff9800',
  processing: '#2196f3',
  shipped: '#00bcd4',
  delivered: '#4caf50',
  cancelled: '#f44336',
};

const isValidObjectId = (value?: string) => /^[a-f\d]{24}$/i.test(value || '');

export default function OrderDetailScreen({ route, navigation }: any) {
  const initialOrder = route?.params?.order as
    | { status: keyof typeof statusLabels; [key: string]: any }
    | undefined;
  const { token } = useContext(AuthContext);
  const isFocused = useIsFocused();
  const [order, setOrder] = useState<any>(initialOrder ?? null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<{
    recipientName?: string;
    phone?: string;
    street?: string;
    ward?: string;
    district?: string;
    city?: string;
  } | null>(null);
  const [showAddAddress, setShowAddAddress] = useState(false);

  useEffect(() => {
    if (!token || !initialOrder?._id || !isFocused) return;

    const loadLatestOrder = async () => {
      const latest = await orderService.getOrderDetail(initialOrder._id, token);
      if (latest?._id) {
        setOrder(latest);
      }
    };

    loadLatestOrder();
  }, [token, initialOrder?._id, isFocused]);

  useEffect(() => {
    if (initialOrder?._id) {
      setOrder(initialOrder);
    }
  }, [initialOrder]);

  const handleCancel = () => {
    Alert.alert('Hủy đơn hàng', 'Bạn có chắc muốn hủy đơn hàng này?', [
      { text: 'Không', style: 'cancel' },
      {
        text: 'Hủy đơn',
        style: 'destructive',
        onPress: async () => {
          setCancelLoading(true);
          try {
            // Simulate API call
            await new Promise<void>(resolve => setTimeout(resolve, 1000));
            Alert.alert('Thành công', 'Đơn hàng đã được hủy');
            navigation.goBack();
          } finally {
            setCancelLoading(false);
          }
        },
      },
    ]);
  };

  const canCancel = ['pending', 'processing'].includes(order?.status);
  const statusLabel =
    statusLabels[order?.status as keyof typeof statusLabels] || 'Không xác định';
  const statusColor =
    statusColors[order?.status as keyof typeof statusColors] || '#666';

  const handleSelectAddress = address => {
    setSelectedAddress(
      address as {
        recipientName?: string;
        phone?: string;
        street?: string;
        ward?: string;
        district?: string;
        city?: string;
      },
    );
    setShowAddAddress(false);
  };

  const handleAddNew = () => {
    setShowAddAddress(true);
  };

  const navigateToProductForReview = async (item?: OrderItem) => {
    try {
      if (!item) {
        Alert.alert('Thông báo', 'Không tìm thấy sản phẩm để đánh giá');
        return;
      }

      const productId = item.productId?.toString?.();
      let product = null;

      if (isValidObjectId(productId)) {
        product = await productService.getProduct(productId);
      }

      if (!product && item.productName) {
        const candidates = await productService.searchProducts(item.productName);
        if (Array.isArray(candidates) && candidates.length > 0) {
          product =
            candidates.find(
              p => p?.name?.toLowerCase?.() === item.productName.toLowerCase(),
            ) || candidates[0];
        }
      }

      if (!product) {
        Alert.alert('Thông báo', 'Không tìm thấy thông tin sản phẩm để đánh giá');
        return;
      }

      navigation.navigate('CreateReview', { product, orderId: order?._id });
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể mở trang đánh giá sản phẩm');
    }
  };

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>← Quay lại</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Chi tiết đơn hàng</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyStateText}>Không tìm thấy thông tin đơn hàng</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết đơn hàng</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Order Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trạng thái đơn hàng</Text>
          <View style={[styles.statusBox, { borderLeftColor: statusColor }]}>
            <Text style={[styles.statusLabel, { color: statusColor }]}>
              {statusLabel}
            </Text>
            <Text style={styles.statusDescription}>
              Cập nhật lần cuối:{' '}
              {new Date(order.updatedAt || order.createdAt).toLocaleDateString(
                'vi-VN',
              )}
            </Text>
          </View>
        </View>

        {/* Order Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thông tin đơn hàng</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Mã đơn hàng:</Text>
            <Text style={styles.infoValue}>#{order._id?.slice(-8)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Ngày đặt:</Text>
            <Text style={styles.infoValue}>
              {new Date(order.createdAt).toLocaleDateString('vi-VN')}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phương thức thanh toán:</Text>
            <Text style={styles.infoValue}>
              {order.paymentMethod === 'cash'
                ? 'Thanh toán khi nhận hàng'
                : 'Thẻ tín dụng'}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Trạng thái thanh toán:</Text>
            <Text
              style={[
                styles.infoValue,
                { color: order.paid ? '#27ae60' : '#f39c12' },
              ]}
            >
              {order.paid ? '✓ Đã thanh toán' : '⏳ Chưa thanh toán'}
            </Text>
          </View>
        </View>

        {/* Shipping Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Địa chỉ giao hàng</Text>
          <View style={styles.addressBox}>
            <Text style={styles.customerName}>{order.buyerName}</Text>
            <Text style={styles.phone}>{order.phone}</Text>
            <Text style={styles.address}>{order.deliveryAddress}</Text>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            🛒 Sản phẩm ({order.items?.length || 0})
          </Text>
          {order.items?.map((item: any, index: number) => (
            <View
              key={`${item.productName || 'item'}-${item.quantity || 0}-${index}`}
              style={styles.itemRow}
            >
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {item.productName}
                </Text>
                <Text style={styles.itemQty}>Số lượng: x{item.quantity}</Text>
                <Text style={styles.itemPrice}>
                  {item.price?.toLocaleString()}₫/cái
                </Text>
                {order.status === 'delivered' && (
                  <TouchableOpacity
                    style={styles.itemReviewButton}
                    onPress={() => navigateToProductForReview(item)}
                  >
                    <Text style={styles.itemReviewButtonText}>⭐ Đánh giá sản phẩm này</Text>
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.itemTotal}>
                {(item.price * item.quantity).toLocaleString()}₫
              </Text>
            </View>
          ))}
        </View>

        {/* Notes */}
        {order.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📝 Ghi chú</Text>
            <Text style={styles.notesText}>{order.notes}</Text>
          </View>
        )}

        {/* Price Summary */}
        <View style={styles.section}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Tổng sản phẩm:</Text>
            <Text style={styles.priceValue}>
              {order.totalPrice?.toLocaleString()}₫
            </Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Phí vận chuyển:</Text>
            <Text style={styles.priceValue}>Miễn phí</Text>
          </View>
          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Tổng tiền:</Text>
            <Text style={styles.totalValue}>
              {order.totalPrice?.toLocaleString()}₫
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() =>
              Alert.alert('Thông báo', 'Liên hệ shop để được hỗ trợ')
            }
          >
            <Text style={styles.actionButtonText}>💬 Liên hệ shop</Text>
          </TouchableOpacity>

          {canCancel && (
            <TouchableOpacity
              style={[styles.actionButton, styles.cancelButton]}
              onPress={handleCancel}
              disabled={cancelLoading}
            >
              <Text style={styles.cancelButtonText}>🗑 Hủy đơn hàng</Text>
            </TouchableOpacity>
          )}

          {order.status === 'delivered' && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigateToProductForReview(order.items?.[0])}
            >
              <Text style={styles.actionButtonText}>⭐ Đánh giá sản phẩm</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.actionButtonText}>🏠 Về trang chủ</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <AddressSelector onSelect={handleSelectAddress} onAddNew={handleAddNew} />
      {showAddAddress && (
        // Form nhập địa chỉ mới ở đây
        <View>{/* Form nhập tên, số điện thoại, địa chỉ, ... */}</View>
      )}
      {selectedAddress && (
        <View style={{ marginVertical: 16 }}>
          <Text>Địa chỉ đã chọn:</Text>
          <Text>
            {selectedAddress.recipientName} - {selectedAddress.phone}
          </Text>
          <Text>
            {selectedAddress.street}, {selectedAddress.ward},{' '}
            {selectedAddress.district}, {selectedAddress.city}
          </Text>
        </View>
      )}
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
  emptyStateContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  statusBox: {
    borderLeftWidth: 4,
    paddingLeft: 12,
    paddingVertical: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 4,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  statusDescription: {
    fontSize: 12,
    color: '#999',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  addressBox: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 6,
  },
  customerName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  phone: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
  },
  address: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemInfo: {
    flex: 1,
    marginRight: 10,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemQty: {
    fontSize: 12,
    color: '#999',
    marginBottom: 3,
  },
  itemPrice: {
    fontSize: 12,
    color: '#666',
  },
  itemReviewButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#eef5ff',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  itemReviewButtonText: {
    fontSize: 12,
    color: '#0066cc',
    fontWeight: '600',
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#e74c3c',
  },
  notesText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
    fontStyle: 'italic',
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
    fontWeight: '600',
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
  actionButton: {
    backgroundColor: '#0066cc',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e74c3c',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#e74c3c',
  },
});
