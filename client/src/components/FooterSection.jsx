import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { useCart } from '../context/CartContext.jsx';

export default function FooterSection() {
  const { showToast } = useCart();
  const [email, setEmail] = useState('');
  const [subMsg, setSubMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/content/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      setSubMsg(res.message);
      setEmail('');
      showToast('Subscribed to WellWith updates!');
    } catch (err) {
      setSubMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Contact Strip */}
      <section
        style={{
          background: '#fff',
          borderTop: '1px solid var(--border-tan)',
          padding: '28px 0'
        }}
      >
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 20
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="olive-circle-icon" style={{ width: 44, height: 44, margin: 0 }}>
              <Phone size={18} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Inquiry Helpline</div>
              <strong style={{ fontSize: 15 }}>08040363880</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="olive-circle-icon" style={{ width: 44, height: 44, margin: 0 }}>
              <Mail size={18} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Email Support</div>
              <strong style={{ fontSize: 15 }}>care@wellwithlife.com</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="olive-circle-icon" style={{ width: 44, height: 44, margin: 0 }}>
              <MapPin size={18} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Registered Office</div>
              <strong style={{ fontSize: 13 }}>Greater Noida, Uttar Pradesh, India</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Botanical Green Footer */}
      <footer className="site-footer" style={{ paddingBottom: 32 }}>
        <div className="container">
          <div className="footer-grid">
            {/* Brand + Newsletter */}
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 700, color: '#fff', marginBottom: 10 }}>
                <img
                  src="/images/offroot-logo.jpg"
                  alt="Brand Logo"
                  style={{ height: 38, width: 38, objectFit: 'contain', background: '#fff', borderRadius: 8, padding: 3 }}
                />
                <span>wellwith<sup style={{ color: 'var(--orange-primary)', fontSize: 12 }}>™</sup></span>
              </div>
              <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 0 }}>
                Cold-pressed desert botanicals crafted for honest, lab-tested daily wellness nutrition.
              </p>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.68)', marginBottom: 16 }}>
                WELLWITH INDIA PVT. LTD. • CIN: U10799DL2021PTC383163
              </div>

              <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <input
                  type="email"
                  required
                  placeholder="E-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    flex: '1 1 180px',
                    minWidth: 0,
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: '1px solid rgba(255,255,255,0.3)',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    fontSize: 14
                  }}
                />
                <button
                  type="submit"
                  className="btn-orange"
                  disabled={submitting}
                  style={{ padding: '10px 18px', fontSize: 13 }}
                >
                  SUBSCRIBE
                </button>
              </form>
              {subMsg && (
                <div style={{ fontSize: 12, color: 'var(--gold-badge)', marginTop: 8 }}>{subMsg}</div>
              )}
            </div>

            {/* Information */}
            <div>
              <h4 style={{ fontSize: 15, marginBottom: 14, color: '#fff' }}>Information</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13, opacity: 0.85 }}>
                <li><a href="/#our-story">About Desert Sourcing</a></li>
                <li><a href="/#monks-journal">The Wellness Journal</a></li>
                <li><a href="/#reviews-section">Verified Reviews</a></li>
                <li><a href="/#inquiry-section">Send Product Inquiry</a></li>
              </ul>
            </div>

            {/* Happy To Assist You */}
            <div>
              <h4 style={{ fontSize: 15, marginBottom: 14, color: '#fff' }}>Inquiries &amp; Support</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13, opacity: 0.85 }}>
                <li><a href="/#inquiry-section">Bulk &amp; Wholesale Inquiry</a></li>
                <li><Link to="/inquiries">View All Inquiries</Link></li>
                <li><a href="mailto:care@wellwithlife.com">Contact Team</a></li>
                <li><a href="#top">Terms &amp; Privacy Policy</a></li>
              </ul>
            </div>

            {/* Collections */}
            <div>
              <h4 style={{ fontSize: 15, marginBottom: 14, color: '#fff' }}>Catalog</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13, opacity: 0.85 }}>
                <li><Link to="/">Desert Prickly Pear 500ml</Link></li>
                <li><Link to="/collections?category=Super%20Nutrition">Super Nutrition</Link></li>
                <li><Link to="/collections?category=Super%20Supplements">Super Supplements</Link></li>
                <li><Link to="/collections?category=Super%20Self-Care">Super Self-Care</Link></li>
              </ul>
            </div>
          </div>

          <div
            style={{
              marginTop: 32,
              paddingTop: 20,
              borderTop: '1px solid rgba(255,255,255,0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12
            }}
          >
            <div style={{ fontSize: 12, opacity: 0.8 }}>
              Direct Inquiry &amp; Wholesale Showcase Portal
            </div>
            <div style={{ fontSize: 12, opacity: 0.72 }}>
              © 2026 WellWith India Pvt. Ltd. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
