import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/contexts/auth-context";
import { productService } from "@/services/product-service";

export default function AddProductScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddProduct = async () => {
    // Validation
    if (
      !formData.name ||
      !formData.description ||
      !formData.price ||
      !formData.category ||
      !formData.stock
    ) {
      Alert.alert("Lỗi", "Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      Alert.alert("Lỗi", "Giá phải là số dương");
      return;
    }

    if (isNaN(Number(formData.stock)) || Number(formData.stock) < 0) {
      Alert.alert("Lỗi", "Kho hàng phải là số không âm");
      return;
    }

    setIsLoading(true);

    try {
      await productService.create({
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        category: formData.category,
        stock: Number(formData.stock),
        images: [],
      });

      Alert.alert("Thành công", "Sản phẩm đã được thêm", [
        {
          text: "OK",
          onPress: () => {
            setFormData({
              name: "",
              description: "",
              price: "",
              category: "",
              stock: "",
            });
            router.back();
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert("Lỗi", error.message || "Không thể thêm sản phẩm");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Thêm Sản Phẩm Mới</Text>

        <View style={styles.form}>
          {/* Tên sản phẩm */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Tên sản phẩm *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập tên sản phẩm"
              value={formData.name}
              onChangeText={(value) => handleInputChange("name", value)}
              editable={!isLoading}
            />
          </View>

          {/* Mô tả */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Mô tả *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Nhập mô tả sản phẩm"
              value={formData.description}
              onChangeText={(value) => handleInputChange("description", value)}
              multiline
              numberOfLines={4}
              editable={!isLoading}
            />
          </View>

          {/* Giá */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Giá (đ) *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập giá sản phẩm"
              value={formData.price}
              onChangeText={(value) => handleInputChange("price", value)}
              keyboardType="numeric"
              editable={!isLoading}
            />
          </View>

          {/* Danh mục */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Danh mục *</Text>
            <TextInput
              style={styles.input}
              placeholder="VD: Áo thun, Quần jean, Giày dép..."
              value={formData.category}
              onChangeText={(value) => handleInputChange("category", value)}
              editable={!isLoading}
            />
          </View>

          {/* Kho hàng */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Số lượng kho *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập số lượng"
              value={formData.stock}
              onChangeText={(value) => handleInputChange("stock", value)}
              keyboardType="numeric"
              editable={!isLoading}
            />
          </View>

          {/* Buttons */}
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => router.back()}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>Hủy</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.submitButton]}
              onPress={handleAddProduct}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Thêm Sản Phẩm</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
  form: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },
  formGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#333",
    backgroundColor: "#fafafa",
  },
  textArea: {
    textAlignVertical: "top",
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 12,
    marginTop: 24,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#f0f0f0",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  submitButton: {
    backgroundColor: "#FF6B6B",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
});
