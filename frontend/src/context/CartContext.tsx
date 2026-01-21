import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Alert } from 'react-native';
import { Product, CartItem } from '../types';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = (product: Product, quantity: number = 1) => {
    setCartItems(prevItems => {
      const productKey = product.id || product._id || '';
      const existingItem = prevItems.find(item => {
        const itemKey = item.id || item._id || '';
        return itemKey === productKey && itemKey !== '';
      });

      if (existingItem) {
        // Cập nhật số lượng nếu sản phẩm đã có trong giỏ
        console.log('Updating existing item:', existingItem.name);
        return prevItems.map(item => {
          const itemKey = item.id || item._id || '';
          return itemKey === productKey
            ? { ...item, quantity: item.quantity + quantity }
            : item;
        });
      } else {
        // Thêm sản phẩm mới vào giỏ
        console.log('Adding new item:', product.name);
        return [...prevItems, { ...product, quantity }];
      }
    });

    Alert.alert('Thành công! 🎉', `Đã thêm "${product.name}" vào giỏ hàng`, [
      { text: 'OK' },
    ]);
  };

  const removeFromCart = (productId: string) => {
    setCartItems(prevItems =>
      prevItems.filter(item => item.id !== productId && item._id !== productId),
    );
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === productId || item._id === productId
          ? { ...item, quantity }
          : item,
      ),
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
