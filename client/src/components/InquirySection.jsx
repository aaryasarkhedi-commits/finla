import React, { useState, useEffect } from 'react';
import { Send, CheckCircle2, Building2, ShieldCheck, FlaskConical } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';

const INQUIRY_TYPES = [
  'Product Inquiry',
  'Wholesale / Retail',
  'Distributorship',
  'Private Label / Bulk',
  'General Question'
];

export default function InquirySection({ products = [], preselectedProduct = '' }) {
  const { showToast } = useCart();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    companyOrCity: '',
    inquiryType: 'Product Inquiry',
    productInterest: preselectedProduct || products[0]?.short_title || 'Desert Prickly Pear Concentrate 500ml',
    quantityEstimate: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedInquiry, setSubmittedInquiry] = useState(null);

  useEffect(() => {
    if (preselectedProduct) {
      setForm((prev) => ({ ...prev, productInterest: preselectedProduct }));
    }
  }, [preselectedProduct]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setSubmittedInquiry(res.inquiry);
      showToast(`Inquiry ${res.inquiry.inquiry_number} submitted!`);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        companyOrCity: '',
        inquiryType: 'Product Inquiry',
        productInterest: preselectedProduct || products[0]?.short_title || 'Desert Prickly Pear Concentrate 500ml',
        quantityEstimate: '',
        message: ''
      });
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="inquiry-section" className="section-pad">
      <div className="container">
        <div
          className="reviews-shell"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(290px, 100%), 1fr))',
            gap: 'clamp(24px, 4vw, 44px)',
            alignItems: 'start'
          }}
        >
          {/* Left Editorial Intro */}
          <div>
            <span className="benefit-tag" style={{ display: 'inline-block', marginBottom: 10 }}>
              DIRECT PRODUCT &amp; PARTNERSHIP INQUIRY
            </span>
            <h2 className="section-heading" style={{ textAlign: 'left', marginBottom: 10 }}>
              Interested in Our Concentrates? Let&apos;s Connect.
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: 0, marginBottom: 22 }}>
              We currently operate on an inquiry-first model. Whether you are looking for personal product information, bulk wellness supply, clinic distribution, or retail partnerships, send us your requirement and our team will reach back within 24 hours.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="info-mini-card">
                <div className="olive-circle-icon" style={{ width: 42, height: 42, margin: 0 }}>
                  <Building2 size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: 14 }}>Wholesale &amp; Retail Partnerships</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Direct supply for organic stores, wellness clinics, and distributors.
                  </div>
                </div>
              </div>

              <div className="info-mini-card">
                <div className="olive-circle-icon" style={{ width: 42, height: 42, margin: 0 }}>
                  <FlaskConical size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: 14 }}>Lab Reports &amp; Nutrition Specs</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Request batch certificates, FSSAI documentation, and formulation sheets.
                  </div>
                </div>
              </div>

              <div className="info-mini-card">
                <div className="olive-circle-icon" style={{ width: 42, height: 42, margin: 0 }}>
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <strong style={{ fontSize: 14 }}>Fast Response Guarantee</strong>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    Every inquiry receives a tracked reference ID and dedicated callback.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Inquiry Form */}
          <div
            style={{
              background: 'var(--bg-ivory)',
              border: '1px solid var(--border-tan)',
              borderRadius: 16,
              padding: 'clamp(16px, 3vw, 24px)'
            }}
          >
            {submittedInquiry ? (
              <div style={{ textAlign: 'center', padding: '16px 8px' }}>
                <CheckCircle2 size={50} color="var(--sage-text)" style={{ margin: '0 auto 12px' }} />
                <h3 style={{ fontSize: 21, marginBottom: 6 }}>Inquiry Received!</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 0 }}>
                  Thank you, <strong>{submittedInquiry.full_name}</strong>. Our team will get back to you at{' '}
                  <strong>{submittedInquiry.email}</strong> or <strong>{submittedInquiry.phone}</strong>.
                </p>

                <div
                  style={{
                    background: '#fff',
                    border: '1px solid var(--border-tan)',
                    borderRadius: 12,
                    padding: 14,
                    margin: '16px 0',
                    textAlign: 'left',
                    fontSize: 13
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span>Reference ID:</span>
                    <strong>{submittedInquiry.inquiry_number}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span>Type:</span>
                    <strong>{submittedInquiry.inquiry_type}</strong>
                  </div>
                  {submittedInquiry.product_interest && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Product:</span>
                      <strong>{submittedInquiry.product_interest}</strong>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn-olive-pill"
                  onClick={() => setSubmittedInquiry(null)}
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h3 style={{ fontSize: 19, marginBottom: 2 }}>Send an Inquiry</h3>
                <p style={{ margin: '0 0 6px', fontSize: 13, color: 'var(--text-muted)' }}>
                  Fill out the form below — no purchase required.
                </p>

                <div className="form-grid-2">
                  <input
                    required
                    placeholder="Full Name *"
                    value={form.fullName}
                    onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    style={inputStyle}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    style={inputStyle}
                  />
                </div>

                <div className="form-grid-2">
                  <input
                    required
                    placeholder="Phone / WhatsApp Number *"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    style={inputStyle}
                  />
                  <input
                    placeholder="City or Business Name"
                    value={form.companyOrCity}
                    onChange={(e) => setForm((f) => ({ ...f, companyOrCity: e.target.value }))}
                    style={inputStyle}
                  />
                </div>

                <div className="form-grid-2">
                  <select
                    aria-label="Inquiry Type"
                    value={form.inquiryType}
                    onChange={(e) => setForm((f) => ({ ...f, inquiryType: e.target.value }))}
                    style={inputStyle}
                  >
                    {INQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>

                  <select
                    aria-label="Product of Interest"
                    value={form.productInterest}
                    onChange={(e) => setForm((f) => ({ ...f, productInterest: e.target.value }))}
                    style={inputStyle}
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.short_title}>{p.short_title}</option>
                    ))}
                    <option value="Full Product Catalog">Full Product Catalog</option>
                  </select>
                </div>

                <input
                  placeholder="Estimated Quantity / Requirement (e.g., 10 bottles, monthly clinic supply)"
                  value={form.quantityEstimate}
                  onChange={(e) => setForm((f) => ({ ...f, quantityEstimate: e.target.value }))}
                  style={inputStyle}
                />

                <textarea
                  required
                  rows={4}
                  placeholder="Tell us about your inquiry, location, or questions *"
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  style={inputStyle}
                />

                <button type="submit" className="btn-orange" disabled={submitting} style={{ width: '100%' }}>
                  <Send size={16} /> {submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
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
