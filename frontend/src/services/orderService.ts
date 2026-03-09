export const getOrders = async () => {
  const res = await fetch('http://localhost:3000/orders/my-orders', {
    credentials: 'include',
  });
  return res.json();
};
