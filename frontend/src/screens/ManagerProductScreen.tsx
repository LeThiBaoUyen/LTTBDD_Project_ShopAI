import React, { useContext, useEffect, useState } from 'react';
import { Picker } from '@react-native-picker/picker';
import {
  Alert,
  Button,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BASE_URL } from '../services/api';
import { AuthContext } from '../context/AuthContext';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  images?: string[];
  availableSizes?: string[];
  availableColors?: string[];
}

interface ProductForm {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
  imagesCsv: string;
  sizesCsv: string;
  colorsCsv: string;
}

const initialForm: ProductForm = {
  name: '',
  description: '',
  price: '',
  category: '',
  stock: '',
  imagesCsv: '',
  sizesCsv: '',
  colorsCsv: '',
};

const toArray = (value: string) =>
  value
    .split(',')
    .map(v => v.trim())
    .filter(Boolean);

const toForm = (product: Product): ProductForm => ({
  name: product.name,
  description: product.description,
  price: String(product.price),
  category: product.category,
  stock: String(product.stock),
  imagesCsv: (product.images || []).join(', '),
  sizesCsv: (product.availableSizes || []).join(', '),
  colorsCsv: (product.availableColors || []).join(', '),
});

export default function ManagerProductScreen() {
  const { token, user } = useContext(AuthContext);
  const [categories, setCategories] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [createForm, setCreateForm] = useState<ProductForm>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ProductForm>(initialForm);
  const [loading, setLoading] = useState(false);

  const authHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  useEffect(() => {
    if (!token) return;
    loadCategories();
    loadProducts();
  }, [token]);

  const loadCategories = async () => {
    try {
      const res = await fetch(`${BASE_URL}/products/categories`);
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (_error) {
      setCategories([]);
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/manager/products`, {
        headers: authHeaders,
      });

      if (!res.ok) {
        throw new Error('Không thể tải danh sách sản phẩm');
      }

      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Không thể tải danh sách sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const buildPayload = (form: ProductForm) => ({
    name: form.name.trim(),
    description: form.description.trim(),
    price: Number(form.price),
    category: form.category.trim(),
    stock: Number(form.stock),
    images: toArray(form.imagesCsv),
    availableSizes: toArray(form.sizesCsv),
    availableColors: toArray(form.colorsCsv),
  });

  const validateForm = (form: ProductForm) => {
    if (!form.name.trim() || !form.description.trim() || !form.category.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên, mô tả và danh mục.');
      return false;
    }

    if (!form.price || Number(form.price) < 0 || Number.isNaN(Number(form.price))) {
      Alert.alert('Giá không hợp lệ', 'Giá phải là số lớn hơn hoặc bằng 0.');
      return false;
    }

    if (!form.stock || Number(form.stock) < 0 || Number.isNaN(Number(form.stock))) {
      Alert.alert('Tồn kho không hợp lệ', 'Tồn kho phải là số lớn hơn hoặc bằng 0.');
      return false;
    }

    return true;
  };

  const handleCreate = async () => {
    if (!validateForm(createForm)) return;

    try {
      const res = await fetch(`${BASE_URL}/manager/products`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(buildPayload(createForm)),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.message || 'Không thể thêm sản phẩm');
      }

      setCreateForm(initialForm);
      loadProducts();
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Không thể thêm sản phẩm');
    }
  };

  const startEdit = (product: Product) => {
    setEditingId(product._id);
    setEditForm(toForm(product));
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    if (!validateForm(editForm)) return;

    try {
      const res = await fetch(`${BASE_URL}/manager/products/${editingId}`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(buildPayload(editForm)),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.message || 'Không thể cập nhật sản phẩm');
      }

      setEditingId(null);
      setEditForm(initialForm);
      loadProducts();
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Không thể cập nhật sản phẩm');
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Xóa sản phẩm', 'Bạn có chắc muốn xóa sản phẩm này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await fetch(`${BASE_URL}/manager/products/${id}`, {
              method: 'DELETE',
              headers: authHeaders,
            });

            if (!res.ok) {
              throw new Error('Không thể xóa sản phẩm');
            }

            loadProducts();
          } catch (error: any) {
            Alert.alert('Lỗi', error?.message || 'Không thể xóa sản phẩm');
          }
        },
      },
    ]);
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
      <FlatList
        data={products}
        keyExtractor={item => item._id}
        refreshing={loading}
        onRefresh={loadProducts}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Quản lý sản phẩm</Text>
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Thêm sản phẩm mới</Text>
              <TextInput
                style={styles.input}
                placeholder="Tên sản phẩm"
                value={createForm.name}
                onChangeText={name => setCreateForm(prev => ({ ...prev, name }))}
              />
              <TextInput
                style={styles.input}
                placeholder="Mô tả"
                value={createForm.description}
                onChangeText={description =>
                  setCreateForm(prev => ({ ...prev, description }))
                }
              />
              <TextInput
                style={styles.input}
                placeholder="Giá"
                keyboardType="numeric"
                value={createForm.price}
                onChangeText={price => setCreateForm(prev => ({ ...prev, price }))}
              />
              <View style={styles.pickerBox}>
                <Picker
                  selectedValue={createForm.category}
                  onValueChange={category =>
                    setCreateForm(prev => ({ ...prev, category }))
                  }
                >
                  <Picker.Item label="Chọn danh mục" value="" />
                  {categories.map(category => (
                    <Picker.Item key={category} label={category} value={category} />
                  ))}
                </Picker>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Tồn kho"
                keyboardType="numeric"
                value={createForm.stock}
                onChangeText={stock => setCreateForm(prev => ({ ...prev, stock }))}
              />
              <TextInput
                style={styles.input}
                placeholder="Link ảnh (phân tách dấu phẩy)"
                value={createForm.imagesCsv}
                onChangeText={imagesCsv =>
                  setCreateForm(prev => ({ ...prev, imagesCsv }))
                }
              />
              <TextInput
                style={styles.input}
                placeholder="Size (VD: S, M, L)"
                value={createForm.sizesCsv}
                onChangeText={sizesCsv => setCreateForm(prev => ({ ...prev, sizesCsv }))}
              />
              <TextInput
                style={styles.input}
                placeholder="Màu (VD: Đen, Trắng)"
                value={createForm.colorsCsv}
                onChangeText={colorsCsv =>
                  setCreateForm(prev => ({ ...prev, colorsCsv }))
                }
              />
              <Button title="Thêm sản phẩm" onPress={handleCreate} />
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const isEditing = editingId === item._id;
          const form = isEditing ? editForm : toForm(item);

          return (
            <View style={styles.productCard}>
              <Text style={styles.productName}>{item.name}</Text>
              {!isEditing && (
                <>
                  <Text style={styles.metaText}>Giá: {item.price.toLocaleString()} VND</Text>
                  <Text style={styles.metaText}>Danh mục: {item.category}</Text>
                  <Text style={styles.metaText}>Tồn kho: {item.stock}</Text>
                  <Text style={styles.metaText}>
                    Size: {(item.availableSizes || []).join(', ') || 'Không có'}
                  </Text>
                  <Text style={styles.metaText}>
                    Màu: {(item.availableColors || []).join(', ') || 'Không có'}
                  </Text>
                </>
              )}

              {isEditing && (
                <View style={styles.editBox}>
                  <TextInput
                    style={styles.input}
                    value={form.name}
                    onChangeText={name => setEditForm(prev => ({ ...prev, name }))}
                  />
                  <TextInput
                    style={styles.input}
                    value={form.description}
                    onChangeText={description =>
                      setEditForm(prev => ({ ...prev, description }))
                    }
                  />
                  <TextInput
                    style={styles.input}
                    value={form.price}
                    keyboardType="numeric"
                    onChangeText={price => setEditForm(prev => ({ ...prev, price }))}
                  />
                  <TextInput
                    style={styles.input}
                    value={form.category}
                    onChangeText={category => setEditForm(prev => ({ ...prev, category }))}
                  />
                  <TextInput
                    style={styles.input}
                    value={form.stock}
                    keyboardType="numeric"
                    onChangeText={stock => setEditForm(prev => ({ ...prev, stock }))}
                  />
                  <TextInput
                    style={styles.input}
                    value={form.imagesCsv}
                    onChangeText={imagesCsv =>
                      setEditForm(prev => ({ ...prev, imagesCsv }))
                    }
                  />
                  <TextInput
                    style={styles.input}
                    value={form.sizesCsv}
                    onChangeText={sizesCsv =>
                      setEditForm(prev => ({ ...prev, sizesCsv }))
                    }
                  />
                  <TextInput
                    style={styles.input}
                    value={form.colorsCsv}
                    onChangeText={colorsCsv =>
                      setEditForm(prev => ({ ...prev, colorsCsv }))
                    }
                  />
                </View>
              )}

              <View style={styles.actionRow}>
                {isEditing ? (
                  <>
                    <Button title="Lưu" onPress={handleUpdate} />
                    <Button
                      title="Hủy"
                      color="#6b7280"
                      onPress={() => setEditingId(null)}
                    />
                  </>
                ) : (
                  <>
                    <Button title="Sửa" onPress={() => startEdit(item)} />
                    <Button
                      title="Xóa"
                      color="#dc2626"
                      onPress={() => handleDelete(item._id)}
                    />
                  </>
                )}
              </View>
            </View>
          );
        }}
        ListFooterComponent={<View style={{ height: 24 }} />}
      />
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
  formCard: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 14,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
    color: '#1f2937',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  pickerBox: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  productCard: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  metaText: {
    fontSize: 13,
    color: '#374151',
    marginBottom: 3,
  },
  editBox: {
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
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
