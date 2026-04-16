import { Platform } from 'react-native';
import { Product } from '../types';

// Use emulator-safe default; override with your LAN IP if testing on device
const DEFAULT_API_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

// Replace this with your machine IP when running on a physical device
const API_URL = process.env.API_URL || DEFAULT_API_URL;
// If the hardcoded IP is removed, fallback to defaults
const RESOLVED_API_URL = API_URL || DEFAULT_API_URL;

const FALLBACK_IMAGE_URL = 'https://picsum.photos/seed/no-image/300/300';

const normalizeImageUrl = (url?: string): string => {
  if (!url || typeof url !== 'string') return '';

  const value = url.trim();
  if (!value) return '';

  // via.placeholder.com is deprecated and often fails to load in RN.
  if (value.includes('via.placeholder.com')) return '';

  if (/^https?:\/\//i.test(value)) return value;

  // Ensure inline image data has actual payload.
  if (value.startsWith('data:image/')) {
    return value.includes(',') ? value : '';
  }

  // Support relative asset URLs returned by backend (e.g. /uploads/x.jpg).
  if (value.startsWith('/')) {
    return `${RESOLVED_API_URL}${value}`;
  }

  if (value.startsWith('uploads/')) {
    return `${RESOLVED_API_URL}/${value}`;
  }

  return '';
};

// Sửa BASE_URL cho Android emulator
export const BASE_URL = 'http://10.0.2.2:3000';

const normalizeProduct = (item: any): Product => {
  const normalizedImages = (item?.images ?? [])
    .map((img: string) => normalizeImageUrl(img))
    .filter(Boolean);

  const image =
    normalizeImageUrl(item?.image) ||
    normalizedImages[0] ||
    FALLBACK_IMAGE_URL;

  return {
    id: item?.id?.toString() || item?._id?.toString() || '',
    _id: item?._id,
    name: item?.name ?? '',
    description: item?.description ?? '',
    price: Number(item?.price ?? 0),
    image,
    images: normalizedImages.length ? normalizedImages : [image],
    availableSizes: item?.availableSizes ?? [],
    availableColors: item?.availableColors ?? [],
    category: item?.category ?? 'Khác',
    stock: Number(item?.stock ?? 0),
    rating: Number(item?.rating ?? 0),
    reviews: Number(item?.reviewCount ?? item?.reviews ?? 0),
    seller: item?.seller ?? 'Người bán',
    sellerId: item?.sellerId?.toString(),
  };
};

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
      console.warn('Error fetching product:', error);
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
  getAuthHeaders(token?: string) {
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  },

  // Tạo đơn hàng từ checkout
  async createOrder(orderData: any, token?: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/orders`, {
        method: 'POST',
        headers: this.getAuthHeaders(token),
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
        headers: this.getAuthHeaders(token),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.warn('Error fetching all orders:', error);
      return [];
    }
  },

  // Lấy đơn hàng của người dùng
  async getMyOrders(token?: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/orders/my-orders`, {
        method: 'GET',
        headers: this.getAuthHeaders(token),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.warn('Error fetching buyer orders:', error);
      return [];
    }
  },

  async getSellerOrders(token?: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/orders/seller-orders`, {
        method: 'GET',
        headers: this.getAuthHeaders(token),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.warn('Error fetching seller orders:', error);
      return [];
    }
  },

  async getManagerOrders(token?: string) {
    try {
      const response = await fetch(
        `${RESOLVED_API_URL}/orders/manager-orders`,
        {
          method: 'GET',
          headers: this.getAuthHeaders(token),
        },
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.warn('Error fetching manager orders:', error);
      return [];
    }
  },

  // Lấy chi tiết đơn hàng
  async getOrderDetail(orderId: string, token?: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/orders/${orderId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(token),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.warn('Error fetching order detail:', error);
      return null;
    }
  },
};

export const reviewService = {
  getAuthHeaders(token?: string) {
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  },

  async createReview(
    payload: { productId: string; rating: number; comment: string },
    token?: string,
  ) {
    const response = await fetch(`${RESOLVED_API_URL}/reviews`, {
      method: 'POST',
      headers: this.getAuthHeaders(token),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      throw new Error(
        errorBody?.message || `HTTP ${response.status}: ${response.statusText}`,
      );
    }

    return await response.json();
  },

  async getProductReviews(productId: string) {
    try {
      const response = await fetch(`${RESOLVED_API_URL}/reviews/product/${productId}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      console.warn('Error fetching product reviews:', error);
      return [];
    }
  },
};
