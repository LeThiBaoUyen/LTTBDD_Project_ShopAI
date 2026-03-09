import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Button,
  TextInput,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from 'react-native';

interface User {
  _id: string;
  fullName: string;
  email: string;
}
import { BASE_URL } from '../services/api';

export default function ManagerUserScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${BASE_URL}/manager/users`, { method: 'GET' });
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể tải user');
    }
  };

  const handleEditUser = async () => {
    if (!editingUser) return;
    try {
      const res = await fetch(`${BASE_URL}/manager/users/${editingUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingUser),
      });
      if (!res.ok) throw new Error('Sửa thất bại');
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể sửa user');
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      const res = await fetch(`${BASE_URL}/manager/users/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Xóa thất bại');
      fetchUsers();
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể xóa user');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView>
        <Text style={styles.title}>Quản lý tài khoản user</Text>
        <FlatList
          data={users}
          keyExtractor={(item: User) => item._id}
          renderItem={({ item }: { item: User }) => (
            <View style={styles.userCard}>
              {editingUser && editingUser._id === item._id ? (
                <View>
                  <TextInput
                    value={editingUser.fullName}
                    onChangeText={v =>
                      setEditingUser(p => (p ? { ...p, fullName: v } : null))
                    }
                    style={styles.input}
                  />
                  <TextInput
                    value={editingUser.email}
                    onChangeText={v =>
                      setEditingUser(p => (p ? { ...p, email: v } : null))
                    }
                    style={styles.input}
                  />
                  <Button title="Lưu" onPress={handleEditUser} />
                  <Button title="Hủy" onPress={() => setEditingUser(null)} />
                </View>
              ) : (
                <View>
                  <Text style={styles.userName}>{item.fullName}</Text>
                  <Text>Email: {item.email}</Text>
                  <Button title="Sửa" onPress={() => setEditingUser(item)} />
                  <Button
                    title="Xóa"
                    onPress={() => handleDeleteUser(item._id)}
                  />
                </View>
              )}
            </View>
          )}
        />
      </ScrollView>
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
  userCard: {
    backgroundColor: '#fff',
    margin: 8,
    padding: 12,
    borderRadius: 8,
    elevation: 2,
  },
  userName: { fontSize: 16, fontWeight: 'bold' },
});
