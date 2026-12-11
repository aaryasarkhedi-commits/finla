import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../api/client.js';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({
    items: [],
    summary: {
      itemCount: 0,
      subtotal: 0,
      mrpTotal: 0,
      mrpSavings: 0,
      discountAmount: 0,
      totalSavings: 0,
      shippingFee: 0,
      total: 0,
      appliedCoupon: null,
      couponMessage: null,
      unlockedGifts: [],
      nextGiftTier: null,
      giftTiers: [],
      giftProgressPct: 0
    },
    recommendations: []
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3200);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const data = await apiFetch('/api/cart');
      setCart(data);
    } catch (err) {
      console.error('Failed to load cart:', err);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addItem = useCallback(async (productId, variantId, quantity = 1, openDrawer = true) => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId, variantId, quantity })
      });
      setCart(data);
      if (openDrawer) setDrawerOpen(true);
      showToast('Added to cart!');
      return data;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const addBundle = useCallback(async (items) => {
    setLoading(true);
    try {
      const data = await apiFetch('/api/cart/bundle', {
        method: 'POST',
        body: JSON.stringify({ items })
      });
      setCart(data);
      setDrawerOpen(true);
      showToast('Bundle added to cart!');
      return data;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const updateQuantity = useCallback(async (cartItemId, quantity) => {
    setLoading(true);
    try {
      const data = await apiFetch(`/api/cart/items/${cartItemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity })
      });
      setCart(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const removeItem = useCallback(async (cartItemId) => {
    setLoading(true);
    try {
      const data = await apiFetch(`/api/cart/items/${cartItemId}`, {
        method: 'DELETE'
      });
      setCart(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const applyCoupon = useCallback(async (code) => {
    const data = await apiFetch('/api/cart/coupon', {
      method: 'POST',
      body: JSON.stringify({ code })
    });
    setCart(data);
    return data;
  }, []);

  const placeOrder = useCallback(async (orderPayload) => {
    const res = await apiFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderPayload)
    });
    await refreshCart();
    return res.order;
  }, [refreshCart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        drawerOpen,
        setDrawerOpen,
        checkoutOpen,
        setCheckoutOpen,
        toast,
        showToast,
        refreshCart,
        addItem,
        addBundle,
        updateQuantity,
        removeItem,
        applyCoupon,
        placeOrder
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            top: 90,
            right: 24,
            zIndex: 80,
            background: 'var(--olive-dark)',
            color: '#fff',
            padding: '10px 18px',
            borderRadius: 10,
            fontWeight: 600,
            fontSize: 13,
            boxShadow: '0 10px 24px rgba(0,0,0,0.2)'
          }}
        >
          {toast}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
