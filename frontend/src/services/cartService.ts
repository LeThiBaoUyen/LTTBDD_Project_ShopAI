import { BASE_URL } from './api';

export const getCart = async () => {
  const res = await fetch(`${BASE_URL}/cart`, {
    credentials: 'include',
  });
  return res.json();
};

export const removeFromCart = async (productId: string) => {
  await fetch(`${BASE_URL}/cart/remove/${productId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
};

export const updateQuantity = async (productId: string, quantity: number) => {
  await fetch(`${BASE_URL}/cart/update`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ productId, quantity }),
  });
};

export const clearCart = async () => {
  await fetch(`${BASE_URL}/cart/clear`, {
    method: 'DELETE',
    credentials: 'include',
  });
};
