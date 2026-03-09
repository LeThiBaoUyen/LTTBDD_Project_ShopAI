import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { BASE_URL } from '../services/api';

export default function EmailVerificationScreen({ route, navigation }: any) {
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const { token } = route.params || {};

  useEffect(() => {
    if (token) {
      verifyEmail();
    } else {
      setVerifying(false);
      setError('Token không hợp lệ');
    }
  }, [token]);

  const verifyEmail = async () => {
    try {
      const response = await fetch(`${BASE_URL}/auth/verify-email?token=${token}`);
      const json = await response.json();

      if (!response.ok) {
        throw new Error(json?.message || 'Xác thực thất bại');
      }

      setVerified(true);
      setError('');
    } catch (err: any) {
      setError(err?.message || 'Xác thực email thất bại');
      setVerified(false);
    } finally {
      setVerifying(false);
    }
  };

  const handleGoToLogin = () => {
    navigation.navigate('Login');
  };

  if (verifying) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.title}>Đang xác thực email...</Text>
          <Text style={styles.subtitle}>Vui lòng đợi trong giây lát</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (verified) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.successIcon}>✓</Text>
          <Text style={styles.title}>Xác thực thành công!</Text>
          <Text style={styles.subtitle}>
            Email của bạn đã được xác thực. Bạn có thể đăng nhập ngay bây giờ.
          </Text>
          <TouchableOpacity style={styles.button} onPress={handleGoToLogin}>
            <Text style={styles.buttonText}>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.errorIcon}>✕</Text>
        <Text style={styles.title}>Xác thực thất bại</Text>
        <Text style={styles.subtitle}>{error}</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.buttonText}>Quay lại đăng ký</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  successIcon: {
    fontSize: 80,
    color: '#4CAF50',
    marginBottom: 20,
  },
  errorIcon: {
    fontSize: 80,
    color: '#f44336',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  button: {
    backgroundColor: '#0066cc',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
