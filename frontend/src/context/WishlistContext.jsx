import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistService } from '../services/wishlistService';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { fetchCart } = useCart();
  const { showToast } = useToast();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }
    try {
      setLoading(true);
      const items = await wishlistService.getWishlist();
      setWishlist(items);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.productId === productId);
  };

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      showToast('Please sign in to manage your wishlist', 'error');
      return;
    }

    if (isInWishlist(productId)) {
      try {
        await wishlistService.removeFromWishlist(productId);
        setWishlist((prev) => prev.filter((item) => item.productId !== productId));
        showToast('Removed from Wishlist', 'info');
      } catch (error) {
        showToast('Failed to remove from wishlist', 'error');
      }
    } else {
      try {
        const newItem = await wishlistService.addToWishlist(productId);
        setWishlist((prev) => [newItem, ...prev]);
        showToast('Added to your Wishlist!', 'success');
      } catch (error) {
        const msg = error.response?.data?.message || 'Failed to add to wishlist';
        showToast(msg, 'error');
      }
    }
  };

  const moveToCart = async (productId) => {
    try {
      await wishlistService.moveToCart(productId);
      setWishlist((prev) => prev.filter((item) => item.productId !== productId));
      await fetchCart();
      showToast('Moved to Cart!', 'success');
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to move to cart';
      showToast(msg, 'error');
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        fetchWishlist,
        isInWishlist,
        toggleWishlist,
        moveToCart,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
