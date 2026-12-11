import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, CheckCircle2, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../api/client.js';

export default function CheckoutModal() {
  const { cart, checkoutOpen, setCheckoutOpen, placeOrder, showToast } = useCart();

  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    city: '',
    state: '',
    pincode: '',
    paymentMethod: 'UPI'
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (!checkoutOpen) return null;

  const handleClose = () => {
    setCheckoutOpen(false);
    setConfirmedOrder(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const order = await placeOrder(form);
      setConfirmedOrder(order);
      showToast(`Order ${order.order_number} confirmed!`);
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={17} color="var(--olive-dark)" />
            <h3 style={{ fontSize: 19 }}>
              {confirmedOrder ? 'Order Confirmed!' : 'WellWith Express Checkout'}
            </h3>
          </div>
          <button type="button" onClick={handleClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {confirmedOrder ? (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <CheckCircle2 size={56} color="var(--sage-text)" style={{ margin: '0 auto 12px' }} />
            <h2 style={{ fontSize: 22, marginBottom: 6 }}>Thank you, {confirmedOrder.customer_name}!</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
              Your order has been saved to our backend and is ready for dispatch from Ladakh/Noida hub.
            </p>

            <div
              style={{
                background: '#fff',
                border: '1px solid var(--border-tan)',
                borderRadius: 12,
                padding: 16,
                margin: '18px 0',
                textAlign: 'left'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Order Number:</span>
                <strong>{confirmedOrder.order_number}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Payment Method:</span>
                <strong>{confirmedOrder.payment_method} ({confirmedOrder.payment_status})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Total Paid:</span>
                <strong style={{ color: 'var(--orange-primary)' }}>{formatINR(confirmedOrder.total)}</strong>
              </div>
              {confirmedOrder.free_gifts?.length > 0 && (
                <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border-tan)', fontSize: 13, color: 'var(--sage-text)', fontWeight: 600 }}>
                  Free Gifts Included: {confirmedOrder.free_gifts.map((g) => g.title).join(', ')}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                to={`/track-order?order=${encodeURIComponent(confirmedOrder.order_number)}`}
                className="btn-olive-pill"
                onClick={handleClose}
              >
                Track Order
              </Link>
              <button type="button" className="btn-outline" onClick={handleClose}>
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div
              style={{
                background: '#fff',
                border: '1px solid var(--border-tan)',
                borderRadius: 12,
                padding: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                {cart.summary.itemCount} item(s) • Free Shipping
              </span>
              <strong style={{ fontSize: 18, color: 'var(--orange-primary)' }}>
                {formatINR(cart.summary.total)}
              </strong>
            </div>

            <input
              required
              placeholder="Full Name *"
              value={form.customerName}
              onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
              style={inputStyle}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <input
                required
                type="email"
                placeholder="Email Address *"
                value={form.customerEmail}
                onChange={(e) => setForm((f) => ({ ...f, customerEmail: e.target.value }))}
                style={inputStyle}
              />
              <input
                required
                placeholder="Mobile Number *"
                value={form.customerPhone}
                onChange={(e) => setForm((f) => ({ ...f, customerPhone: e.target.value }))}
                style={inputStyle}
              />
            </div>
            <input
              required
              placeholder="Full Shipping Address *"
              value={form.shippingAddress}
              onChange={(e) => setForm((f) => ({ ...f, shippingAddress: e.target.value }))}
              style={inputStyle}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <input
                required
                placeholder="City *"
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                style={inputStyle}
              />
              <input
                required
                placeholder="State *"
                value={form.state}
                onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                style={inputStyle}
              />
              <input
                required
                placeholder="PIN Code *"
                value={form.pincode}
                onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))}
                style={inputStyle}
              />
            </div>

            <div>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Payment Method</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {[
                  { id: 'UPI', label: 'UPI (GPay / PhonePe)' },
                  { id: 'CARD', label: 'Credit / Debit Card' },
                  { id: 'COD', label: 'Cash on Delivery' }
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, paymentMethod: m.id }))}
                    style={{
                      padding: '10px 8px',
                      borderRadius: 8,
                      border: '2px solid',
                      borderColor: form.paymentMethod === m.id ? 'var(--olive-dark)' : 'var(--border-tan)',
                      background: form.paymentMethod === m.id ? 'var(--bg-ivory)' : '#fff',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-orange"
              style={{ width: '100%', marginTop: 6, padding: '14px 20px' }}
            >
              {submitting ? 'Placing Order...' : `Confirm & Pay ${formatINR(cart.summary.total)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--border-strong)',
  background: '#fff',
  fontSize: 14
};
