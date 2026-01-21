import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  Switch,
} from 'react-native';

export default function AddressesScreen({ navigation }: any) {
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      name: 'Nhà riêng',
      fullAddress: '123 Phố Huế, Quận Hai Bà Trưng, Hà Nội',
      phone: '0123456789',
      isDefault: true,
    },
    {
      id: 2,
      name: 'Nơi làm việc',
      fullAddress: '456 Đường Lê Lợi, Quận 1, TP.HCM',
      phone: '0987654321',
      isDefault: false,
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: '',
    fullAddress: '',
    phone: '',
  });

  const handleAddAddress = () => {
    if (!newAddress.name.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên địa chỉ');
      return;
    }
    if (!newAddress.fullAddress.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ đầy đủ');
      return;
    }
    if (!newAddress.phone.trim() || newAddress.phone.length < 10) {
      Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại hợp lệ');
      return;
    }

    setAddresses([
      ...addresses,
      {
        id: addresses.length + 1,
        ...newAddress,
        isDefault: false,
      },
    ]);

    setNewAddress({ name: '', fullAddress: '', phone: '' });
    setShowAddForm(false);
    Alert.alert('Thành công', 'Địa chỉ đã được thêm');
  };

  const handleSetDefault = (id: number) => {
    setAddresses(
      addresses.map(addr => ({
        ...addr,
        isDefault: addr.id === id,
      })),
    );
  };

  const handleDeleteAddress = (id: number) => {
    if (
      addresses.filter(a => a.isDefault).length === 1 &&
      addresses.find(a => a.id === id)?.isDefault
    ) {
      Alert.alert('Lỗi', 'Phải có ít nhất một địa chỉ mặc định');
      return;
    }

    Alert.alert('Xóa địa chỉ', 'Bạn có chắc chắn muốn xóa địa chỉ này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          setAddresses(addresses.filter(addr => addr.id !== id));
          Alert.alert('Thành công', 'Địa chỉ đã được xóa');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>‹ Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Địa chỉ giao hàng</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        {addresses.map(address => (
          <View key={address.id} style={styles.addressCard}>
            <View style={styles.addressHeader}>
              <Text style={styles.addressName}>{address.name}</Text>
              {address.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultBadgeText}>Mặc định</Text>
                </View>
              )}
            </View>
            <Text style={styles.addressText}>📍 {address.fullAddress}</Text>
            <Text style={styles.addressText}>📞 {address.phone}</Text>
            <View style={styles.addressActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleSetDefault(address.id)}
              >
                <Text style={styles.actionButtonText}>
                  {address.isDefault ? '✓ Mặc định' : 'Đặt mặc định'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDeleteAddress(address.id)}
              >
                <Text style={styles.deleteButtonText}>🗑 Xóa</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {!showAddForm ? (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddForm(true)}
          >
            <Text style={styles.addButtonText}>+ Thêm địa chỉ mới</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Thêm địa chỉ mới</Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Tên địa chỉ (ví dụ: Nhà riêng)</Text>
              <TextInput
                style={styles.input}
                placeholder="Nhập tên địa chỉ"
                value={newAddress.name}
                onChangeText={text =>
                  setNewAddress({ ...newAddress, name: text })
                }
                placeholderTextColor="#ccc"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Địa chỉ đầy đủ</Text>
              <TextInput
                style={[styles.input, styles.textAreaInput]}
                placeholder="Nhập địa chỉ đầy đủ"
                value={newAddress.fullAddress}
                onChangeText={text =>
                  setNewAddress({ ...newAddress, fullAddress: text })
                }
                multiline
                numberOfLines={2}
                placeholderTextColor="#ccc"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Số điện thoại</Text>
              <TextInput
                style={styles.input}
                placeholder="Nhập số điện thoại"
                value={newAddress.phone}
                onChangeText={text =>
                  setNewAddress({ ...newAddress, phone: text })
                }
                keyboardType="phone-pad"
                placeholderTextColor="#ccc"
              />
            </View>

            <View style={styles.formActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAddForm(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleAddAddress}
              >
                <Text style={styles.submitButtonText}>Thêm địa chỉ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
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
  addressCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 10,
    padding: 12,
    elevation: 1,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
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
  addressText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  addressActions: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#0066cc',
    borderRadius: 6,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#0066cc',
    fontWeight: '600',
  },
  deleteButton: {
    borderColor: '#ff4444',
    backgroundColor: '#fff5f5',
  },
  deleteButtonText: {
    fontSize: 12,
    color: '#ff4444',
    fontWeight: '600',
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
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  formTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  formGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#333',
  },
  textAreaInput: {
    textAlignVertical: 'top',
    height: 70,
  },
  formActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#0066cc',
    borderRadius: 6,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
});
