import React, { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3200);
  }, []);

  return (
    <CartContext.Provider value={{ toast, showToast }}>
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
