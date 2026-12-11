import React, { useState, useEffect, useCallback } from 'react';
import { Star, Check, ThumbsUp, X } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';
import SafeImage from './SafeImage.jsx';

const SORT_TABS = [
  { id: 'recent', label: 'Most Recent' },
  { id: 'highest', label: 'Highest Rating' },
  { id: 'lowest', label: 'Lowest Rating' },
  { id: 'pictures', label: 'Only Pictures' },
  { id: 'pictures-first', label: 'Pictures First' },
  { id: 'helpful', label: 'Most Helpful' }
];

export default function ReviewsSection({ productId = 1 }) {
  const { showToast } = useCart();
  const [sort, setSort] = useState('recent');
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ average: 4.72, totalCount: 912, breakdown: { 5: 7, 4: 2, 3: 1, 2: 0, 1: 0 } });
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    authorName: '',
    authorEmail: '',
    location: '',
    rating: 5,
    title: '',
    body: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    try {
      const data = await apiFetch(`/api/reviews?productId=${productId}&sort=${sort}`);
      setReviews(data.reviews || []);
      if (data.summary) setSummary(data.summary);
    } catch (err) {
      console.error('Failed to fetch reviews:', err);
    }
  }, [productId, sort]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleHelpful = async (reviewId) => {
    try {
      const res = await apiFetch(`/api/reviews/${reviewId}/helpful`, { method: 'POST' });
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, helpful_count: res.helpful_count } : r))
      );
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({ productId, ...form })
      });
      setModalOpen(false);
      setForm({ authorName: '', authorEmail: '', location: '', rating: 5, title: '', body: '' });
      showToast('Thank you! Your review has been published.');
      await loadReviews();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const totalBreakdown = Object.values(summary.breakdown || {}).reduce((a, b) => a + b, 0) || 1;
  const photoGallery = reviews.flatMap((r) => r.media_urls || []).slice(0, 6);

  return (
    <section id="reviews-section" className="section-pad">
      <div className="container">
        <div
          style={{
            background: '#fff',
            borderRadius: 20,
            border: '1px solid var(--border-tan)',
            padding: '32px 28px',
            boxShadow: 'var(--shadow-card)'
          }}
        >
          <h2 className="section-heading">Customer Reviews</h2>

          {/* Rating Summary + Histogram + Write CTA */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 24,
              alignItems: 'center',
              padding: '20px 0 28px',
              borderBottom: '1px solid var(--border-tan)'
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 42, fontWeight: 700, color: 'var(--olive-dark)', lineHeight: 1 }}>
                {summary.average}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 3, margin: '8px 0' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={18} fill="var(--olive-dark)" stroke="var(--olive-dark)" />
                ))}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Based on <strong>{summary.totalCount}</strong> verified reviews
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = summary.breakdown?.[star] || 0;
                const pct = Math.round((count / totalBreakdown) * 100);
                return (
                  <div key={star} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ width: 32, fontWeight: 600 }}>{star} ★</span>
                    <div
                      style={{
                        flex: 1,
                        height: 9,
                        background: 'var(--border-tan)',
                        borderRadius: 999,
                        overflow: 'hidden'
                      }}
                    >
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--olive-dark)' }} />
                    </div>
                    <span style={{ width: 28, textAlign: 'right', color: 'var(--text-muted)' }}>{count}</span>
                  </div>
                );
              })}
            </div>

            <div style={{ textAlign: 'center' }}>
              <button type="button" className="btn-olive-pill" onClick={() => setModalOpen(true)}>
                Write a review
              </button>
            </div>
          </div>

          {/* Customer Photo Gallery */}
          {photoGallery.length > 0 && (
            <div style={{ padding: '20px 0', borderBottom: '1px solid var(--border-tan)' }}>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>Customer Photos</div>
              <div style={{ display: 'flex', gap: 10, overflowX: 'auto' }}>
                {photoGallery.map((url, idx) => (
                  <div
                    key={url + idx}
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: 10,
                      overflow: 'hidden',
                      border: '1px solid var(--border-tan)',
                      flexShrink: 0
                    }}
                  >
                    <SafeImage src={url} alt={`Customer photo ${idx + 1}`} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filter / Sort Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '20px 0' }}>
            {SORT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSort(tab.id)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 999,
                  border: '1px solid',
                  borderColor: sort === tab.id ? 'var(--olive-dark)' : 'var(--border-tan)',
                  background: sort === tab.id ? 'var(--olive-dark)' : 'var(--bg-ivory)',
                  color: sort === tab.id ? '#fff' : 'var(--text-dark)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 3-Column Verified Review Cards */}
          <div className="cards-3-grid">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                style={{
                  background: 'var(--bg-ivory)',
                  border: '1px solid var(--border-tan)',
                  borderRadius: 14,
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={14}
                        fill={n <= rev.rating ? 'var(--olive-dark)' : 'none'}
                        stroke="var(--olive-dark)"
                      />
                    ))}
                  </div>
                  {rev.verified && (
                    <span className="verified-badge">
                      <Check size={10} strokeWidth={3} /> Verified
                    </span>
                  )}
                </div>

                <div>
                  <strong style={{ fontSize: 15 }}>{rev.title}</strong>
                  <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
                    {rev.body}
                  </p>
                </div>

                {rev.media_urls?.length > 0 && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    {rev.media_urls.map((img, i) => (
                      <div key={i} style={{ width: 64, height: 64, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-tan)' }}>
                        <SafeImage src={img} alt="Review attachment" />
                      </div>
                    ))}
                  </div>
                )}

                <div
                  style={{
                    marginTop: 'auto',
                    paddingTop: 10,
                    borderTop: '1px solid var(--border-tan)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12
                  }}
                >
                  <div>
                    <strong>{rev.author_name}</strong>
                    <span style={{ color: 'var(--text-muted)' }}> • {rev.location || 'India'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleHelpful(rev.id)}
                    style={{
                      background: '#fff',
                      border: '1px solid var(--border-tan)',
                      borderRadius: 999,
                      padding: '4px 10px',
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4
                    }}
                  >
                    <ThumbsUp size={12} /> {rev.helpful_count}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Write a Review Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 19 }}>Write a Verified Review</h3>
              <button type="button" onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 4 }}>Rating</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, rating: n }))}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                    >
                      <Star size={24} fill={n <= form.rating ? 'var(--olive-dark)' : 'none'} stroke="var(--olive-dark)" />
                    </button>
                  ))}
                </div>
              </div>

              <input
                required
                placeholder="Your Name *"
                value={form.authorName}
                onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))}
                style={inputStyle}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={form.authorEmail}
                  onChange={(e) => setForm((f) => ({ ...f, authorEmail: e.target.value }))}
                  style={inputStyle}
                />
                <input
                  placeholder="City (e.g., Pune)"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  style={inputStyle}
                />
              </div>
              <input
                required
                placeholder="Review Title *"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                style={inputStyle}
              />
              <textarea
                required
                rows={4}
                placeholder="Share your experience with WellWith Sea Buckthorn Juice *"
                value={form.body}
                onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                style={inputStyle}
              />

              <button type="submit" className="btn-orange" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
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
