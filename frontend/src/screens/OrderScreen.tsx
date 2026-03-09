import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';

interface Order {
  _id: string;
  status: string;
  totalPrice: number;
}
import { getOrders } from '../services/orderService';

const OrderScreen = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    getOrders().then(setOrders);
  }, []);

  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>
        Đơn hàng của bạn
      </Text>
      <FlatList
        data={orders}
        keyExtractor={(item: Order) => item._id}
        renderItem={({ item }: { item: Order }) => (
          <View style={{ marginBottom: 16 }}>
            <Text>Mã đơn: {item._id}</Text>
            <Text>Trạng thái: {item.status}</Text>
            <Text>Tổng tiền: {item.totalPrice} VNĐ</Text>
          </View>
        )}
      />
    </View>
  );
};

export default OrderScreen;
