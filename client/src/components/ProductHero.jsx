import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Check,
  FileText,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ShieldCheck,
  X
} from 'lucide-react';
import SafeImage from './SafeImage.jsx';

export default function ProductHero({ product, onInquireProduct }) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [openAccordion, setOpenAccordion] = useState('description');
  const [chartModalOpen, setChartModalOpen] = useState(false);

  if (!product) return null;

  const images = product.images || [];
  const variants = product.variants || [];
  const visibleAccordions = (product.accordions || []).filter((a) => a.key !== 'shipping');

  return (
    <section className="container">
      {/* Breadcrumbs */}
      <div className="breadcrumbs">
        <Link to="/">Home</Link>
        <span>›</span>
        <Link to="/collections">Products</Link>
        <span>›</span>
        <span style={{ color: 'var(--text-dark)', fontWeight: 500 }}>{product.title}</span>
      </div>

      <div className="product-hero-grid">
        {/* Left Sticky Gallery */}
        <div className="gallery-sticky">
          <div className="thumb-rail">
            {images.map((imgUrl, idx) => (
              <button
                key={imgUrl + idx}
                type="button"
                className={`thumb-btn ${idx === activeImageIdx ? 'active' : ''}`}
                onClick={() => setActiveImageIdx(idx)}
                aria-label={`View gallery item ${idx + 1}`}
              >
                <SafeImage src={imgUrl} alt={`${product.short_title} view ${idx + 1}`} />
              </button>
            ))}
          </div>

          <div className="main-stage">
            <SafeImage
              src={images[activeImageIdx]}
              alt={`${product.short_title} ${activeImageIdx + 1}`}
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="carousel-arrow prev"
                  aria-label="Previous image"
                  onClick={() => setActiveImageIdx((i) => (i - 1 + images.length) % images.length)}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="carousel-arrow next"
                  aria-label="Next image"
                  onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
                >
                  <ChevronRight size={18} />
                </button>
                <div className="stage-counter">
                  Item {activeImageIdx + 1} of {images.length}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Scrollable Product Showcase Details (No Sell / No Discounts) */}
        <div>
          <div className="brand-kicker">{product.brand}™ • Cold-Pressed Desert Botanical</div>
          <h1 className="product-h1">{product.title}</h1>

          <a href="#reviews-section" className="rating-pill">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--olive-dark)' }}>
              <Star size={15} fill="var(--olive-dark)" stroke="var(--olive-dark)" />
              {product.rating_avg}
            </span>
            <span style={{ color: 'var(--border-strong)' }}>|</span>
            <span>({product.rating_count})</span>
            <span className="verified-badge">
              <Check size={11} strokeWidth={3} /> Verified
            </span>
          </a>

          <div className="benefit-tags-row">
            {(product.benefit_tags || []).map((tag) => (
              <span key={tag} className="benefit-tag">
                {tag}
              </span>
            ))}
          </div>

          <p style={{ margin: '0 0 14px', color: 'var(--text-muted)', fontSize: 14 }}>
            {product.description}
          </p>

          {/* GOOD FOR Strip */}
          <div className="good-for-strip">
            <strong style={{ color: 'var(--olive-dark)', marginRight: 6 }}>GOOD FOR:</strong>
            <span>{product.good_for}</span>
          </div>

          {/* Available Formats (Informational only — no pricing/discounts) */}
          {variants.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: 15, display: 'block', marginBottom: 10 }}>
                Available Pack Formats
              </strong>
              <div className="pack-grid">
                {variants.map((v) => (
                  <div
                    key={v.id}
                    className="pack-card"
                    style={{ cursor: 'default', paddingTop: 14 }}
                  >
                    <img
                      src={v.image_url || images[0]}
                      alt={v.label}
                      className="pack-thumb"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.25 }}>
                        {v.label}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                        SKU: {v.sku}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Direct Inquiry CTA */}
          <div style={{ marginTop: 18 }}>
            <a
              href="#inquiry-section"
              className="btn-orange"
              style={{ width: '100%', padding: '15px 24px', fontSize: 16 }}
              onClick={() => onInquireProduct?.(product.short_title)}
            >
              SEND PRODUCT INQUIRY <ArrowRight size={18} />
            </a>
          </div>

          {/* Supplement Chart & FSSAI Badges */}
          <div
            style={{
              marginTop: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
              padding: '12px 14px',
              background: '#fff',
              borderRadius: 12,
              border: '1px solid var(--border-tan)'
            }}
          >
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn-outline" onClick={() => setChartModalOpen(true)}>
                <FileText size={14} /> Nutrition &amp; Supplement Chart
              </button>
              <a href="#inquiry-section" className="btn-outline" onClick={() => onInquireProduct?.(product.short_title)}>
                <FlaskConical size={14} /> Request Lab Report
              </a>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, fontWeight: 600 }}>
              <span className="verified-badge">
                <ShieldCheck size={13} /> FSSAI: {product.fssai}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>Origin: {product.origin}</span>
            </div>
          </div>

          {/* Servings & Pulp Info Cards */}
          <div className="info-mini-grid">
            <div className="info-mini-card">
              <img
                src="/images/offroot-morning-ritual.png"
                alt="30ml serving morning ritual"
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{product.servings_note}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Pour 30 ml concentrate in 150 ml chilled water daily
                </div>
              </div>
            </div>
            <div className="info-mini-card">
              <img
                src="/images/offroot-bottle-back.png"
                alt="Natural fruit pulp nutrition facts"
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>Pure Unrefined Pulp</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {product.residue_note}
                </div>
              </div>
            </div>
          </div>

          {/* Product Information Accordions */}
          <div className="accordion-list">
            {visibleAccordions.map((acc) => {
              const isOpen = openAccordion === acc.key;
              return (
                <div key={acc.key} className="accordion-item">
                  <button
                    type="button"
                    className="accordion-trigger"
                    onClick={() => setOpenAccordion(isOpen ? '' : acc.key)}
                  >
                    <span>{acc.title}</span>
                    {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                  </button>
                  {isOpen && <div className="accordion-body">{acc.content}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Supplement Chart Modal */}
      {chartModalOpen && (
        <div className="modal-backdrop" onClick={() => setChartModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 18 }}>Nutritional &amp; Supplement Chart</h3>
              <button
                type="button"
                onClick={() => setChartModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border-tan)' }}>
              <SafeImage src={product.supplement_chart_url} alt="Supplement Chart" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
