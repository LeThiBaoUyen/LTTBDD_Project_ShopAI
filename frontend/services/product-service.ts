import { apiClient } from "./api-client";
import { Product, CreateProductRequest } from "../types/product";

export const productService = {
  async getAll(search?: string, category?: string): Promise<Product[]> {
    let endpoint = "/products?";
    if (search) endpoint += `search=${encodeURIComponent(search)}&`;
    if (category) endpoint += `category=${encodeURIComponent(category)}`;
    return apiClient.get<Product[]>(endpoint);
  },

  async getById(id: string): Promise<Product> {
    return apiClient.get<Product>(`/products/${id}`);
  },

  async getRecommendations(): Promise<Product[]> {
    return apiClient.get<Product[]>("/products/recommendations");
  },

  async create(data: CreateProductRequest): Promise<Product> {
    return apiClient.post<Product>("/products", data);
  },

  async update(
    id: string,
    data: Partial<CreateProductRequest>
  ): Promise<Product> {
    return apiClient.patch<Product>(`/products/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/products/${id}`);
  },

  async getSellerProducts(sellerId: string): Promise<Product[]> {
    return apiClient.get<Product[]>(`/products/seller/${sellerId}`);
  },
};
