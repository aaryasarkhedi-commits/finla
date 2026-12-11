import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import SafeImage from './SafeImage.jsx';

export default function FaqSection({ faqs = [] }) {
  const [openId, setOpenId] = useState(faqs[0]?.id || 1);

  return (
    <section className="section-pad" style={{ paddingTop: 12 }}>
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))',
            gap: 40,
            alignItems: 'start'
          }}
        >
          {/* Left Intro & Branch Illustration */}
          <div>
            <h2 className="section-heading" style={{ textAlign: 'left' }}>FAQs</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
              Everything you need to know about dosage, Ladakh sourcing, natural berry oil particles, lab reports, and delivery.
            </p>
            <div
              style={{
                maxWidth: 340,
                borderRadius: 16,
                overflow: 'hidden',
                background: '#fff',
                border: '1px solid var(--border-tan)',
                padding: 16
              }}
            >
              <SafeImage
                src="https://wellwithlife.com/cdn/shop/files/branch-sea-buckthorn-isolated-white-background_1_500x.png"
                alt="Sea Buckthorn Branch Illustration"
              />
            </div>
          </div>

          {/* Right 8 Expandable Questions */}
          <div
            style={{
              background: '#fff',
              borderRadius: 16,
              border: '1px solid var(--border-tan)',
              padding: '8px 22px',
              boxShadow: 'var(--shadow-card)'
            }}
          >
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="accordion-item">
                  <button
                    type="button"
                    className="accordion-trigger"
                    style={{ textTransform: 'none', fontSize: 15 }}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                  >
                    <span>{faq.question}</span>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isOpen && (
                    <div className="accordion-body" style={{ fontSize: 14 }}>
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
