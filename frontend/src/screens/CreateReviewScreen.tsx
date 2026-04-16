import React, { useContext, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { reviewService } from '../services/api';

export default function CreateReviewScreen({ route, navigation }: any) {
  const product = route?.params?.product;
  const { token } = useContext(AuthContext);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const productId = useMemo(() => {
    const id = product?._id || product?.id;
    return id ? String(id) : '';
  }, [product]);

  const submitReview = async () => {
    if (!token) {
      Alert.alert('Lỗi', 'Bạn cần đăng nhập để đánh giá sản phẩm');
      return;
    }

    if (!productId) {
      Alert.alert('Lỗi', 'Không tìm thấy sản phẩm để đánh giá');
      return;
    }

    if (!comment.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập nhận xét');
      return;
    }

    setSubmitting(true);
    try {
      await reviewService.createReview(
        {
          productId,
          rating,
          comment: comment.trim(),
        },
        token,
      );

      Alert.alert('Thành công', 'Đánh giá của bạn đã được gửi', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Lỗi', error?.message || 'Không thể gửi đánh giá');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Viết đánh giá</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.productName}>{product?.name || 'Sản phẩm'}</Text>
        <Text style={styles.label}>Bạn chấm mấy sao?</Text>

        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map(star => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Text style={[styles.star, star <= rating && styles.starActive]}>
                ★
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Nhận xét của bạn</Text>
        <TextInput
          style={styles.input}
          multiline
          numberOfLines={5}
          placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
          value={comment}
          onChangeText={setComment}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
          onPress={submitReview}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Gửi đánh giá</Text>
          )}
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
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  content: {
    margin: 12,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  starRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  star: {
    fontSize: 36,
    color: '#ccc',
    marginRight: 6,
  },
  starActive: {
    color: '#f5b301',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    minHeight: 120,
    fontSize: 14,
    color: '#333',
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  submitButton: {
    backgroundColor: '#0066cc',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
