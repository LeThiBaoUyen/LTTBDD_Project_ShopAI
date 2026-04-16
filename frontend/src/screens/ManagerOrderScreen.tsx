import React, { useContext, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { BASE_URL } from '../services/api';
import { AuthContext } from '../context/AuthContext';

type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

interface OrderItem {
  productName: string;
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  status: OrderStatus;
  buyerName?: string;
  phone?: string;
  totalPrice: number;
  deliveryAddress?: string;
  items: OrderItem[];
  buyerId?: {
    fullName?: string;
    email?: string;
    phone?: string;
    address?: string;
  };
  createdAt?: string;
}

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  processing: 'Đang chuẩn bị',
  shipped: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
};

const allStatuses: OrderStatus[] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export default function ManagerOrderScreen() {
  const { token, user } = useContext(AuthContext);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('pending');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  const authHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  useEffect(() => {
    if (!token) return;
    fetchOrders();
  }, [token]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/manager/orders`, {
        headers: authHeaders,
      });

      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.message || 'Không thể tải danh sách đơn hàng');
      }

      setOrders(Array.isArray(json) ? json : []);
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Không thể tải danh sách đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (orderId: string) => {
    try {
      const res = await fetch(`${BASE_URL}/manager/orders/${orderId}`, {
        headers: authHeaders,
      });
      const json = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(json?.message || 'Không thể tải chi tiết đơn hàng');
      }

      setDetailOrder(json as Order);
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Không thể tải chi tiết đơn hàng');
    }
  };

  const saveStatus = async () => {
    if (!editingOrder) return;

    try {
      const res = await fetch(
        `${BASE_URL}/manager/orders/${editingOrder._id}/status`,
        {
          method: 'PUT',
          headers: authHeaders,
          body: JSON.stringify({ status: newStatus }),
        },
      );
      const json = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(json?.message || 'Không thể cập nhật trạng thái');
      }

      setEditingOrder(null);
      fetchOrders();
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Không thể cập nhật trạng thái');
    }
  };

  if (user?.role !== 'manager') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.deniedBox}>
          <Text style={styles.deniedTitle}>Không có quyền truy cập</Text>
          <Text style={styles.deniedText}>
            Chức năng này chỉ dành cho tài khoản manager.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Quản lý đơn hàng</Text>

      <FlatList
        data={orders}
        keyExtractor={(item, index) =>
          `${item?._id?.toString?.() || 'manager-order'}-${index}`
        }
        refreshing={loading}
        onRefresh={fetchOrders}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <Text style={styles.orderCode}>Đơn #{item._id}</Text>
            <Text style={styles.metaText}>
              Khách: {item.buyerId?.fullName || item.buyerName || 'Không rõ'}
            </Text>
            <Text style={styles.metaText}>SĐT: {item.buyerId?.phone || item.phone || '-'}</Text>
            <Text style={styles.metaText}>
              Trạng thái: {statusLabels[item.status] || item.status}
            </Text>
            <Text style={styles.metaText}>Tổng tiền: {item.totalPrice?.toLocaleString()} VND</Text>

            <View style={styles.actionRow}>
              <Button
                title="Cập nhật trạng thái"
                onPress={() => {
                  setEditingOrder(item);
                  setNewStatus(item.status);
                }}
              />
              <Button title="Xem chi tiết" onPress={() => loadDetail(item._id)} />
            </View>
          </View>
        )}
      />

      <Modal
        visible={!!editingOrder}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingOrder(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Cập nhật trạng thái đơn hàng</Text>
            <View style={styles.pickerBox}>
              <Picker
                selectedValue={newStatus}
                onValueChange={value => setNewStatus(value as OrderStatus)}
              >
                {allStatuses.map(status => (
                  <Picker.Item
                    key={status}
                    value={status}
                    label={statusLabels[status]}
                  />
                ))}
              </Picker>
            </View>
            <View style={styles.actionRow}>
              <Button title="Lưu" onPress={saveStatus} />
              <Button
                title="Hủy"
                color="#6b7280"
                onPress={() => setEditingOrder(null)}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={!!detailOrder}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailOrder(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.detailCard}>
            <Text style={styles.modalTitle}>Chi tiết đơn hàng</Text>
            {detailOrder ? (
              <ScrollView>
                <Text style={styles.metaText}>Mã đơn: {detailOrder._id}</Text>
                <Text style={styles.metaText}>
                  Khách: {detailOrder.buyerId?.fullName || detailOrder.buyerName || '-'}
                </Text>
                <Text style={styles.metaText}>Email: {detailOrder.buyerId?.email || '-'}</Text>
                <Text style={styles.metaText}>
                  SĐT: {detailOrder.buyerId?.phone || detailOrder.phone || '-'}
                </Text>
                <Text style={styles.metaText}>
                  Địa chỉ: {detailOrder.deliveryAddress || detailOrder.buyerId?.address || '-'}
                </Text>
                <Text style={styles.metaText}>
                  Trạng thái: {statusLabels[detailOrder.status] || detailOrder.status}
                </Text>
                <Text style={styles.metaText}>
                  Tổng tiền: {detailOrder.totalPrice?.toLocaleString()} VND
                </Text>
                <Text style={styles.itemTitle}>Sản phẩm</Text>
                {(detailOrder.items || []).map((item, index) => (
                  <Text key={`${item.productName}-${index}`} style={styles.metaText}>
                    - {item.productName} x{item.quantity} ({item.price.toLocaleString()} VND)
                  </Text>
                ))}
              </ScrollView>
            ) : null}
            <Button title="Đóng" onPress={() => setDetailOrder(null)} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    margin: 16,
  },
  orderCard: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  orderCode: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  metaText: {
    fontSize: 13,
    color: '#374151',
    marginBottom: 4,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  detailCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10,
  },
  pickerBox: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 10,
  },
  itemTitle: {
    marginTop: 8,
    marginBottom: 6,
    fontWeight: '700',
    color: '#111827',
  },
  deniedBox: {
    margin: 16,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fdba74',
  },
  deniedTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#9a3412',
    marginBottom: 6,
  },
  deniedText: {
    color: '#7c2d12',
  },
});
