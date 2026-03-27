import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, Modal, Button } from 'react-native';
import { getAddresses } from '../services/addressService';

const AddressSelector = ({ onSelect, onAddNew }) => {
  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    refreshAddresses();
  }, []);

  const refreshAddresses = () => {
    getAddresses().then(data => {
      // Defensive: ensure data is array
      const arr = Array.isArray(data) ? data : [];
      setAddresses(arr);
      const defaultAddr = arr.find(addr => addr.isDefault);
      if (defaultAddr) setSelectedId(defaultAddr._id);
    });
  };

  const handleSelect = (id) => {
    setSelectedId(id);
    const addr = addresses.find(a => a._id === id);
    onSelect(addr);
    setShowModal(false);
  };

  return (
    <View>
      <TouchableOpacity onPress={() => setShowModal(true)}>
        <Text>Chọn địa chỉ giao hàng</Text>
      </TouchableOpacity>
      <Modal visible={showModal} animationType="slide">
        <FlatList
          data={Array.isArray(addresses) ? addresses : []}
          keyExtractor={(item, index) =>
            item?._id?.toString() || `address-${item?.phone || 'unknown'}-${index}`
          }
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => handleSelect(item._id)} style={{ padding: 16, backgroundColor: item._id === selectedId ? '#e0e0e0' : '#fff' }}>
              <Text>{item.recipientName} - {item.phone}</Text>
              <Text>{item.street}, {item.ward}, {item.district}, {item.city}</Text>
              {item.isDefault && <Text style={{ color: 'blue' }}>Mặc định</Text>}
            </TouchableOpacity>
          )}
          ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 32 }}>Chưa có địa chỉ nào. Hãy thêm địa chỉ mới!</Text>}
        />
        <Button title="Thêm địa chỉ mới" onPress={() => { setShowModal(false); onAddNew(refreshAddresses); }} />
        <Button title="Đóng" onPress={() => setShowModal(false)} />
      </Modal>
    </View>
  );
};

export default AddressSelector;
