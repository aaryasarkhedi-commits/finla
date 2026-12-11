import React, { useState, useEffect } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../api/client.js';
import SafeImage from './SafeImage.jsx';

export default function StickyAtcBar({ product, selectedVariantId, onSelectVariant, targetRef }) {
  const { addItem } = useCart();
  const [visible, setVisible] = useState(false);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const handleScroll = () => {
      if (!targetRef?.current) return;
      const rect = targetRef.current.getBoundingClientRect();
      setVisible(rect.bottom < 80);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [targetRef]);

  if (!visible || !product) return null;

  const variants = product.variants || [];
  const activeVar = variants.find((v) => v.id === selectedVariantId) || variants[0];

  return (
    <div className="sticky-atc-bar">
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-tan)', flexShrink: 0 }}>
            <SafeImage src={activeVar?.image_url || product.images?.[0]} alt={product.short_title} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {product.short_title}
            </div>
            <div style={{ fontSize: 12, color: 'var(--sage-text)', fontWeight: 600 }}>
              {activeVar ? `${formatINR(activeVar.price)} • Free Shipping` : ''}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <select
            value={activeVar?.id || ''}
            onChange={(e) => onSelectVariant(Number(e.target.value))}
            aria-label="Select pack size"
            style={{
              padding: '9px 12px',
              borderRadius: 8,
              border: '1px solid var(--border-strong)',
              background: '#fff',
              fontSize: 13,
              fontWeight: 600
            }}
          >
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} ({formatINR(v.price)})
              </option>
            ))}
          </select>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              border: '1px solid var(--border-strong)',
              borderRadius: 8,
              background: '#fff'
            }}
          >
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              style={{ padding: '8px 10px', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <Minus size={14} />
            </button>
            <span style={{ padding: '0 8px', fontWeight: 700, fontSize: 13 }}>{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQty((q) => Math.min(10, q + 1))}
              style={{ padding: '8px 10px', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            type="button"
            className="btn-orange"
            style={{ padding: '10px 22px', fontSize: 14 }}
            onClick={() => activeVar && addItem(product.id, activeVar.id, qty, true)}
          >
            <ShoppingBag size={16} /> ADD TO CART
          </button>
        </div>
      </div>
    </div>
  );
}
