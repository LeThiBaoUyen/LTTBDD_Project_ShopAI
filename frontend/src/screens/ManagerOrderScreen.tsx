// Nếu chưa cài '@react-native-picker/picker', hãy chạy: npm install @react-native-picker/picker
import React, { useState, useEffect } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  FlatList,
  Text,
  View,
  Button,
  StyleSheet,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

const BASE_URL = 'http://10.0.2.2:3000'; // Dùng cho Android emulator

interface Order {
  _id: string;
  status: string;
  items?: any[];
  totalPrice?: number;
  buyerName?: string;
  phone?: string;
  deliveryAddress?: string;
  customer?: {
    _id: string;
    name?: string;
    email?: string;
    phone?: string;
  };
}

export default function ManagerOrderScreen() {
  // Kiểm tra giá trị token
  console.log('Manager token:', token);
  const [orders, setOrders] = useState<Order[]>([]);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<string>('pending');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const { token } = React.useContext(
    require('../context/AuthContext').AuthContext,
  );

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${BASE_URL}/orders/manager-orders`, {
        method: 'GET',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'Content-Type': 'application/json',
        },
      });
      const data = await res.json();
      console.log('ManagerOrderScreen fetchOrders data:', data);
      setOrders(data);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tải đơn hàng');
    }
  };

  const handleUpdateStatus = async () => {
    if (!editingOrder) return;
    try {
      const res = await fetch(
        `${BASE_URL}/orders/manager-orders/${editingOrder._id}/status`,
        {
          method: 'PATCH',
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        },
      );
      if (!res.ok) throw new Error('Cập nhật thất bại');
      setEditingOrder(null);
      fetchOrders();
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể cập nhật trạng thái');
    }
  };

  const handleViewDetail = async (orderId: string) => {
    try {
      const res = await fetch(`${BASE_URL}/orders/manager-orders/${orderId}`, {
        method: 'GET',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'Content-Type': 'application/json',
        },
      });
      const data = await res.json();
      setDetailOrder(data);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể lấy chi tiết đơn hàng');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Text style={styles.title}>Quản lý trạng thái đơn hàng</Text>
      <FlatList
        data={orders}
        keyExtractor={(item: Order) => item._id}
        renderItem={({ item }: { item: Order }) => (
          <View style={styles.orderCard}>
            {editingOrder && editingOrder._id === item._id ? (
              <View>
                <Text>Trạng thái hiện tại: {item.status}</Text>
                <Picker
                  selectedValue={status}
                  onValueChange={(v: string) => setStatus(v)}
                >
                  <Picker.Item label="Chờ xác nhận" value="pending" />
                  <Picker.Item label="Đang chuẩn bị" value="processing" />
                  <Picker.Item label="Đang giao" value="shipped" />
                  <Picker.Item label="Đã nhận" value="delivered" />
                  <Picker.Item label="Đã hủy" value="cancelled" />
                </Picker>
                <Button title="Lưu" onPress={handleUpdateStatus} />
                <Button title="Hủy" onPress={() => setEditingOrder(null)} />
              </View>
            ) : (
              <View>
                <Text style={styles.orderName}>Đơn #{item._id}</Text>
                <Text>Trạng thái: {item.status}</Text>
                <Button
                  title="Cập nhật trạng thái"
                  onPress={() => {
                    setEditingOrder(item);
                    setStatus(item.status);
                  }}
                />
                <Button
                  title="Xem chi tiết"
                  onPress={() => handleViewDetail(item._id)}
                />
              </View>
            )}
          </View>
        )}
      />
      {detailOrder && (
        <View style={styles.detailCard}>
          <Text style={{ fontWeight: 'bold', fontSize: 18 }}>
            Chi tiết đơn hàng
          </Text>
          <Text>Mã đơn: {detailOrder._id}</Text>
          <Text>
            Khách hàng: {detailOrder.customer?.name || detailOrder.buyerName}
          </Text>
          <Text>Email: {detailOrder.customer?.email}</Text>
          <Text>SĐT: {detailOrder.customer?.phone || detailOrder.phone}</Text>
          <Text>Địa chỉ: {detailOrder.deliveryAddress}</Text>
          <Text>Tổng tiền: {detailOrder.totalPrice} VNĐ</Text>
          <Text>Trạng thái: {detailOrder.status}</Text>
          <Text>Danh sách sản phẩm:</Text>
          {detailOrder.items?.map((item, idx) => (
            <Text key={idx}>
              - {item.productName} x{item.quantity} ({item.price} VNĐ)
            </Text>
          ))}
          <Button title="Đóng" onPress={() => setDetailOrder(null)} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: 'bold', margin: 16 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 8,
    marginVertical: 6,
  },
  orderCard: {
    backgroundColor: '#fff',
    margin: 8,
    padding: 12,
    borderRadius: 8,
    elevation: 2,
  },
  orderName: { fontSize: 16, fontWeight: 'bold' },
});
