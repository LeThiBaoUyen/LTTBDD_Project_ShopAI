export enum UserRole {
  BUYER = "buyer",
  SELLER = "seller",
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  shopName?: string;
  shopDescription?: string;
  shopRating?: number;
  totalSales?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  shopName?: string;
  shopDescription?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
