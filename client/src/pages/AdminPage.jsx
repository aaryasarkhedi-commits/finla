import React, { useState, useEffect, useCallback } from 'react';
import { LayoutDashboard, ShoppingCart, Package, Tag, Users } from 'lucide-react';
import { apiFetch, formatINR } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';

export default function AdminPage() {
  const { showToast } = useCart();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('orders');
  const [couponForm, setCouponForm] = useState({
    code: '',
    discount_type: 'percent',
    discount_value: 10,
    min_order: 0,
    description: ''
  });

  const loadOverview = useCallback(async () => {
    try {
      const res = await apiFetch('/api/admin/overview');
      setData(res);
    } catch (err) {
      showToast(err.message);
    }
  }, [showToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const updateOrderStatus = async (orderId, orderStatus) => {
    try {
      await apiFetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus })
      });
      showToast('Order status updated');
      loadOverview();
    } catch (err) {
      showToast(err.message);
    }
  };

  const updateVariant = async (variantId, patch) => {
    try {
      await apiFetch(`/api/admin/variants/${variantId}`, {
        method: 'PATCH',
        body: JSON.stringify(patch)
      });
      showToast('Variant updated');
      loadOverview();
    } catch (err) {
      showToast(err.message);
    }
  };

  const createCoupon = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify(couponForm)
      });
      setCouponForm({ code: '', discount_type: 'percent', discount_value: 10, min_order: 0, description: '' });
      showToast('Coupon saved');
      loadOverview();
    } catch (err) {
      showToast(err.message);
    }
  };

  const toggleCoupon = async (code, active) => {
    await apiFetch(`/api/admin/coupons/${code}`, {
      method: 'PATCH',
      body: JSON.stringify({ active })
    });
    loadOverview();
  };

  if (!data) {
    return <div className="container section-pad">Loading Admin Dashboard...</div>;
  }

  const { kpis, orders, products, coupons, subscribers } = data;

  return (
    <main className="container section-pad">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--orange-primary)', textTransform: 'uppercase' }}>
            WellWith Store Backend
          </div>
          <h1 style={{ fontSize: 28 }}>Admin &amp; Operations Dashboard</h1>
        </div>
        <button type="button" className="btn-outline" onClick={loadOverview}>
          Refresh Data
        </button>
      </div>

      {/* KPI Cards */}
      <div className="cards-4-grid" style={{ marginBottom: 28 }}>
        <div className="trust-5-card" style={{ textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 13 }}>
            <span>Total Revenue</span>
            <LayoutDashboard size={17} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--olive-dark)', marginTop: 6 }}>
            {formatINR(kpis.totalRevenue)}
          </div>
        </div>
        <div className="trust-5-card" style={{ textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 13 }}>
            <span>Total Orders</span>
            <ShoppingCart size={17} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--orange-primary)', marginTop: 6 }}>
            {kpis.totalOrders}
          </div>
        </div>
        <div className="trust-5-card" style={{ textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 13 }}>
            <span>Catalog Products</span>
            <Package size={17} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>{kpis.totalProducts}</div>
        </div>
        <div className="trust-5-card" style={{ textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: 13 }}>
            <span>Reviews / Subscribers</span>
            <Users size={17} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>
            {kpis.totalReviews} / {kpis.totalSubscribers}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {[
          { id: 'orders', label: `Orders (${orders.length})` },
          { id: 'inventory', label: `Products & Stock (${products.length})` },
          { id: 'coupons', label: `Coupons (${coupons.length})` },
          { id: 'subscribers', label: `Newsletter (${subscribers.length})` }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            style={{
              padding: '9px 18px',
              borderRadius: 999,
              border: '1px solid var(--border-tan)',
              background: tab === t.id ? 'var(--olive-dark)' : '#fff',
              color: tab === t.id ? '#fff' : 'var(--text-dark)',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ background: '#fff', borderRadius: 16, border: '1px solid var(--border-tan)', padding: 20, overflowX: 'auto' }}>
        {tab === 'orders' && (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-tan)', textAlign: 'left' }}>
                <th style={thStyle}>Order ID</th>
                <th style={thStyle}>Customer</th>
                <th style={thStyle}>Items</th>
                <th style={thStyle}>Payment</th>
                <th style={thStyle}>Total</th>
                <th style={thStyle}>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((ord) => (
                <tr key={ord.id} style={{ borderBottom: '1px solid var(--border-tan)' }}>
                  <td style={tdStyle}><strong>{ord.order_number}</strong></td>
                  <td style={tdStyle}>
                    <div>{ord.customer_name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ord.city}, {ord.pincode}</div>
                  </td>
                  <td style={tdStyle}>{ord.items?.map((i) => `${i.title} (${i.quantity})`).join(', ')}</td>
                  <td style={tdStyle}>{ord.payment_method} ({ord.payment_status})</td>
                  <td style={tdStyle}><strong>{formatINR(ord.total)}</strong></td>
                  <td style={tdStyle}>
                    <select
                      value={ord.order_status}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                      style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border-strong)' }}
                    >
                      {['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'inventory' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {products.map((prod) => (
              <div key={prod.id} style={{ border: '1px solid var(--border-tan)', borderRadius: 12, padding: 14 }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10 }}>
                  {prod.short_title} <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>({prod.category})</span>
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {prod.variants.map((v) => (
                    <div
                      key={v.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '2fr 1fr 1fr 1fr',
                        gap: 10,
                        alignItems: 'center',
                        padding: '8px 10px',
                        background: 'var(--bg-ivory)',
                        borderRadius: 8,
                        fontSize: 13
                      }}
                    >
                      <div>
                        <strong>{v.label}</strong>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>SKU: {v.sku}</div>
                      </div>
                      <label style={{ fontSize: 12 }}>
                        Price (₹)
                        <input
                          type="number"
                          defaultValue={v.price}
                          onBlur={(e) => updateVariant(v.id, { price: Number(e.target.value) })}
                          style={miniInput}
                        />
                      </label>
                      <label style={{ fontSize: 12 }}>
                        MRP (₹)
                        <input
                          type="number"
                          defaultValue={v.mrp}
                          onBlur={(e) => updateVariant(v.id, { mrp: Number(e.target.value) })}
                          style={miniInput}
                        />
                      </label>
                      <label style={{ fontSize: 12 }}>
                        Stock
                        <input
                          type="number"
                          defaultValue={v.stock}
                          onBlur={(e) => updateVariant(v.id, { stock: Number(e.target.value) })}
                          style={miniInput}
                        />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'coupons' && (
          <div>
            <form
              onSubmit={createCoupon}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 18 }}
            >
              <input
                required
                placeholder="Code (e.g. FEST20)"
                value={couponForm.code}
                onChange={(e) => setCouponForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                style={miniInput}
              />
              <select
                value={couponForm.discount_type}
                onChange={(e) => setCouponForm((f) => ({ ...f, discount_type: e.target.value }))}
                style={miniInput}
              >
                <option value="percent">Percent (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
              <input
                required
                type="number"
                placeholder="Value"
                value={couponForm.discount_value}
                onChange={(e) => setCouponForm((f) => ({ ...f, discount_value: Number(e.target.value) }))}
                style={miniInput}
              />
              <input
                type="number"
                placeholder="Min Order (₹)"
                value={couponForm.min_order}
                onChange={(e) => setCouponForm((f) => ({ ...f, min_order: Number(e.target.value) }))}
                style={miniInput}
              />
              <input
                placeholder="Description"
                value={couponForm.description}
                onChange={(e) => setCouponForm((f) => ({ ...f, description: e.target.value }))}
                style={miniInput}
              />
              <button type="submit" className="btn-orange" style={{ padding: '8px 14px', fontSize: 13 }}>
                <Tag size={14} /> Save Coupon
              </button>
            </form>

            <div style={{ display: 'grid', gap: 8 }}>
              {coupons.map((c) => (
                <div
                  key={c.code}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 12,
                    borderRadius: 10,
                    background: 'var(--bg-ivory)',
                    border: '1px solid var(--border-tan)'
                  }}
                >
                  <div>
                    <strong>{c.code}</strong> — {c.discount_type === 'percent' ? `${c.discount_value}% OFF` : `₹${c.discount_value} OFF`} (Min ₹{c.min_order})
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.description}</div>
                  </div>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => toggleCoupon(c.code, !c.active)}
                  >
                    {c.active ? 'Active (Disable)' : 'Disabled (Enable)'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'subscribers' && (
          <div style={{ display: 'grid', gap: 8 }}>
            {subscribers.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No newsletter subscribers yet. Try subscribing in the footer!</p>
            ) : (
              subscribers.map((s) => (
                <div key={s.id} style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-tan)', display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{s.email}</strong>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.created_at}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}

const thStyle = { padding: '10px 8px', fontSize: 12, textTransform: 'uppercase', color: 'var(--text-muted)' };
const tdStyle = { padding: '12px 8px', verticalAlign: 'top' };
const miniInput = { width: '100%', padding: '6px 8px', borderRadius: 6, border: '1px solid var(--border-strong)', background: '#fff', fontSize: 13 };
