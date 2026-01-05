import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "../../contexts/auth-context";
import { useRouter } from "expo-router";
import { UserRole } from "../../types/user";

export default function RegisterScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.BUYER);
  const [shopName, setShopName] = useState("");
  const [shopDescription, setShopDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleRegister = async () => {
    if (!email || !password || !fullName) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin bắt buộc");
      return;
    }

    if (role === UserRole.SELLER && !shopName) {
      Alert.alert("Lỗi", "Người bán phải nhập tên cửa hàng");
      return;
    }

    setIsLoading(true);
    try {
      await register({
        email,
        password,
        fullName,
        phone,
        role,
        shopName: role === UserRole.SELLER ? shopName : undefined,
        shopDescription: role === UserRole.SELLER ? shopDescription : undefined,
      });

      Alert.alert("Thành công", "Đăng ký thành công!", [
        {
          text: "OK",
          onPress: () => {
            if (role === "seller") {
              router.replace("/(seller)");
            } else {
              router.replace("/(tabs)");
            }
          },
        },
      ]);
    } catch (error: any) {
      const errorMsg = error.message || "Đăng ký thất bại";

      // Xử lý lỗi email đã tồn tại (409 Conflict)
      if (
        errorMsg.toLowerCase().includes("already") ||
        errorMsg.includes("exist")
      ) {
        Alert.alert(
          "❌ Email đã được sử dụng",
          "Email này đã được đăng ký. Vui lòng:\n• Sử dụng email khác\n• Hoặc đăng nhập nếu đây là tài khoản của bạn",
          [
            { text: "Thử email khác", style: "cancel" },
            {
              text: "Đi tới Đăng nhập",
              onPress: () => router.push("/(auth)/login"),
            },
          ]
        );
      } else {
        Alert.alert("Đăng ký thất bại", errorMsg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>Đăng Ký</Text>
        <Text style={styles.subtitle}>Tạo tài khoản mới</Text>

        <TextInput
          style={styles.input}
          placeholder="Họ và tên *"
          value={fullName}
          onChangeText={setFullName}
          editable={!isLoading}
        />

        <TextInput
          style={styles.input}
          placeholder="Email *"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!isLoading}
        />

        <TextInput
          style={styles.input}
          placeholder="Mật khẩu *"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!isLoading}
        />

        <TextInput
          style={styles.input}
          placeholder="Số điện thoại"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          editable={!isLoading}
        />

        <View style={styles.pickerContainer}>
          <Text style={styles.label}>Vai trò *</Text>
          <Picker
            selectedValue={role}
            onValueChange={(value: UserRole) => setRole(value)}
            enabled={!isLoading}
            style={styles.picker}
          >
            <Picker.Item label="🛒 Người mua" value={UserRole.BUYER} />
            <Picker.Item label="🏪 Người bán" value={UserRole.SELLER} />
          </Picker>
        </View>

        {role === UserRole.SELLER && (
          <>
            <TextInput
              style={styles.input}
              placeholder="Tên cửa hàng *"
              value={shopName}
              onChangeText={setShopName}
              editable={!isLoading}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Mô tả cửa hàng"
              value={shopDescription}
              onChangeText={setShopDescription}
              multiline
              numberOfLines={4}
              editable={!isLoading}
            />
          </>
        )}

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Đăng Ký</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()} disabled={isLoading}>
          <Text style={styles.linkText}>
            Đã có tài khoản? <Text style={styles.linkBold}>Đăng nhập</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
    paddingVertical: 40,
  },
  formContainer: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 24,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: "#f9f9f9",
  },
  label: {
    fontSize: 12,
    color: "#666",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  picker: {
    height: 50,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: "#ccc",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  linkText: {
    textAlign: "center",
    color: "#666",
    fontSize: 14,
  },
  linkBold: {
    color: "#007AFF",
    fontWeight: "600",
  },
});
