import React, { useState, useEffect, useCallback } from 'react';
import {
  Lock,
  LogOut,
  MessageSquareText,
  Search,
  RefreshCw,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Save,
  Download,
  Package,
  Star,
  Users,
  Eye,
  EyeOff
} from 'lucide-react';
import {
  apiFetch,
  portalFetch,
  getPortalToken,
  setPortalToken,
  clearPortalToken
} from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';

const STATUS_OPTIONS = ['new', 'contacted', 'qualified', 'closed'];

const STATUS_BADGE_STYLES = {
  new: { bg: '#FFF1F2', color: '#9F1239', border: '#FECDD3' },
  contacted: { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
  qualified: { bg: '#E5F2E8', color: '#265C38', border: '#BBF7D0' },
  closed: { bg: '#F3F4F6', color: '#4B5563', border: '#E5E7EB' }
};

function escapeCsvCell(val) {
  let str = String(val ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

function downloadCsv(filename, headers, rows) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(','))
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function InquiriesPage() {
  const { showToast } = useCart();

  const [authChecking, setAuthChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('inquiries');
  const [inquiries, setInquiries] = useState([]);
  const [counts, setCounts] = useState({ all: 0, new: 0, contacted: 0, qualified: 0, closed: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [notesDraft, setNotesDraft] = useState({});

  const [adminOverview, setAdminOverview] = useState({
    kpis: { totalInquiries: 0, newInquiries: 0, totalProducts: 0, totalReviews: 0, totalSubscribers: 0 },
    products: [],
    reviews: [],
    subscribers: []
  });
  const [productDrafts, setProductDrafts] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = getPortalToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }

    portalFetch('/api/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        clearPortalToken();
        setUser(null);
      })
      .finally(() => setAuthChecking(false));
  }, []);

  const loadPortalData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (searchTerm.trim()) params.set('q', searchTerm.trim());

      const [inqRes, overviewRes] = await Promise.all([
        portalFetch(`/api/inquiries?${params.toString()}`),
        portalFetch('/api/admin/overview')
      ]);

      setInquiries(inqRes.inquiries || []);
      if (inqRes.counts) setCounts(inqRes.counts);
      const nextNotes = {};
      (inqRes.inquiries || []).forEach((inq) => {
        nextNotes[inq.id] = inq.admin_notes || '';
      });
      setNotesDraft(nextNotes);

      setAdminOverview(overviewRes);
      const nextProds = {};
      (overviewRes.products || []).forEach((p) => {
        nextProds[p.id] = {
          shortTitle: p.short_title || '',
          subtitle: p.subtitle || '',
          origin: p.origin || ''
        };
      });
      setProductDrafts(nextProds);
    } catch (err) {
      if (err.status === 401) {
        clearPortalToken();
        setUser(null);
      }
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, statusFilter, searchTerm, showToast]);

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm)
      });
      setPortalToken(res.token);
      setUser(res.user);
      setLoginForm({ username: '', password: '' });
      showToast('Signed in to OFF ROOT Admin Portal');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    clearPortalToken();
    setUser(null);
    setInquiries([]);
    showToast('Signed out');
  };

  const handleStatusChange = async (id, status) => {
    try {
      await portalFetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      showToast(`Inquiry marked as ${status}`);
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveNotes = async (id) => {
    try {
      await portalFetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ adminNotes: notesDraft[id] || '' })
      });
      showToast('Notes saved');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteInquiry = async (id) => {
    try {
      await portalFetch(`/api/inquiries/${id}`, { method: 'DELETE' });
      showToast('Inquiry deleted');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveProduct = async (productId) => {
    try {
      await portalFetch(`/api/admin/products/${productId}`, {
        method: 'PATCH',
        body: JSON.stringify(productDrafts[productId])
      });
      showToast('Product details updated');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await portalFetch(`/api/admin/reviews/${reviewId}`, { method: 'DELETE' });
      showToast('Review removed');
      loadPortalData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const exportInquiriesCsv = () => {
    downloadCsv(
      'offroot-inquiries.csv',
      ['Inquiry ID', 'Date', 'Status', 'Name', 'Email', 'Phone', 'City/Company', 'Type', 'Product', 'Quantity', 'Message', 'Admin Notes'],
      inquiries.map((i) => [
        i.inquiry_number,
        i.created_at,
        i.status,
        i.full_name,
        i.email,
        i.phone,
        i.company_or_city,
        i.inquiry_type,
        i.product_interest,
        i.quantity_estimate,
        i.message,
        i.admin_notes
      ])
    );
    showToast('Exported inquiries CSV');
  };

  const exportSubscribersCsv = () => {
    downloadCsv(
      'offroot-subscribers.csv',
      ['ID', 'Email', 'Subscribed At'],
      (adminOverview.subscribers || []).map((s) => [s.id, s.email, s.created_at])
    );
    showToast('Exported subscribers CSV');
  };

  if (authChecking) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Checking authorization...</div>
      </div>
    );
  }

  // Unauthenticated Login Gate
  if (!user) {
    return (
      <main
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          background: 'var(--bg-cream)'
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 420,
            background: '#fff',
            border: '1px solid var(--border-tan)',
            borderRadius: 18,
            padding: 'clamp(22px, 4vw, 32px)',
            boxShadow: 'var(--shadow-elevated)'
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 22 }}>
            <img
              src="/images/offroot-logo.jpg"
              alt="OFF ROOT"
              style={{ width: 54, height: 54, objectFit: 'contain', margin: '0 auto 10px', borderRadius: 10 }}
            />
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--orange-primary)', textTransform: 'uppercase' }}>
              <Lock size={14} /> Authorized Access Only
            </div>
            <h1 style={{ fontSize: 22, marginTop: 6 }}>OFF ROOT Admin Portal</h1>
            <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
              Sign in with authorized credentials to manage inquiries, catalog, reviews, and subscribers.
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Authorized Email / Username
              </label>
              <input
                required
                type="text"
                autoComplete="username"
                placeholder="admin@offroot.in"
                value={loginForm.username}
                onChange={(e) => setLoginForm((f) => ({ ...f, username: e.target.value }))}
                style={portalInputStyle}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                  style={{ ...portalInputStyle, paddingRight: 40 }}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {loginError && (
              <div style={{ background: '#FEF2F2', color: '#991B1B', padding: '8px 12px', borderRadius: 8, fontSize: 13, fontWeight: 600 }}>
                {loginError}
              </div>
            )}

            <button type="submit" className="btn-olive-pill" disabled={loggingIn} style={{ width: '100%', marginTop: 4 }}>
              {loggingIn ? 'Signing In...' : 'Sign In to Portal'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const { kpis, products, reviews, subscribers } = adminOverview;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-cream)' }}>
      {/* Standalone Private Portal Top Bar */}
      <header
        style={{
          background: '#fff',
          borderBottom: '1px solid var(--border-tan)',
          padding: '12px 0'
        }}
      >
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src="/images/offroot-logo.jpg"
              alt="OFF ROOT"
              style={{ height: 34, width: 34, objectFit: 'contain', borderRadius: 6 }}
            />
            <div>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--olive-dark)' }}>
                OFF ROOT™ Private Admin Portal
              </strong>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                Signed in as {user.username}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn-outline" onClick={loadPortalData}>
              <RefreshCw size={14} /> Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                background: 'var(--olive-dark)',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '9px 14px',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="container section-pad">
        {/* KPI Summary Cards */}
        <div className="cards-4-grid" style={{ marginBottom: 24 }}>
          <div className="trust-5-card" style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)' }}>
              <span>Total Inquiries</span>
              <MessageSquareText size={16} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--olive-dark)', marginTop: 4 }}>{counts.all}</div>
            <div style={{ fontSize: 11.5, color: 'var(--orange-primary)', fontWeight: 600 }}>
              {counts.new} new awaiting reply
            </div>
          </div>

          <div className="trust-5-card" style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)' }}>
              <span>Catalog Products</span>
              <Package size={16} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{kpis.totalProducts}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Active showcase items</div>
          </div>

          <div className="trust-5-card" style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)' }}>
              <span>Customer Reviews</span>
              <Star size={16} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{kpis.totalReviews}</div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Verified feedback entries</div>
          </div>

          <div className="trust-5-card" style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)' }}>
              <span>Newsletter Subscribers</span>
              <Users size={16} />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--sage-text)', marginTop: 4 }}>
              {kpis.totalSubscribers}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Email list signups</div>
          </div>
        </div>

        {/* Portal Tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {[
            { id: 'inquiries', label: `Inquiries (${counts.all})` },
            { id: 'catalog', label: `Catalog (${products.length})` },
            { id: 'reviews', label: `Reviews (${reviews.length})` },
            { id: 'subscribers', label: `Subscribers (${subscribers.length})` }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: '9px 18px',
                borderRadius: 999,
                border: '1px solid var(--border-tan)',
                background: activeTab === t.id ? 'var(--olive-dark)' : '#fff',
                color: activeTab === t.id ? '#fff' : 'var(--text-dark)',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer'
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <>
            <div
              style={{
                background: '#fff',
                border: '1px solid var(--border-tan)',
                borderRadius: 14,
                padding: 14,
                marginBottom: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12
              }}
            >
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['all', ...STATUS_OPTIONS].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    style={{
                      padding: '7px 14px',
                      borderRadius: 999,
                      border: '1px solid',
                      borderColor: statusFilter === st ? 'var(--olive-dark)' : 'var(--border-tan)',
                      background: statusFilter === st ? 'var(--olive-dark)' : 'var(--bg-ivory)',
                      color: statusFilter === st ? '#fff' : 'var(--text-dark)',
                      fontSize: 12,
                      fontWeight: 600,
                      textTransform: 'capitalize',
                      cursor: 'pointer'
                    }}
                  >
                    {st} ({counts[st] ?? 0})
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', flex: '1 1 260px', justifyContent: 'flex-end' }}>
                <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 300 }}>
                  <Search
                    size={15}
                    style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                  />
                  <input
                    type="text"
                    placeholder="Search name, email, product, ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px 8px 34px',
                      borderRadius: 8,
                      border: '1px solid var(--border-strong)',
                      fontSize: 13
                    }}
                  />
                </div>
                <button type="button" className="btn-outline" onClick={exportInquiriesCsv} disabled={inquiries.length === 0}>
                  <Download size={14} /> Export CSV
                </button>
              </div>
            </div>

            {loading ? (
              <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>Loading inquiries...</div>
            ) : inquiries.length === 0 ? (
              <div style={{ background: '#fff', border: '1px solid var(--border-tan)', borderRadius: 16, padding: 36, textAlign: 'center' }}>
                <strong>No inquiries matched this filter.</strong>
                <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                  New submissions from the OFF ROOT inquiry form will appear here immediately.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {inquiries.map((inq) => {
                  const badgeStyle = STATUS_BADGE_STYLES[inq.status] || STATUS_BADGE_STYLES.new;
                  return (
                    <div
                      key={inq.id}
                      style={{
                        background: '#fff',
                        border: '1px solid var(--border-tan)',
                        borderRadius: 16,
                        padding: 'clamp(14px, 2.5vw, 20px)',
                        boxShadow: 'var(--shadow-card)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 16 }}>{inq.full_name}</strong>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '2px 9px',
                                borderRadius: 999,
                                background: 'var(--olive-tint)',
                                color: 'var(--olive-dark)'
                              }}
                            >
                              {inq.inquiry_number}
                            </span>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                padding: '2px 9px',
                                borderRadius: 999,
                                background: badgeStyle.bg,
                                color: badgeStyle.color,
                                border: `1px solid ${badgeStyle.border}`,
                                textTransform: 'capitalize'
                              }}
                            >
                              {inq.status}
                            </span>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                            {inq.inquiry_type}
                            {inq.product_interest ? ` • Product: ${inq.product_interest}` : ''}
                            {inq.quantity_estimate ? ` • Qty: ${inq.quantity_estimate}` : ''}
                            {` • ${inq.created_at}`}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <select
                            aria-label={`Status for ${inq.inquiry_number}`}
                            value={inq.status}
                            onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                            style={{
                              padding: '6px 10px',
                              borderRadius: 8,
                              border: '1px solid var(--border-strong)',
                              background: 'var(--bg-ivory)',
                              fontSize: 13,
                              fontWeight: 600,
                              textTransform: 'capitalize'
                            }}
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            aria-label={`Delete ${inq.inquiry_number}`}
                            onClick={() => handleDeleteInquiry(inq.id)}
                            style={{
                              background: '#fff',
                              border: '1px solid var(--border-tan)',
                              borderRadius: 8,
                              padding: '6px 8px',
                              color: '#991B1B',
                              cursor: 'pointer'
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 13, marginBottom: 12 }}>
                        <a href={`mailto:${inq.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--olive-dark)', fontWeight: 600 }}>
                          <Mail size={14} /> {inq.email}
                        </a>
                        <a href={`tel:${inq.phone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--olive-dark)', fontWeight: 600 }}>
                          <Phone size={14} /> {inq.phone}
                        </a>
                        {inq.company_or_city && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)' }}>
                            <MapPin size={14} /> {inq.company_or_city}
                          </span>
                        )}
                      </div>

                      <div
                        style={{
                          background: 'var(--bg-ivory)',
                          border: '1px solid var(--border-tan)',
                          borderRadius: 10,
                          padding: 12,
                          fontSize: 14,
                          marginBottom: 12,
                          whiteSpace: 'pre-line'
                        }}
                      >
                        {inq.message}
                      </div>

                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <input
                          type="text"
                          placeholder="Add internal follow-up notes..."
                          value={notesDraft[inq.id] ?? ''}
                          onChange={(e) => setNotesDraft((prev) => ({ ...prev, [inq.id]: e.target.value }))}
                          style={{
                            flex: '1 1 220px',
                            minWidth: 0,
                            padding: '8px 10px',
                            borderRadius: 8,
                            border: '1px solid var(--border-strong)',
                            fontSize: 13
                          }}
                        />
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => handleSaveNotes(inq.id)}
                        >
                          <Save size={14} /> Save Note
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* TAB 2: CATALOG */}
        {activeTab === 'catalog' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {products.map((prod) => {
              const draft = productDrafts[prod.id] || {};
              return (
                <div
                  key={prod.id}
                  style={{
                    background: '#fff',
                    border: '1px solid var(--border-tan)',
                    borderRadius: 14,
                    padding: 16
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                    <span className="benefit-tag">{prod.category}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Slug: <code>{prod.slug}</code> • {prod.variants?.length || 0} pack formats
                    </span>
                  </div>

                  <div className="form-grid-3" style={{ marginBottom: 10 }}>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      Display Name
                      <input
                        value={draft.shortTitle ?? ''}
                        onChange={(e) =>
                          setProductDrafts((prev) => ({
                            ...prev,
                            [prod.id]: { ...prev[prod.id], shortTitle: e.target.value }
                          }))
                        }
                        style={{ ...portalInputStyle, marginTop: 4 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      Subtitle
                      <input
                        value={draft.subtitle ?? ''}
                        onChange={(e) =>
                          setProductDrafts((prev) => ({
                            ...prev,
                            [prod.id]: { ...prev[prod.id], subtitle: e.target.value }
                          }))
                        }
                        style={{ ...portalInputStyle, marginTop: 4 }}
                      />
                    </label>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      Origin
                      <input
                        value={draft.origin ?? ''}
                        onChange={(e) =>
                          setProductDrafts((prev) => ({
                            ...prev,
                            [prod.id]: { ...prev[prod.id], origin: e.target.value }
                          }))
                        }
                        style={{ ...portalInputStyle, marginTop: 4 }}
                      />
                    </label>
                  </div>

                  <button type="button" className="btn-outline" onClick={() => handleSaveProduct(prod.id)}>
                    <Save size={14} /> Save Product Details
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: REVIEWS */}
        {activeTab === 'reviews' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {reviews.map((rev) => (
              <div
                key={rev.id}
                style={{
                  background: '#fff',
                  border: '1px solid var(--border-tan)',
                  borderRadius: 14,
                  padding: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ flex: '1 1 260px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <strong>{rev.author_name}</strong>
                    <span style={{ fontSize: 12, color: 'var(--olive-dark)', fontWeight: 700 }}>
                      {rev.rating} ★
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {rev.location} • {rev.created_at}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{rev.title}</div>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>{rev.body}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteReview(rev.id)}
                  className="btn-outline"
                  style={{ color: '#991B1B' }}
                >
                  <Trash2 size={14} /> Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: SUBSCRIBERS */}
        {activeTab === 'subscribers' && (
          <div style={{ background: '#fff', border: '1px solid var(--border-tan)', borderRadius: 16, padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <strong>Newsletter Subscribers ({subscribers.length})</strong>
              <button type="button" className="btn-outline" onClick={exportSubscribersCsv} disabled={subscribers.length === 0}>
                <Download size={14} /> Export CSV
              </button>
            </div>
            {subscribers.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>No newsletter subscribers yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 8 }}>
                {subscribers.map((s) => (
                  <div key={s.id} style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-tan)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <strong>{s.email}</strong>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.created_at}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

const portalInputStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--border-strong)',
  background: '#fff',
  fontSize: 14
};
