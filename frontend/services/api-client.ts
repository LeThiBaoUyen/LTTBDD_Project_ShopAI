import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://localhost:3000"; // Change to your backend URL

export class ApiClient {
  private static instance: ApiClient;

  private constructor() {}

  static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem("access_token");
  }

  async setToken(token: string): Promise<void> {
    await AsyncStorage.setItem("access_token", token);
  }

  async removeToken(): Promise<void> {
    await AsyncStorage.removeItem("access_token");
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = await this.getToken();

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: "Request failed" }));
      throw new Error(error.message || "Request failed");
    }

    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "GET" });
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async patch<T>(endpoint: string, data: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: "DELETE" });
  }
}

export const apiClient = ApiClient.getInstance();

// Analytics Service
export const analyticsService = {
  getDashboard: async (period: "week" | "month" | "year" = "month") => {
    try {
      const response = await apiClient.get<any>(
        `/analytics/dashboard?period=${period}`
      );
      return response;
    } catch (error) {
      // Mock data for development
      return {
        totalRevenue: 15000000,
        totalOrders: 125,
        averageOrderValue: 120000,
        totalCustomers: 89,
        topProducts: [
          {
            name: "Áo hoodie nam - Xám",
            soldCount: 55,
            revenue: 16445000,
            rating: 4.9,
          },
          {
            name: "Quần jean nam - Xanh đậm",
            soldCount: 45,
            revenue: 11205000,
            rating: 4.8,
          },
          {
            name: "Áo sơ mi nam - Trắng",
            soldCount: 35,
            revenue: 6965000,
            rating: 4.7,
          },
        ],
        salesByCategory: [
          { name: "Áo", revenue: 8500000, percentage: 45 },
          { name: "Quần", revenue: 4500000, percentage: 30 },
          { name: "Phụ kiện", revenue: 2000000, percentage: 25 },
        ],
        recentActivity: [
          {
            type: "order",
            message: "Đơn hàng mới #12345",
            time: "5 phút trước",
          },
          {
            type: "product",
            message: "Sản phẩm mới được thêm",
            time: "1 giờ trước",
          },
          {
            type: "review",
            message: "Đánh giá mới 5 sao",
            time: "2 giờ trước",
          },
        ],
        customerInsights: {
          newCustomers: 23,
          returningCustomers: 66,
          customerSatisfaction: 94,
        },
      };
    }
  },
};
