import React, { useContext, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { BASE_URL } from '../services/api';
import { AuthContext } from '../context/AuthContext';

type UserRole = 'buyer' | 'seller' | 'manager' | 'admin';

interface User {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  role: UserRole;
  isActive: boolean;
}

const roleOptions: UserRole[] = ['buyer', 'seller', 'manager', 'admin'];

export default function ManagerUserScreen() {
  const { token, user } = useContext(AuthContext);
  const [users, setUsers] = useState<User[]>([]);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  const authHeaders = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  useEffect(() => {
    if (!token) return;
    fetchUsers();
  }, [token]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${BASE_URL}/manager/users`, {
        headers: authHeaders,
      });

      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.message || 'Không thể tải danh sách người dùng');
      }

      setUsers(Array.isArray(json) ? json : []);
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveUser = async () => {
    if (!editingUser) return;

    try {
      const res = await fetch(`${BASE_URL}/manager/users/${editingUser._id}`, {
        method: 'PUT',
        headers: authHeaders,
        body: JSON.stringify(editingUser),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.message || 'Không thể cập nhật người dùng');
      }

      setEditingUser(null);
      fetchUsers();
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Không thể cập nhật người dùng');
    }
  };

  const handleDeleteUser = (id: string) => {
    Alert.alert('Xóa người dùng', 'Bạn có chắc chắn muốn xóa tài khoản này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await fetch(`${BASE_URL}/manager/users/${id}`, {
              method: 'DELETE',
              headers: authHeaders,
            });

            if (!res.ok) {
              throw new Error('Không thể xóa người dùng');
            }

            fetchUsers();
          } catch (error: any) {
            Alert.alert('Lỗi', error?.message || 'Không thể xóa người dùng');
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
      <Text style={styles.title}>Quản lý người dùng</Text>
      <FlatList
        data={users}
        keyExtractor={item => item._id}
        refreshing={loading}
        onRefresh={fetchUsers}
        renderItem={({ item }) => {
          const isEditing = editingUser?._id === item._id;

          return (
            <View style={styles.userCard}>
              {isEditing ? (
                <>
                  <TextInput
                    style={styles.input}
                    value={editingUser.fullName}
                    onChangeText={fullName =>
                      setEditingUser(prev => (prev ? { ...prev, fullName } : prev))
                    }
                    placeholder="Họ tên"
                  />
                  <TextInput
                    style={styles.input}
                    value={editingUser.email}
                    onChangeText={email =>
                      setEditingUser(prev => (prev ? { ...prev, email } : prev))
                    }
                    placeholder="Email"
                  />
                  <TextInput
                    style={styles.input}
                    value={editingUser.phone || ''}
                    onChangeText={phone =>
                      setEditingUser(prev => (prev ? { ...prev, phone } : prev))
                    }
                    placeholder="Số điện thoại"
                  />
                  <TextInput
                    style={styles.input}
                    value={editingUser.address || ''}
                    onChangeText={address =>
                      setEditingUser(prev => (prev ? { ...prev, address } : prev))
                    }
                    placeholder="Địa chỉ"
                  />
                  <View style={styles.pickerBox}>
                    <Picker
                      selectedValue={editingUser.role}
                      onValueChange={role =>
                        setEditingUser(prev =>
                          prev ? { ...prev, role: role as UserRole } : prev,
                        )
                      }
                    >
                      {roleOptions.map(role => (
                        <Picker.Item key={role} label={role} value={role} />
                      ))}
                    </Picker>
                  </View>
                  <View style={styles.switchRow}>
                    <Text style={styles.switchLabel}>Kích hoạt tài khoản</Text>
                    <Switch
                      value={editingUser.isActive}
                      onValueChange={isActive =>
                        setEditingUser(prev => (prev ? { ...prev, isActive } : prev))
                      }
                    />
                  </View>
                  <View style={styles.actionRow}>
                    <Button title="Lưu" onPress={handleSaveUser} />
                    <Button
                      title="Hủy"
                      color="#6b7280"
                      onPress={() => setEditingUser(null)}
                    />
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.userName}>{item.fullName}</Text>
                  <Text style={styles.metaText}>Email: {item.email}</Text>
                  <Text style={styles.metaText}>Role: {item.role}</Text>
                  <Text style={styles.metaText}>
                    Trạng thái: {item.isActive ? 'Đang hoạt động' : 'Đã khóa'}
                  </Text>
                  {item.phone ? <Text style={styles.metaText}>SĐT: {item.phone}</Text> : null}
                  {item.address ? (
                    <Text style={styles.metaText}>Địa chỉ: {item.address}</Text>
                  ) : null}

                  <View style={styles.actionRow}>
                    <Button title="Sửa" onPress={() => setEditingUser(item)} />
                    <Button
                      title="Xóa"
                      color="#dc2626"
                      onPress={() => handleDeleteUser(item._id)}
                    />
                  </View>
                </>
              )}
            </View>
          );
        }}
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
  userCard: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginBottom: 12,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  userName: {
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  switchLabel: {
    color: '#111827',
    fontWeight: '600',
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
