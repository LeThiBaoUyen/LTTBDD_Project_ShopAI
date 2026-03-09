import React, { createContext } from 'react';

export type AuthUser = {
  id: string;
  email: string;
  fullName?: string;
  role?: string;
  phone?: string;
  address?: string;
};

export type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isLoggedIn: boolean;
  login: (user: AuthUser, token: string) => void;
  logout: () => void;
  updateUser: (partial: Partial<AuthUser>) => void;
};

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  isLoggedIn: false,
  login: () => {},
  logout: () => {},
  updateUser: () => {},
});
