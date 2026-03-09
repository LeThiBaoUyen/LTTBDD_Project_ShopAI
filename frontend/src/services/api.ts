import { Platform } from 'react-native';
import { Product } from '../types';

// Use emulator-safe default; override with your LAN IP if testing on device
const DEFAULT_API_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

// Replace this with your machine IP when running on a physical device
const API_URL = process.env.API_URL || DEFAULT_API_URL;
// If the hardcoded IP is removed, fallback to defaults
const RESOLVED_API_URL = API_URL || DEFAULT_API_URL;

// Sửa BASE_URL cho Android emulator
export const BASE_URL = 'http://10.0.2.2:3000';

const normalizeProduct = (item: any): Product => ({
  id: item?.id?.toString() || item?._id?.toString() || '',
  _id: item?._id,
  name: item?.name ?? '',
  description: item?.description ?? '',
  price: Number(item?.price ?? 0),
  image:
    item?.image ||
    (item?.images?.length ? item.images[0] : '') ||
    'https://via.placeholder.com/300?text=No+Image',
  images: item?.images ?? [],
  availableSizes: item?.availableSizes ?? [],
  availableColors: item?.availableColors ?? [],
  category: item?.category ?? 'Khác',
  stock: Number(item?.stock ?? 0),
  rating: Number(item?.rating ?? 0),
  reviews: Number(item?.reviewCount ?? item?.reviews ?? 0),
  seller: item?.seller ?? 'Người bán',
  sellerId: item?.sellerId?.toString(),
});

export const productService = {
  // Lấy danh sách sản phẩm
  async getProducts(query?: string, category?: string) {
    try {
      let url = `${RESOLVED_API_URL}/products`;
      const params = new URLSearchParams();

      if (query) params.append('search', query);
      if (category) params.append('category', category);

      const queryString = params.toString();
      if (queryString) url += `?${queryString}`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const raw = await response.json();
      if (!raw) return [];
      if (Array.isArray(raw)) {
        return raw
          .filter(Boolean)
          .map(normalizeProduct)
          .filter(p => p.id || p._id);
      }
      // Some backends might wrap data
      if (Array.isArray(raw?.data)) {
        return raw.data
          .filter(Boolean)
          .map(normalizeProduct)
          .filter(p => p.id || p._id);
      }
      return [];
    } catch (error) {
      console.error('Error fetching products:', error);
      console.warn(
        `Failed to connect to ${RESOLVED_API_URL}/products - Is the backend running?`,
      );
      return [];
    }
  },

  // Lấy chi tiết sản phẩm
  async getProduct(id: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/products/${id}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const raw = await response.json();
      return raw ? normalizeProduct(raw) : null;
    } catch (error) {
      console.error('Error fetching product:', error);
      console.warn(
        `Failed to connect to ${RESOLVED_API_URL}/products/${id} - Is the backend running?`,
      );
      return null;
    }
  },

  // Tìm kiếm sản phẩm
  async searchProducts(query: string) {
    return this.getProducts(query);
  },
};

export const aiService = {
  // Chat với AI
  async chat(query: string): Promise<string> {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      return data.response || '';
    } catch (error) {
      console.error('Error chatting with AI:', error);
      return 'Xin lỗi, không thể kết nối với AI';
    }
  },

  // Gợi ý sản phẩm
  async recommend(budget?: number, category?: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/ai/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ budget, category }),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return [];
    }
  },
};

export const orderService = {
  // Tạo đơn hàng từ checkout
  async createOrder(orderData: any, token?: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(orderData),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error creating order:', error);
      return null;
    }
  },

  // Lấy tất cả đơn hàng
  async getAllOrders(token?: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/orders`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching all orders:', error);
      return [];
    }
  },

  // Lấy đơn hàng của người dùng
  async getMyOrders(token?: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/orders/my-orders`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching orders:', error);
      return [];
    }
  },

  // Lấy chi tiết đơn hàng
  async getOrderDetail(orderId: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/orders/${orderId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching order detail:', error);
      return null;
    }
  },
};
