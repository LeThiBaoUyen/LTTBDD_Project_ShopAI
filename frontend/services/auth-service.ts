import { apiClient } from "./api-client";
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  User,
} from "../types/user";

export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/login", data);
    await apiClient.setToken(response.access_token);
    return response;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/register", data);
    await apiClient.setToken(response.access_token);
    return response;
  },

  async logout(): Promise<void> {
    await apiClient.removeToken();
  },

  async getProfile(): Promise<User> {
    return apiClient.get<User>("/auth/me");
  },
};
