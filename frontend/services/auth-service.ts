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
    if (response.user?.role) {
      localStorage.setItem("userRole", response.user.role);
    }
    return response;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/register", data);
    await apiClient.setToken(response.access_token);
    if (response.user?.role) {
      localStorage.setItem("userRole", response.user.role);
    }
    return response;
  },

  async logout(): Promise<void> {
    await apiClient.removeToken();
    localStorage.removeItem("userRole");
  },

  async getProfile(): Promise<User> {
    const user = await apiClient.get<User>("/auth/me");
    if (user?.role) {
      localStorage.setItem("userRole", user.role);
    }
    return user;
  },
};
