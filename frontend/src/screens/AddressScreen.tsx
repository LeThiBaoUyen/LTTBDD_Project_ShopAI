import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { View, Text, TouchableOpacity, FlatList, Button, TextInput, Alert } from 'react-native';
import { getAddresses, addAddress, setDefaultAddress, deleteAddress } from '../services/addressService';

type Address = {
  _id: string;
  recipientName: string;
  phone: string;
  street: string;
  ward: string;
  district: string;
  city: string;
  isDefault: boolean;
};

const AddressScreen = () => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newWard, setNewWard] = useState('');
  const [newDistrict, setNewDistrict] = useState('');
  const [newCity, setNewCity] = useState('');
  const { user } = useContext(AuthContext);

    // Lấy địa chỉ mặc định
    const defaultAddress = addresses.find(addr => addr.isDefault);

  // Lấy địa chỉ theo userId
  const fetchAddresses = async () => {
    const res = await getAddresses();
    setAddresses(res);
  };

  useEffect(() => {
    fetchAddresses();
  }, [showAddForm, user]);

  const handleSetDefault = async (id: string) => {
    console.log('Đang chọn địa chỉ mặc định:', id);
    await setDefaultAddress(id);
    // Sau khi chọn, lấy lại danh sách địa chỉ
    const res = await getAddresses();
    console.log('Danh sách địa chỉ sau khi chọn:', res);
    setAddresses(res);
  };

  const handleDelete = async (id: string) => {
    await deleteAddress(id);
    fetchAddresses();
  };

  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 16 }}>Địa chỉ giao hàng</Text>
      <Text style={{ color: defaultAddress ? 'green' : 'red', marginBottom: 8 }}>
        {defaultAddress ? 'Đã chọn địa chỉ mặc định!' : 'Bạn chưa chọn địa chỉ mặc định.'}
      </Text>
      {!addresses || addresses.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: '#333', marginBottom: 24 }}>Chưa có địa chỉ nào. Hãy thêm địa chỉ mới!</Text>
          <TouchableOpacity
            style={{ backgroundColor: '#007bff', padding: 16, borderRadius: 0 }}
            onPress={() => setShowAddForm(true)}
          >
            <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold' }}>THÊM ĐỊA CHỈ MỚI</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={(item: Address) => item._id}
          renderItem={({ item }: { item: Address }) => (
            <View style={{ marginBottom: 16, borderWidth: 2, borderColor: item.isDefault ? '#007bff' : '#ccc', borderRadius: 8, padding: 12, backgroundColor: item.isDefault ? '#e6f0ff' : '#fff' }}>
              <Text style={{ fontWeight: 'bold', color: item.isDefault ? '#007bff' : '#000' }}>{item.recipientName}</Text>
              <Text>{item.street}, {item.ward}, {item.district}, {item.city}</Text>
              <Text>{item.phone}</Text>
              {item.isDefault ? (
                <View style={{ backgroundColor: '#e0e0e0', padding: 8, borderRadius: 4, marginTop: 8 }}>
                  <Text style={{ color: 'blue', fontWeight: 'bold' }}>Địa chỉ mặc định</Text>
                </View>
              ) : (
                <TouchableOpacity onPress={() => handleSetDefault(item._id)} style={{ backgroundColor: '#fff', padding: 8, borderRadius: 4, borderWidth: 2, borderColor: '#007bff', marginTop: 8 }}>
                  <Text style={{ color: '#007bff', fontWeight: 'bold' }}>Đặt làm mặc định</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => handleDelete(item._id)} style={{ marginTop: 8, backgroundColor: '#fff', padding: 8, borderRadius: 4, borderWidth: 1, borderColor: '#dc3545' }}>
                <Text style={{ color: '#dc3545' }}>Xóa</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}
      {showAddForm && (
        <View style={{ marginTop: 16 }}>
          <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Thêm địa chỉ mới</Text>
          <TextInput placeholder="Tên đầy đủ" value={newFullName} onChangeText={setNewFullName} style={{ borderWidth: 1, borderColor: '#ccc', marginBottom: 8, padding: 8 }} />
          <TextInput placeholder="Số điện thoại" value={newPhone} onChangeText={setNewPhone} style={{ borderWidth: 1, borderColor: '#ccc', marginBottom: 8, padding: 8 }} keyboardType="phone-pad" />
          <TextInput placeholder="Đường" value={newStreet} onChangeText={setNewStreet} style={{ borderWidth: 1, borderColor: '#ccc', marginBottom: 8, padding: 8 }} />
          <TextInput placeholder="Phường" value={newWard} onChangeText={setNewWard} style={{ borderWidth: 1, borderColor: '#ccc', marginBottom: 8, padding: 8 }} />
          <TextInput placeholder="Quận" value={newDistrict} onChangeText={setNewDistrict} style={{ borderWidth: 1, borderColor: '#ccc', marginBottom: 8, padding: 8 }} />
          <TextInput placeholder="Thành phố" value={newCity} onChangeText={setNewCity} style={{ borderWidth: 1, borderColor: '#ccc', marginBottom: 8, padding: 8 }} />
          <TouchableOpacity onPress={async () => {
            if (!newFullName.trim()) {
              Alert.alert('Lỗi', 'Vui lòng nhập tên đầy đủ');
              return;
            }
            if (!newPhone.trim() || !newStreet.trim() || !newWard.trim() || !newDistrict.trim() || !newCity.trim()) {
              Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin địa chỉ');
              return;
            }
            const newAddress = {
              recipientName: newFullName,
              phone: newPhone,
              street: newStreet,
              ward: newWard,
              district: newDistrict,
              city: newCity,
              userId: user?.id || undefined,
            };
            const res = await addAddress(newAddress);
            setShowAddForm(false);
            setNewFullName('');
            setNewPhone('');
            setNewStreet('');
            setNewWard('');
            setNewDistrict('');
            setNewCity('');
            await fetchAddresses();
            // Sau khi thêm, tự động chọn làm mặc định và thanh toán
            if (res && res._id) {
              await setDefaultAddress(res._id);
              Alert.alert('Xác nhận', 'Đã xác nhận địa chỉ giao hàng. Tiến hành thanh toán...');
            } else {
              Alert.alert('Lỗi', 'Không thể lưu địa chỉ. Vui lòng thử lại.');
            }
          }} style={{ backgroundColor: '#007bff', padding: 10, borderRadius: 6, marginTop: 8 }}>
            <Text style={{ color: '#fff', textAlign: 'center' }}>Lưu địa chỉ</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowAddForm(false)} style={{ marginTop: 8 }}>
            <Text style={{ color: '#dc3545', textAlign: 'center' }}>Hủy</Text>
          </TouchableOpacity>
        </View>
      )}
      <TouchableOpacity
        disabled={!defaultAddress}
        style={{
          backgroundColor: defaultAddress ? '#007bff' : '#ccc',
          padding: 16,
          borderRadius: 8,
          marginTop: 24,
          opacity: defaultAddress ? 1 : 0.6,
        }}
        onPress={() => {
          if (!defaultAddress) {
            Alert.alert('Lỗi', 'Vui lòng chọn địa chỉ giao hàng mặc định trước khi thanh toán');
            return;
          }
          Alert.alert('Xác nhận', 'Đã xác nhận địa chỉ giao hàng. Tiến hành thanh toán...');
        }}
      >
        <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold', fontSize: 16 }}>Xác nhận thanh toán</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AddressScreen;
