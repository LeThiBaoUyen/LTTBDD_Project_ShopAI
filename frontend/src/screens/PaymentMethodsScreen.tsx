import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';

export default function PaymentMethodsScreen({ navigation }: any) {
  const [paymentMethods, setPaymentMethods] = useState([
    {
      id: 1,
      name: 'Thanh toán khi nhận hàng (COD)',
      icon: '💵',
      isDefault: true,
      description: 'Thanh toán bằng tiền mặt khi nhận hàng',
    },
    {
      id: 2,
      name: 'Thẻ tín dụng / Debit',
      icon: '💳',
      isDefault: false,
      description: 'Visa, Mastercard, American Express',
      cardLast4: '1234',
    },
    {
      id: 3,
      name: 'Ví điện tử',
      icon: '📱',
      isDefault: false,
      description: 'Momo, Paypal, Google Pay',
    },
  ]);

  const handleSetDefault = (id: number) => {
    setPaymentMethods(
      paymentMethods.map(method => ({
        ...method,
        isDefault: method.id === id,
      })),
    );
  };

  const handleDeleteCard = (id: number) => {
    Alert.alert(
      'Xóa phương thức thanh toán',
      'Bạn có chắc chắn muốn xóa phương thức này?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            setPaymentMethods(paymentMethods.filter(m => m.id !== id));
            Alert.alert('Thành công', 'Phương thức thanh toán đã được xóa');
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>‹ Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Phương thức thanh toán</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        {paymentMethods.map(method => (
          <View key={method.id} style={styles.methodCard}>
            <View style={styles.methodHeader}>
              <View style={styles.methodTitle}>
                <Text style={styles.icon}>{method.icon}</Text>
                <View>
                  <Text style={styles.methodName}>{method.name}</Text>
                  <Text style={styles.methodDescription}>
                    {method.description}
                  </Text>
                  {method.cardLast4 && (
                    <Text style={styles.cardInfo}>•••• {method.cardLast4}</Text>
                  )}
                </View>
              </View>
              {method.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultBadgeText}>✓ Mặc định</Text>
                </View>
              )}
            </View>

            <View style={styles.methodActions}>
              {!method.isDefault && (
                <TouchableOpacity
                  style={styles.setDefaultButton}
                  onPress={() => handleSetDefault(method.id)}
                >
                  <Text style={styles.setDefaultButtonText}>
                    Đặt làm mặc định
                  </Text>
                </TouchableOpacity>
              )}
              {method.id !== 1 && (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteCard(method.id)}
                >
                  <Text style={styles.deleteButtonText}>🗑 Xóa</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>💡 Hướng dẫn</Text>
          <Text style={styles.infoText}>
            • Bạn có thể thêm nhiều phương thức thanh toán
            {'\n'}• Phương thức mặc định sẽ được chọn tự động
            {'\n'}• Bạn vẫn có thể thay đổi khi thanh toán
          </Text>
        </View>

        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>
            + Thêm phương thức thanh toán
          </Text>
        </TouchableOpacity>
      </ScrollView>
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
    width: 60,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 10,
  },
  methodCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 10,
    padding: 12,
    elevation: 1,
  },
  methodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  methodTitle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  icon: {
    fontSize: 28,
    marginRight: 12,
    marginTop: 4,
  },
  methodName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  methodDescription: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  cardInfo: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  defaultBadge: {
    backgroundColor: '#e8f0ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  defaultBadgeText: {
    fontSize: 12,
    color: '#0066cc',
    fontWeight: '600',
  },
  methodActions: {
    flexDirection: 'row',
    gap: 8,
  },
  setDefaultButton: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    alignItems: 'center',
  },
  setDefaultButtonText: {
    fontSize: 12,
    color: '#0066cc',
    fontWeight: '600',
  },
  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#ff4444',
    borderRadius: 6,
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: 12,
    color: '#ff4444',
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginVertical: 10,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ffd700',
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  addButton: {
    backgroundColor: '#0066cc',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginVertical: 10,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
