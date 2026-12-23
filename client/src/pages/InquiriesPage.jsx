import React, { useState, useEffect, useCallback } from 'react';
import { MessageSquareText, Search, RefreshCw, Trash2, Mail, Phone, MapPin, Save } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';

const STATUS_OPTIONS = ['new', 'contacted', 'qualified', 'closed'];

const STATUS_BADGE_STYLES = {
  new: { bg: '#FFF1F2', color: '#9F1239', border: '#FECDD3' },
  contacted: { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
  qualified: { bg: '#E5F2E8', color: '#265C38', border: '#BBF7D0' },
  closed: { bg: '#F3F4F6', color: '#4B5563', border: '#E5E7EB' }
};

export default function InquiriesPage() {
  const { showToast } = useCart();
  const [inquiries, setInquiries] = useState([]);
  const [counts, setCounts] = useState({ all: 0, new: 0, contacted: 0, qualified: 0, closed: 0 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [notesDraft, setNotesDraft] = useState({});
  const [loading, setLoading] = useState(true);

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (searchTerm.trim()) params.set('q', searchTerm.trim());

      const res = await apiFetch(`/api/inquiries?${params.toString()}`);
      setInquiries(res.inquiries || []);
      if (res.counts) setCounts(res.counts);
      const nextDrafts = {};
      (res.inquiries || []).forEach((inq) => {
        nextDrafts[inq.id] = inq.admin_notes || '';
      });
      setNotesDraft(nextDrafts);
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm, showToast]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  const handleStatusChange = async (id, status) => {
    try {
      await apiFetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      showToast(`Inquiry marked as ${status}`);
      loadInquiries();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveNotes = async (id) => {
    try {
      await apiFetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ adminNotes: notesDraft[id] || '' })
      });
      showToast('Notes saved');
      loadInquiries();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiFetch(`/api/inquiries/${id}`, { method: 'DELETE' });
      showToast('Inquiry deleted');
      loadInquiries();
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <main className="container section-pad">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--orange-primary)', textTransform: 'uppercase' }}>
            Customer &amp; Partner Leads
          </div>
          <h1 style={{ fontSize: 'clamp(22px, 3vw, 30px)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <MessageSquareText size={26} color="var(--olive-dark)" />
            All Inquiries ({counts.all})
          </h1>
        </div>
        <button type="button" className="btn-outline" onClick={loadInquiries}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="cards-4-grid" style={{ marginBottom: 24 }}>
        <div className="trust-5-card" style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Total Inquiries</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--olive-dark)', marginTop: 4 }}>{counts.all}</div>
        </div>
        <div className="trust-5-card" style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>New Leads</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--orange-primary)', marginTop: 4 }}>{counts.new}</div>
        </div>
        <div className="trust-5-card" style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Contacted</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#92400E', marginTop: 4 }}>{counts.contacted}</div>
        </div>
        <div className="trust-5-card" style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Qualified / Closed</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--sage-text)', marginTop: 4 }}>
            {counts.qualified + counts.closed}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div
        style={{
          background: '#fff',
          border: '1px solid var(--border-tan)',
          borderRadius: 14,
          padding: 14,
          marginBottom: 20,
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

        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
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
      </div>

      {/* Inquiries List */}
      {loading ? (
        <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>Loading inquiries...</div>
      ) : inquiries.length === 0 ? (
        <div style={{ background: '#fff', border: '1px solid var(--border-tan)', borderRadius: 16, padding: 36, textAlign: 'center' }}>
          <strong>No inquiries matched this filter.</strong>
          <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
            New submissions from the storefront Inquiry Section will appear here immediately.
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
                {/* Card Top Row */}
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
                      onClick={() => handleDelete(inq.id)}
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

                {/* Contact Info Row */}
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

                {/* Inquiry Message */}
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

                {/* Internal Admin Notes */}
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
    </main>
  );
}
