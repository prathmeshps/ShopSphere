import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState({
    items: [],
    totalItems: 0,
    subtotal: 0,
    shippingCharge: 0,
    finalTotal: 0,
    freeShippingEligible: false,
  });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart({
        items: [],
        totalItems: 0,
        subtotal: 0,
        shippingCharge: 0,
        finalTotal: 0,
        freeShippingEligible: false,
      });
      return;
    }
    try {
      setLoading(true);
      const data = await cartService.getCart();
      setCart(data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your cart', 'error');
      return false;
    }
    try {
      const updatedCart = await cartService.addToCart(productId, quantity);
      setCart(updatedCart);
      showToast('Added to Cart successfully!', 'success');
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to add item to cart';
      showToast(msg, 'error');
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity <= 0) {
      return removeItem(itemId);
    }
    try {
      const updatedCart = await cartService.updateQuantity(itemId, quantity);
      setCart(updatedCart);
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to update quantity';
      showToast(msg, 'error');
      return false;
    }
  };

  const removeItem = async (itemId) => {
    try {
      const updatedCart = await cartService.removeItem(itemId);
      setCart(updatedCart);
      showToast('Item removed from cart', 'info');
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to remove item';
      showToast(msg, 'error');
      return false;
    }
  };

  const clearCart = async () => {
    try {
      await cartService.clearCart();
      setCart({
        items: [],
        totalItems: 0,
        subtotal: 0,
        shippingCharge: 0,
        finalTotal: 0,
        freeShippingEligible: false,
      });
    } catch (error) {
      console.error('Failed to clear cart:', error);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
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
