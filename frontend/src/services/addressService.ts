import { BASE_URL } from './api';

export const getAddresses = async () => {
  const res = await fetch(`${BASE_URL}/address`, {
    credentials: 'include',
  });
  return res.json();
};

export const addAddress = async (data) => {
  const res = await fetch(`${BASE_URL}/address`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return res.json();
};

export const setDefaultAddress = async (id) => {
  await fetch(`${BASE_URL}/address/default/${id}`, {
    method: 'PATCH',
    credentials: 'include',
  });
};

export const deleteAddress = async (id) => {
  await fetch(`${BASE_URL}/address/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
};
