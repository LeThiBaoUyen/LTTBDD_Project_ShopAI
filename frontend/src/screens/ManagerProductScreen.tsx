import React, { useState, useEffect } from 'react';
import { Picker } from '@react-native-picker/picker';

import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

interface Product {
  _id: string;
  name: string;
  price: string;
  description: string;
  category: string;
  stock: string;
}

interface NewProduct {
  name: string;
  price: string;
  description: string;
  category: string;
  stock: string;
  images: string[];
  availableSizes: string[];
  availableColors: string[];
}
import { BASE_URL } from '../services/api';
import { AuthContext } from '../context/AuthContext';

export default function ManagerProductScreen() {
  const [categories, setCategories] = useState<string[]>([]);
  const handleEditProduct = async () => {
    if (!editingProduct) return;
    try {
      const res = await fetch(
        `${BASE_URL}/manager/products/${editingProduct._id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify(editingProduct),
        },
      );
      if (!res.ok) throw new Error('Sửa thất bại');
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể sửa sản phẩm');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`${BASE_URL}/manager/products/${id}`, {
        method: 'DELETE',
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      if (!res.ok) throw new Error('Xóa thất bại');
      fetchProducts();
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể xóa sản phẩm');
    }
  };
  const styles = StyleSheet.create({
    title: {
      fontSize: 20,
      fontWeight: 'bold',
      margin: 16,
      textAlign: 'center',
    },
    form: {
      borderColor: '#ccc',
      borderRadius: 6,
      padding: 8,
      marginVertical: 6,
    },
    input: {
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 4,
      padding: 8,
      marginVertical: 4,
    },
    productCard: {
      backgroundColor: '#fff',
      margin: 8,
      padding: 12,
      borderRadius: 8,
      elevation: 2,
    },
    productName: { fontSize: 16, fontWeight: 'bold' },
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState<NewProduct>({
    name: '',
    price: '',
    description: '',
    category: '',
    stock: '',
    images: [],
    availableSizes: [],
    availableColors: [],
  });
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const { token } = React.useContext(AuthContext);

  useEffect(() => {
    // Lấy danh sách category từ backend
    fetch(`${BASE_URL}/products/categories`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(() => setCategories([]));
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${BASE_URL}/manager/products`, {
        method: 'GET',
      });
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tải sản phẩm');
    }
  };

  const { user } = React.useContext(AuthContext);
  const handleAddProduct = async () => {
    try {
      const payload = {
        name: newProduct.name,
        description: newProduct.description,
        price: Number(newProduct.price),
        category: newProduct.category,
        stock: Number(newProduct.stock),
        images: newProduct.images || [],
        availableSizes: newProduct.availableSizes || [],
        availableColors: newProduct.availableColors || [],
      };
      console.log('Add product payload:', payload);
      // Nếu user.role là MANAGER thì gọi /manager/products
      const endpoint =
        user && user.role === 'manager'
          ? `${BASE_URL}/manager/products`
          : `${BASE_URL}/products`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        data = text;
      }
      console.log('Add product response:', res.status, data);
      if (!res.ok) {
        Alert.alert('Lỗi', data?.message || 'Không thể thêm sản phẩm');
        return;
      }
      setNewProduct({
        name: '',
        price: '',
        description: '',
        category: '',
        stock: '',
        images: [],
        availableSizes: [],
        availableColors: [],
      });
      fetchProducts();
    } catch (err) {
      console.log('Add product exception:', err);
      Alert.alert('Lỗi', 'Không thể thêm sản phẩm');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Text style={styles.title}>Quản lý sản phẩm</Text>
      <View style={styles.form}>
        <TextInput
          placeholder="Tên sản phẩm"
          value={newProduct.name}
          onChangeText={v => setNewProduct(p => ({ ...p, name: v }))}
          style={styles.input}
        />
        <TextInput
          placeholder="Giá"
          value={newProduct.price}
          onChangeText={v => setNewProduct(p => ({ ...p, price: v }))}
          style={styles.input}
          keyboardType="numeric"
        />
        <TextInput
          placeholder="Mô tả"
          value={newProduct.description}
          onChangeText={v => setNewProduct(p => ({ ...p, description: v }))}
          style={styles.input}
        />
        <View style={styles.input}>
          <Picker
            selectedValue={newProduct.category}
            onValueChange={v => setNewProduct(p => ({ ...p, category: v }))}
          >
            <Picker.Item label="Chọn danh mục" value="" />
            {categories.map((c, idx) => (
              <Picker.Item key={c + '-' + idx} label={c} value={c} />
            ))}
          </Picker>
        </View>
        <TextInput
          placeholder="Số lượng (stock)"
          value={newProduct.stock}
          onChangeText={v => setNewProduct(p => ({ ...p, stock: v }))}
          style={styles.input}
          keyboardType="numeric"
        />
        {/* Nhập ảnh sản phẩm */}
        <TextInput
          placeholder="Ảnh sản phẩm (dán link, cách nhau bằng dấu phẩy)"
          value={newProduct.images ? newProduct.images.join(',') : ''}
          onChangeText={v =>
            setNewProduct(p => ({
              ...p,
              images: v
                .split(',')
                .map(s => s.trim())
                .filter(Boolean),
            }))
          }
          style={styles.input}
        />
        {/* Nhập size */}
        <TextInput
          placeholder="Size (cách nhau bằng dấu phẩy)"
          value={
            newProduct.availableSizes ? newProduct.availableSizes.join(',') : ''
          }
          onChangeText={v =>
            setNewProduct(p => ({
              ...p,
              availableSizes: v
                .split(',')
                .map(s => s.trim())
                .filter(Boolean),
            }))
          }
          style={styles.input}
        />
        {/* Nhập màu sắc */}
        <TextInput
          placeholder="Màu sắc (cách nhau bằng dấu phẩy)"
          value={
            newProduct.availableColors
              ? newProduct.availableColors.join(',')
              : ''
          }
          onChangeText={v =>
            setNewProduct(p => ({
              ...p,
              availableColors: v
                .split(',')
                .map(s => s.trim())
                .filter(Boolean),
            }))
          }
          style={styles.input}
        />
        <Button title="Thêm sản phẩm" onPress={handleAddProduct} />
      </View>
      <FlatList
        data={products}
        keyExtractor={(item: Product) => item._id}
        renderItem={({ item }: { item: Product }) => (
          <View style={styles.productCard} key={item._id}>
            {editingProduct && editingProduct._id === item._id ? (
              <View key={item._id + '-edit'}>
                <TextInput
                  value={editingProduct.name}
                  onChangeText={v =>
                    setEditingProduct(p => (p ? { ...p, name: v } : null))
                  }
                  style={styles.input}
                />
                <TextInput
                  value={editingProduct.price}
                  onChangeText={v =>
                    setEditingProduct(p => (p ? { ...p, price: v } : null))
                  }
                  style={styles.input}
                  keyboardType="numeric"
                />
                <TextInput
                  value={editingProduct.description}
                  onChangeText={v =>
                    setEditingProduct(p =>
                      p ? { ...p, description: v } : null,
                    )
                  }
                  style={styles.input}
                />
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 8,
                  }}
                >
                  <Button title="Lưu" onPress={handleEditProduct} />
                  <Button title="Hủy" onPress={() => setEditingProduct(null)} />
                </View>
              </View>
            ) : (
              <View key={item._id + '-view'}>
                <Text style={styles.productName}>{item.name}</Text>
                <Text>Giá: {item.price}</Text>
                <Text>Mô tả: {item.description}</Text>
                <Text>Danh mục: {item.category}</Text>
                <Text>Số lượng: {item.stock}</Text>
                <Button title="Sửa" onPress={() => setEditingProduct(item)} />
                <Button
                  title="Xóa"
                  onPress={() => handleDeleteProduct(item._id)}
                />
              </View>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}
