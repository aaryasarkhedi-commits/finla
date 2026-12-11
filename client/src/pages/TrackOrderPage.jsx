import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageCheck, Search, CheckCircle2 } from 'lucide-react';
import { apiFetch, formatINR } from '../api/client.js';

const STATUS_STEPS = ['confirmed', 'packed', 'shipped', 'delivered'];

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const initialOrder = searchParams.get('order') || 'WW-2026-1041';

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookupOrder = async (code) => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch(`/api/orders/track?orderNumber=${encodeURIComponent(code.trim())}`);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    lookupOrder(initialOrder);
  }, [initialOrder]);

  const currentIdx = order ? STATUS_STEPS.indexOf(order.order_status) : -1;

  return (
    <main className="container section-pad" style={{ maxWidth: 820 }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div className="olive-circle-icon">
          <PackageCheck size={24} />
        </div>
        <h1 style={{ fontSize: 30, marginBottom: 6 }}>Track Your WellWith Order</h1>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Enter your order ID (try sample IDs: <strong>WW-2026-1041</strong> or <strong>WW-2026-1042</strong>).
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookupOrder(orderNumber);
        }}
        style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}
      >
        <input
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Enter Order ID (e.g. WW-2026-1041)"
          style={{
            flex: '1 1 220px',
            minWidth: 0,
            padding: '12px 16px',
            borderRadius: 10,
            border: '1.5px solid var(--border-strong)',
            background: '#fff',
            fontSize: 15
          }}
        />
        <button type="submit" className="btn-orange" disabled={loading}>
          <Search size={17} /> {loading ? 'Searching...' : 'Track'}
        </button>
      </form>

      {error && (
        <div style={{ background: '#FEF2F2', color: '#991B1B', padding: 16, borderRadius: 12, border: '1px solid #FECACA' }}>
          {error}
        </div>
      )}

      {order && (
        <div
          style={{
            background: '#fff',
            borderRadius: 16,
            border: '1px solid var(--border-tan)',
            padding: 24,
            boxShadow: 'var(--shadow-card)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Order Number</div>
              <strong style={{ fontSize: 20 }}>{order.order_number}</strong>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Order Total</div>
              <strong style={{ fontSize: 20, color: 'var(--orange-primary)' }}>{formatINR(order.total)}</strong>
            </div>
          </div>

          {/* Step Progress */}
          <div className="order-steps-grid" style={{ marginBottom: 24 }}>
            {STATUS_STEPS.map((st, idx) => {
              const done = currentIdx >= idx;
              return (
                <div
                  key={st}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: done ? 'var(--sage-bg)' : 'var(--bg-ivory)',
                    color: done ? 'var(--sage-text)' : 'var(--text-muted)',
                    border: '1px solid var(--border-tan)',
                    textAlign: 'center',
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: 'uppercase'
                  }}
                >
                  <CheckCircle2 size={18} style={{ margin: '0 auto 4px', opacity: done ? 1 : 0.35 }} />
                  {st}
                </div>
              );
            })}
          </div>

          <div style={{ borderTop: '1px solid var(--border-tan)', paddingTop: 16 }}>
            <h3 style={{ fontSize: 15, marginBottom: 10 }}>Items in this shipment</h3>
            {(order.items || []).map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border-tan)',
                  fontSize: 14
                }}
              >
                <span>
                  {item.title} — <em>{item.variant_label || item.variantLabel}</em> × {item.quantity}
                </span>
                <strong>{formatINR(item.price * item.quantity)}</strong>
              </div>
            ))}

            <div style={{ marginTop: 14, fontSize: 13, color: 'var(--text-muted)' }}>
              Shipping to: <strong>{order.customer_name}</strong>, {order.shipping_address}, {order.city},{' '}
              {order.state} - {order.pincode}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
