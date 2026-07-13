import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AppContext = createContext();

// Axios Config
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
});

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success'|'error', text: '' }

  // Configure Authorization Header
  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
      fetchCart();
    } else {
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      setUser(null);
      setCart({ items: [] });
    }
  }, [token]);

  const showToast = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const fetchUserProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      if (res.data.success) {
        setUser(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
      logout();
    }
  };

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      if (res.data.success) {
        setCart(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        setToken(res.data.data.token);
        setUser(res.data.data);
        showToast('Successfully logged in!', 'success');
        return true;
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Login failed', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      if (res.data.success) {
        setToken(res.data.data.token);
        showToast('Account created successfully!', 'success');
        return true;
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken('');
    setUser(null);
    setCart({ items: [] });
    showToast('Logged out successfully.', 'success');
  };

  const addToCart = async (productId, quantity = 1) => {
    if (!token) {
      showToast('Please login to add items to your cart.', 'error');
      return;
    }
    try {
      const res = await api.post('/cart', { productId, quantity });
      if (res.data.success) {
        setCart(res.data.data);
        showToast('Added to cart!', 'success');
      }
    } catch (err) {
      showToast('Failed to add item to cart', 'error');
    }
  };

  const updateCartItemQuantity = async (productId, quantity) => {
    try {
      const res = await api.put('/cart', { productId, quantity });
      if (res.data.success) {
        setCart(res.data.data);
      }
    } catch (err) {
      showToast('Failed to update cart', 'error');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await api.delete(`/cart/${productId}`);
      if (res.data.success) {
        setCart(res.data.data);
        showToast('Item removed from cart', 'success');
      }
    } catch (err) {
      showToast('Failed to remove item', 'error');
    }
  };

  const clearCart = async () => {
    try {
      const res = await api.delete('/cart');
      if (res.data.success) {
        setCart({ items: [] });
      }
    } catch (err) {
      showToast('Failed to clear cart', 'error');
    }
  };

  const addAddress = async (addressData) => {
    try {
      const res = await api.post('/auth/addresses', addressData);
      if (res.data.success) {
        setUser(prev => ({ ...prev, addresses: res.data.data }));
        showToast('Address added!', 'success');
        return true;
      }
    } catch (err) {
      showToast('Failed to add address', 'error');
      return false;
    }
  };

  const deleteAddress = async (id) => {
    try {
      const res = await api.delete(`/auth/addresses/${id}`);
      if (res.data.success) {
        setUser(prev => ({ ...prev, addresses: res.data.data }));
        showToast('Address deleted', 'success');
      }
    } catch (err) {
      showToast('Failed to delete address', 'error');
    }
  };

  const addPaymentMethod = async (paymentData) => {
    try {
      const res = await api.post('/auth/payments', paymentData);
      if (res.data.success) {
        setUser(prev => ({ ...prev, paymentMethods: res.data.data }));
        showToast('Payment method saved!', 'success');
        return true;
      }
    } catch (err) {
      showToast('Failed to save payment method', 'error');
      return false;
    }
  };

  const deletePaymentMethod = async (id) => {
    try {
      const res = await api.delete(`/auth/payments/${id}`);
      if (res.data.success) {
        setUser(prev => ({ ...prev, paymentMethods: res.data.data }));
        showToast('Payment method deleted', 'success');
      }
    } catch (err) {
      showToast('Failed to delete payment method', 'error');
    }
  };

  const updateProfile = async (profileData) => {
    setLoading(true);
    try {
      const res = await api.put('/auth/profile', profileData);
      if (res.data.success) {
        setUser(prev => ({ ...prev, ...res.data.data }));
        showToast('Profile updated successfully!', 'success');
        return true;
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Totals calculations
  const getSubtotal = () => {
    return cart.items.reduce((sum, item) => {
      const price = item.product?.isWeeklyOffer ? item.product?.offerPrice : item.product?.price;
      return sum + (price || 0) * item.quantity;
    }, 0);
  };

  const getTax = () => getSubtotal() * 0.08; // 8% tax
  const getDeliveryCharge = () => {
    const sub = getSubtotal();
    return sub === 0 || sub >= 50 ? 0 : 4.99;
  };
  const getFinalTotal = () => getSubtotal() + getTax() + getDeliveryCharge();

  return (
    <AppContext.Provider value={{
      user,
      token,
      cart,
      loading,
      message,
      login,
      register,
      logout,
      addToCart,
      updateCartItemQuantity,
      removeFromCart,
      clearCart,
      addAddress,
      deleteAddress,
      addPaymentMethod,
      deletePaymentMethod,
      updateProfile,
      getSubtotal,
      getTax,
      getDeliveryCharge,
      getFinalTotal,
      showToast,
      api
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
