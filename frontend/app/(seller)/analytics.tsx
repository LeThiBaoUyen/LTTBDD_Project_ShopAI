import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { useAuth } from "@/contexts/auth-context";
import { analyticsService } from "@/services/api-client";

const { width } = Dimensions.get("window");

export default function SellerAnalyticsScreen() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      const data = await analyticsService.getDashboard(period);
      setAnalytics(data);
    } catch (error) {
      console.error("Error loading analytics:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FF6B6B" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Phân tích doanh số</Text>
        <View style={styles.periodSelector}>
          {(["week", "month", "year"] as const).map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.periodButton,
                period === p && styles.periodButtonActive,
              ]}
              onPress={() => setPeriod(p)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  period === p && styles.periodButtonTextActive,
                ]}
              >
                {p === "week" ? "Tuần" : p === "month" ? "Tháng" : "Năm"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Revenue Overview */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tổng quan doanh thu</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: "#FF6B6B" }]}>
            <Text style={styles.statValue}>
              {(analytics?.totalRevenue || 0).toLocaleString("vi-VN")} ₫
            </Text>
            <Text style={styles.statLabel}>Tổng doanh thu</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#4ECDC4" }]}>
            <Text style={styles.statValue}>{analytics?.totalOrders || 0}</Text>
            <Text style={styles.statLabel}>Tổng đơn hàng</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#45B7D1" }]}>
            <Text style={styles.statValue}>
              {(analytics?.averageOrderValue || 0).toLocaleString("vi-VN")} ₫
            </Text>
            <Text style={styles.statLabel}>Giá trị TB/đơn</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: "#FFA07A" }]}>
            <Text style={styles.statValue}>
              {analytics?.totalCustomers || 0}
            </Text>
            <Text style={styles.statLabel}>Khách hàng</Text>
          </View>
        </View>
      </View>

      {/* Top Products */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sản phẩm bán chạy</Text>
        {analytics?.topProducts?.map((product: any, index: number) => (
          <View key={index} style={styles.productRow}>
            <View style={styles.productRank}>
              <Text style={styles.rankText}>{index + 1}</Text>
            </View>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productStats}>
                Đã bán: {product.soldCount} • Doanh thu:{" "}
                {(product.revenue || 0).toLocaleString("vi-VN")} ₫
              </Text>
            </View>
            <View style={styles.productRating}>
              <Text style={styles.ratingText}>⭐ {product.rating}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Sales by Category */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Doanh số theo danh mục</Text>
        {analytics?.salesByCategory?.map((category: any, index: number) => (
          <View key={index} style={styles.categoryRow}>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>{category.name}</Text>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${category.percentage || 0}%`,
                      backgroundColor: getColorForIndex(index),
                    },
                  ]}
                />
              </View>
            </View>
            <View style={styles.categoryStats}>
              <Text style={styles.categoryRevenue}>
                {(category.revenue || 0).toLocaleString("vi-VN")} ₫
              </Text>
              <Text style={styles.categoryPercentage}>
                {category.percentage}%
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hoạt động gần đây</Text>
        {analytics?.recentActivity?.map((activity: any, index: number) => (
          <View key={index} style={styles.activityRow}>
            <View style={styles.activityIcon}>
              <Text style={styles.activityIconText}>
                {getActivityIcon(activity.type)}
              </Text>
            </View>
            <View style={styles.activityInfo}>
              <Text style={styles.activityText}>{activity.message}</Text>
              <Text style={styles.activityTime}>{activity.time}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Customer Insights */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin khách hàng</Text>
        <View style={styles.insightsGrid}>
          <View style={styles.insightCard}>
            <Text style={styles.insightValue}>
              {analytics?.customerInsights?.newCustomers || 0}
            </Text>
            <Text style={styles.insightLabel}>Khách hàng mới</Text>
          </View>
          <View style={styles.insightCard}>
            <Text style={styles.insightValue}>
              {analytics?.customerInsights?.returningCustomers || 0}
            </Text>
            <Text style={styles.insightLabel}>Khách quay lại</Text>
          </View>
          <View style={styles.insightCard}>
            <Text style={styles.insightValue}>
              {analytics?.customerInsights?.customerSatisfaction || 0}%
            </Text>
            <Text style={styles.insightLabel}>Hài lòng</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function getColorForIndex(index: number): string {
  const colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8"];
  return colors[index % colors.length];
}

function getActivityIcon(type: string): string {
  switch (type) {
    case "order":
      return "🛒";
    case "product":
      return "📦";
    case "review":
      return "⭐";
    case "customer":
      return "👤";
    default:
      return "📊";
  }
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
  header: {
    backgroundColor: "#FFF",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
  },
  periodSelector: {
    flexDirection: "row",
    gap: 8,
  },
  periodButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
  },
  periodButtonActive: {
    backgroundColor: "#FF6B6B",
  },
  periodButtonText: {
    color: "#333",
    fontWeight: "500",
  },
  periodButtonTextActive: {
    color: "#FFF",
  },
  section: {
    backgroundColor: "#FFF",
    marginTop: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#333",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    width: (width - 48) / 2,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#FFF",
    opacity: 0.9,
  },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  productRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FF6B6B",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  rankText: {
    color: "#FFF",
    fontWeight: "bold",
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  productStats: {
    fontSize: 12,
    color: "#666",
  },
  productRating: {
    marginLeft: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "600",
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  categoryInfo: {
    flex: 1,
    marginRight: 16,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: "#F0F0F0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  categoryStats: {
    alignItems: "flex-end",
  },
  categoryRevenue: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  categoryPercentage: {
    fontSize: 12,
    color: "#666",
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityIconText: {
    fontSize: 20,
  },
  activityInfo: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: "#999",
  },
  insightsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  insightCard: {
    flex: 1,
    alignItems: "center",
    padding: 16,
    backgroundColor: "#F8F8F8",
    borderRadius: 12,
    marginHorizontal: 4,
  },
  insightValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FF6B6B",
    marginBottom: 4,
  },
  insightLabel: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
});
