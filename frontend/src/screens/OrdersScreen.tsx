import React, { useState, useEffect, useContext } from 'react';
import { useIsFocused } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { orderService } from '../services/api';
import { AuthContext } from '../context/AuthContext';

const OrderStatus = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

const statusStyles = {
  [OrderStatus.PENDING]: { bg: '#fff3cd', text: '#856404' },
  [OrderStatus.PROCESSING]: { bg: '#cfe2ff', text: '#084298' },
  [OrderStatus.SHIPPED]: { bg: '#cff4fc', text: '#055160' },
  [OrderStatus.DELIVERED]: { bg: '#d1e7dd', text: '#0f5132' },
  [OrderStatus.CANCELLED]: { bg: '#f8d7da', text: '#842029' },
};

const statusLabels = {
  [OrderStatus.PENDING]: '⏳ Chờ xác nhận',
  [OrderStatus.PROCESSING]: '📦 Đang chuẩn bị',
  [OrderStatus.SHIPPED]: '🚚 Đang giao',
  [OrderStatus.DELIVERED]: '✅ Đã nhận',
  [OrderStatus.CANCELLED]: '❌ Đã hủy',
};

export default function OrdersScreen({ navigation, route }: any) {
  const isFocused = useIsFocused();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const orderId = route?.params?.orderId;
  const { token, isLoggedIn, user } = useContext(AuthContext);

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (isFocused) {
      loadOrders();
    }
  }, [isFocused]);

  useEffect(() => {
    if (!loading && orderId && orders.length > 0) {
      const order = orders.find(o => o._id === orderId);
      if (order) {
        navigation.navigate('OrderDetail', { order });
      }
    }
  }, [loading, orderId, orders]);

  // Keep hook order stable across Fast Refresh updates.
  useEffect(() => {}, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      if (!isLoggedIn || !token) {
        setOrders([]);
        return;
      }

      const role = (user?.role || '').toLowerCase();
      let allOrders: any[] = [];

      if (role === 'manager') {
        allOrders = await orderService.getManagerOrders(token);
      } else if (role === 'seller') {
        allOrders = await orderService.getSellerOrders(token);
      } else {
        allOrders = await orderService.getMyOrders(token);
      }

      console.log('Loaded orders:', allOrders);

      if (Array.isArray(allOrders)) {
        // Remove duplicated orders to avoid duplicate FlatList keys.
        const deduped = allOrders.filter((order, index, arr) => {
          const orderId = order?._id?.toString?.();
          if (!orderId) return true;
          return arr.findIndex(o => o?._id?.toString?.() === orderId) === index;
        });

        // Sort by createdAt, newest first
        const sorted = deduped.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        setOrders(sorted);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const renderOrderItem = ({ item }: { item: any }) => {
    const statusStyle =
      statusStyles[item.status] || statusStyles[OrderStatus.PENDING];
    const statusLabel = statusLabels[item.status] || 'Không xác định';
    const itemCount = item.items?.length || 0;

    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => navigation.navigate('OrderDetail', { order: item })}
      >
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderId}>Đơn hàng #{item._id?.slice(-8)}</Text>
            <Text style={styles.orderDate}>
              {new Date(item.createdAt).toLocaleDateString('vi-VN')}
            </Text>
          </View>
          <View
            style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}
          >
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {statusLabel}
            </Text>
          </View>
        </View>

        <View style={styles.orderItems}>
          {item.items?.slice(0, 2).map((product: any, index: number) => (
            <Text
              key={`${item._id || 'order'}-${product.productName || 'product'}-${index}`}
              style={styles.itemText}
              numberOfLines={1}
            >
              • {product.productName} x{product.quantity}
            </Text>
          ))}
          {itemCount > 2 && (
            <Text style={styles.moreItems}>+{itemCount - 2} sản phẩm khác</Text>
          )}
        </View>

        <View style={styles.orderFooter}>
          <View>
            <Text style={styles.priceLabel}>Tổng cộng</Text>
            <Text style={styles.price}>
              {item.totalPrice?.toLocaleString()}₫
            </Text>
          </View>
          <View>
            <Text style={styles.paymentLabel}>
              {item.paymentMethod === 'cash'
                ? '💵 Thanh toán khi nhận'
                : '💳 Thẻ tín dụng'}
            </Text>
            <Text style={styles.paidStatus}>
              {item.paid ? '✓ Đã thanh toán' : '⏳ Chưa thanh toán'}
            </Text>
          </View>
        </View>

        <Text style={styles.viewDetail}>Xem chi tiết →</Text>
      </TouchableOpacity>
    );
  };

  const emptyContent = (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📦</Text>
      <Text style={styles.emptyText}>Chưa có đơn hàng nào</Text>
      <TouchableOpacity
        style={styles.continueButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.continueButtonText}>Tiếp tục mua sắm</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📋 Đơn hàng của tôi</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item, index) =>
            `${item?._id?.toString?.() || item?.id || 'order'}-${index}`
          }
          contentContainerStyle={
            orders.length === 0 ? styles.emptyFlatList : styles.listContainer
          }
          ListEmptyComponent={emptyContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          scrollEnabled={orders.length > 0}
        />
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
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyFlatList: {
    flexGrow: 1,
    justifyContent: 'center',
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
    borderRadius: 8,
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
  orderCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 10,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 3,
  },
  orderDate: {
    fontSize: 12,
    color: '#999',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  orderItems: {
    marginBottom: 10,
    paddingLeft: 10,
  },
  itemText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  moreItems: {
    fontSize: 11,
    color: '#0066cc',
    fontWeight: '600',
    marginTop: 4,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 3,
  },
  price: {
    fontSize: 16,
    fontWeight: '700',
    color: '#e74c3c',
  },
  paymentLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 3,
  },
  paidStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: '#27ae60',
  },
  viewDetail: {
    fontSize: 12,
    color: '#0066cc',
    fontWeight: '600',
    textAlign: 'right',
  },
});
