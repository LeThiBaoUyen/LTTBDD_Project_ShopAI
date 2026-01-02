import { apiClient } from "./api-client";
import { Order, CreateOrderRequest, OrderStatus } from "../types/order";

export const orderService = {
  async create(data: CreateOrderRequest): Promise<Order> {
    return apiClient.post<Order>("/orders", data);
  },

  async getMyOrders(): Promise<Order[]> {
    return apiClient.get<Order[]>("/orders/my-orders");
  },

  async getSellerOrders(): Promise<Order[]> {
    return apiClient.get<Order[]>("/orders/seller-orders");
  },

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    return apiClient.patch<Order>(`/orders/${id}/status`, { status });
  },
};
