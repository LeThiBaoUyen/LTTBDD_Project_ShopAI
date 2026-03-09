import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
  useMemo,
} from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, CartItem } from '../types';
import { AuthContext } from './AuthContext';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (
    product: Product,
    quantity?: number,
    options?: { size?: string; color?: string },
  ) => void;
  removeFromCart: (cartKey: string) => void;
  updateQuantity: (cartKey: string, quantity: number) => void;
  updateVariant: (
    oldCartKey: string,
    newSize: string,
    newColor: string,
  ) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const STORAGE_KEY = useMemo(
    () => `shopai_cart_${user?.id || 'guest'}`,
    [user?.id],
  );

  // Load từ AsyncStorage khi component mount / đổi user
  useEffect(() => {
    loadCartFromStorage();
  }, [STORAGE_KEY]);

  const loadCartFromStorage = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setCartItems(JSON.parse(stored));
      } else {
        setCartItems([]);
      }
    } catch (error) {
      console.error('Error loading cart from storage:', error);
    }
  };

  const saveCartToStorage = async (items: CartItem[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Error saving cart to storage:', error);
    }
  };

  const buildCartKey = (product: Product, size?: string, color?: string) => {
    const productKey = product.id || product._id || product.name;
    return `${productKey}__${size || 'size-default'}__${
      color || 'color-default'
    }`;
  };

  const addToCart = (
    product: Product,
    quantity: number = 1,
    options?: { size?: string; color?: string },
  ) => {
    const chosenSize =
      options?.size || product.availableSizes?.[0] || undefined;
    const chosenColor =
      options?.color || product.availableColors?.[0] || undefined;
    const cartKey = buildCartKey(product, chosenSize, chosenColor);

    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.cartKey === cartKey);
      let newItems;

      if (existingItem) {
        // Cập nhật số lượng nếu sản phẩm đã có trong giỏ
        console.log('Updating existing item:', existingItem.name);
        newItems = prevItems.map(item => {
          return item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + quantity }
            : item;
        });
      } else {
        // Thêm sản phẩm mới vào giỏ
        console.log('Adding new item:', product.name);
        newItems = [
          ...prevItems,
          {
            ...product,
            cartKey,
            selectedSize: chosenSize,
            selectedColor: chosenColor,
            quantity,
          },
        ];
      }

      // Lưu vào storage
      saveCartToStorage(newItems);
      return newItems;
    });

    Alert.alert('Thành công! 🎉', `Đã thêm "${product.name}" vào giỏ hàng`, [
      { text: 'OK' },
    ]);
  };

  const removeFromCart = (cartKey: string) => {
    setCartItems(prevItems => {
      const newItems = prevItems.filter(item => item.cartKey !== cartKey);
      saveCartToStorage(newItems);
      return newItems;
    });
  };

  const updateQuantity = (cartKey: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartKey);
      return;
    }

    setCartItems(prevItems => {
      const newItems = prevItems.map(item =>
        item.cartKey === cartKey ? { ...item, quantity } : item,
      );
      saveCartToStorage(newItems);
      return newItems;
    });
  };

  const updateVariant = (
    oldCartKey: string,
    newSize: string,
    newColor: string,
  ) => {
    setCartItems(prevItems => {
      const itemToUpdate = prevItems.find(item => item.cartKey === oldCartKey);
      if (!itemToUpdate) return prevItems;

      const productKey =
        itemToUpdate.id || itemToUpdate._id || itemToUpdate.name;
      const newCartKey = `${productKey}__${newSize || 'size-default'}__${
        newColor || 'color-default'
      }`;

      const existingWithNewVariant = prevItems.find(
        item => item.cartKey === newCartKey,
      );

      let newItems;
      if (existingWithNewVariant) {
        newItems = prevItems
          .filter(item => item.cartKey !== oldCartKey)
          .map(item =>
            item.cartKey === newCartKey
              ? {
                  ...item,
                  quantity: item.quantity + itemToUpdate.quantity,
                }
              : item,
          );
      } else {
        newItems = prevItems.map(item =>
          item.cartKey === oldCartKey
            ? {
                ...item,
                cartKey: newCartKey,
                selectedSize: newSize,
                selectedColor: newColor,
              }
            : item,
        );
      }

      saveCartToStorage(newItems);
      return newItems;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    saveCartToStorage([]);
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
        updateVariant,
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
