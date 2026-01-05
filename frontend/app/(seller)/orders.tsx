import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { orderService } from "@/services/order-service";
import { Order } from "@/types/order";

export default function SellerOrdersScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  useEffect(() => {
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      const data = await orderService.getSellerOrders();
      setOrders(data);
    } catch (error) {
      console.error("Error loading orders:", error);
      Alert.alert("Lỗi", "Không thể tải đơn hàng");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      await orderService.updateStatus(orderId, newStatus);
      loadOrders();
      Alert.alert("Thành công", "Đã cập nhật trạng thái đơn hàng");
    } catch (error: any) {
      Alert.alert("Lỗi", error.message);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#FFA500";
      case "confirmed":
        return "#4169E1";
      case "shipping":
        return "#9370DB";
      case "delivered":
        return "#32CD32";
      case "cancelled":
        return "#DC143C";
      default:
        return "#808080";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Chờ xác nhận";
      case "confirmed":
        return "Đã xác nhận";
      case "shipping":
        return "Đang giao";
      case "delivered":
        return "Đã giao";
      case "cancelled":
        return "Đã hủy";
      default:
        return status;
    }
  };

  const filteredOrders = orders.filter((order) =>
    filterStatus === "all" ? true : order.status === filterStatus
  );

  const renderOrderItem = ({ item }: { item: Order }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <Text style={styles.orderId}>#{item.id?.slice(0, 8)}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) },
          ]}
        >
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>

      <View style={styles.orderInfo}>
        <Text style={styles.customerName}>
          Khách hàng: {item.shippingAddress?.fullName || "N/A"}
        </Text>
        <Text style={styles.orderDate}>
          Ngày đặt: {new Date(item.createdAt || "").toLocaleDateString("vi-VN")}
        </Text>
        <Text style={styles.totalAmount}>
          Tổng tiền: {item.totalAmount?.toLocaleString("vi-VN")} ₫
        </Text>
      </View>

      <View style={styles.orderItems}>
        <Text style={styles.itemsTitle}>Sản phẩm:</Text>
        {item.items?.map((orderItem, index) => (
          <Text key={index} style={styles.itemText}>
            • {orderItem.product?.name || "N/A"} x {orderItem.quantity}
          </Text>
        ))}
      </View>

      {item.status === "pending" && (
        <View style={styles.orderActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.confirmButton]}
            onPress={() => handleUpdateStatus(item.id!, "confirmed")}
          >
            <Text style={styles.actionButtonText}>Xác nhận</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() => handleUpdateStatus(item.id!, "cancelled")}
          >
            <Text style={styles.actionButtonText}>Hủy</Text>
          </TouchableOpacity>
        </View>
      )}

      {item.status === "confirmed" && (
        <TouchableOpacity
          style={[styles.actionButton, styles.shipButton]}
          onPress={() => handleUpdateStatus(item.id!, "shipping")}
        >
          <Text style={styles.actionButtonText}>Bắt đầu giao hàng</Text>
        </TouchableOpacity>
      )}

      {item.status === "shipping" && (
        <TouchableOpacity
          style={[styles.actionButton, styles.deliverButton]}
          onPress={() => handleUpdateStatus(item.id!, "delivered")}
        >
          <Text style={styles.actionButtonText}>Đã giao hàng</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quản lý đơn hàng</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
      >
        {[
          "all",
          "pending",
          "confirmed",
          "shipping",
          "delivered",
          "cancelled",
        ].map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterButton,
              filterStatus === status && styles.filterButtonActive,
            ]}
            onPress={() => setFilterStatus(status)}
          >
            <Text
              style={[
                styles.filterButtonText,
                filterStatus === status && styles.filterButtonTextActive,
              ]}
            >
              {status === "all" ? "Tất cả" : getStatusText(status)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredOrders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item.id || Math.random().toString()}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Chưa có đơn hàng nào</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    padding: 16,
    backgroundColor: "#FFF",
  },
  filterContainer: {
    backgroundColor: "#FFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: "#FF6B6B",
  },
  filterButtonText: {
    color: "#333",
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: "#FFF",
  },
  listContainer: {
    padding: 16,
  },
  orderCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  orderId: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
  orderInfo: {
    marginBottom: 12,
  },
  customerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF6B6B",
  },
  orderItems: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  itemText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  orderActions: {
    flexDirection: "row",
    marginTop: 12,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  confirmButton: {
    backgroundColor: "#4CAF50",
  },
  cancelButton: {
    backgroundColor: "#F44336",
  },
  shipButton: {
    backgroundColor: "#2196F3",
    marginTop: 12,
  },
  deliverButton: {
    backgroundColor: "#4CAF50",
    marginTop: 12,
  },
  actionButtonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
});
