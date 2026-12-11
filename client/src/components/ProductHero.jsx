import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Check,
  Copy,
  FileText,
  FlaskConical,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ShieldCheck,
  X
} from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../api/client.js';
import SafeImage from './SafeImage.jsx';

export default function ProductHero({
  product,
  fbtProducts = [],
  selectedVariantId,
  onSelectVariant,
  atcSectionRef
}) {
  const { addItem, addBundle, applyCoupon, showToast } = useCart();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [openAccordion, setOpenAccordion] = useState('description');
  const [copiedCode, setCopiedCode] = useState(false);
  const [chartModalOpen, setChartModalOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(14 * 3600 + 42 * 60 + 18);

  // FBT state: tracks checked items and chosen variant per product
  const [fbtSelected, setFbtSelected] = useState({});
  const [fbtVariants, setFbtVariants] = useState({});

  useEffect(() => {
    const initialChecked = {};
    const initialVars = {};
    fbtProducts.forEach((p) => {
      initialChecked[p.id] = true;
      if (p.variants?.[0]) initialVars[p.id] = p.variants[0].id;
    });
    setFbtSelected(initialChecked);
    setFbtVariants(initialVars);
  }, [fbtProducts]);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 12 * 3600));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  if (!product) return null;

  const images = product.images || [];
  const variants = product.variants || [];
  const selectedVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleCopyCoupon = () => {
    navigator.clipboard?.writeText('WELLCOME5').catch(() => {});
    setCopiedCode(true);
    showToast('Coupon WELLCOME5 copied!');
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleApplyCouponNow = async () => {
    try {
      await applyCoupon('WELLCOME5');
      showToast('WELLCOME5 (5% OFF) applied to your cart!');
    } catch (err) {
      showToast(err.message);
    }
  };

  const fbtItemsToBundle = fbtProducts
    .filter((p) => fbtSelected[p.id])
    .map((p) => {
      const vId = fbtVariants[p.id] || p.variants?.[0]?.id;
      const v = p.variants?.find((item) => item.id === vId) || p.variants?.[0];
      return { product: p, variant: v };
    })
    .filter((x) => x.variant);

  const fbtTotal = fbtItemsToBundle.reduce((sum, x) => sum + Number(x.variant.price), 0);
  const fbtMrp = fbtItemsToBundle.reduce((sum, x) => sum + Number(x.variant.mrp), 0);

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

        {/* Right Scrollable Product Details */}
        <div>
          <div className="brand-kicker">{product.brand}™ • Wild Ladakh Harvest</div>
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

          <p style={{ margin: '0 0 12px', color: 'var(--text-muted)', fontSize: 14 }}>
            {product.description}
          </p>

          {/* Offer Countdown Banner */}
          <div className="countdown-offer-box">
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#8A343B' }}>
                🔥 GET UPTO 40% OFF! + FREE SHIPPING
              </div>
              <div style={{ fontSize: 12, color: '#6E3B3F' }}>
                Limited-time Black Friday Wellness Pack Offer
              </div>
            </div>
            <div className="timer-boxes">
              <div className="timer-unit">
                {hrs}
                <span>HRS</span>
              </div>
              <span style={{ fontWeight: 700 }}>:</span>
              <div className="timer-unit">
                {mins}
                <span>MIN</span>
              </div>
              <span style={{ fontWeight: 700 }}>:</span>
              <div className="timer-unit">
                {secs}
                <span>SEC</span>
              </div>
            </div>
          </div>

          {/* GOOD FOR Strip */}
          <div className="good-for-strip">
            <strong style={{ color: 'var(--olive-dark)', marginRight: 6 }}>GOOD FOR:</strong>
            <span>{product.good_for}</span>
          </div>

          {/* Choose Your Pack (2x2 Grid) */}
          <div style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>
                Choose your pack
              </strong>
              <span style={{ fontSize: 12, color: 'var(--sage-text)', fontWeight: 600 }}>
                Save up to 27% on multi-packs
              </span>
            </div>

            <div className="pack-grid">
              {variants.map((v) => {
                const isSelected = selectedVariant?.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    className={`pack-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => onSelectVariant(v.id)}
                  >
                    {v.sub_label && <span className="pack-discount-pill">{v.sub_label}</span>}
                    {isSelected && (
                      <span className="pack-check" aria-hidden="true">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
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
                      {v.badge_text && (
                        <div style={{ fontSize: 11, color: 'var(--orange-primary)', fontWeight: 600, marginTop: 2 }}>
                          {v.badge_text}
                        </div>
                      )}
                      <div style={{ marginTop: 4, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <strong style={{ fontSize: 15, color: 'var(--text-dark)' }}>
                          {formatINR(v.price)}
                        </strong>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                          {formatINR(v.mrp)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* You Selected Summary + ADD TO CART */}
          {selectedVariant && (
            <div ref={atcSectionRef} style={{ marginTop: 14 }}>
              <div className="selected-summary-box">
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    You Selected
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{selectedVariant.label}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, justifyContent: 'flex-end' }}>
                    <strong style={{ fontSize: 22, color: 'var(--orange-primary)' }}>
                      {formatINR(selectedVariant.price)}
                    </strong>
                    <span style={{ fontSize: 14, textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                      {formatINR(selectedVariant.mrp)}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--sage-text)', fontWeight: 700 }}>
                    You save {formatINR(selectedVariant.mrp - selectedVariant.price)} • Free Shipping
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn-orange"
                style={{ width: '100%', marginTop: 12, padding: '16px 24px', fontSize: 16 }}
                onClick={() => addItem(product.id, selectedVariant.id, 1, true)}
              >
                ADD TO CART <ArrowRight size={18} />
              </button>
            </div>
          )}

          {/* Payment Options Strip */}
          <div
            style={{
              marginTop: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
              padding: '10px 12px',
              background: '#fff',
              borderRadius: 10,
              border: '1px solid var(--border-tan)',
              fontSize: 12
            }}
          >
            <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>100% Secure Payment Options:</span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['BHIM UPI', 'VISA', 'Mastercard', 'RuPay', 'Amex', 'COD'].map((method) => (
                <span
                  key={method}
                  style={{
                    padding: '2px 8px',
                    borderRadius: 5,
                    border: '1px solid var(--border-tan)',
                    background: 'var(--bg-ivory)',
                    fontWeight: 700,
                    fontSize: 11
                  }}
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          {/* Coupon & Discount Card */}
          <div className="coupon-card">
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--orange-primary)', textTransform: 'uppercase' }}>
                Extra Welcome Offer
              </div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                Use code <code style={{ background: 'var(--peach-bar)', padding: '2px 6px', borderRadius: 4 }}>WELLCOME5</code> for extra 5% OFF
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn-outline" onClick={handleCopyCoupon}>
                <Copy size={13} /> {copiedCode ? 'COPIED ✓' : 'COPY'}
              </button>
              <button
                type="button"
                className="btn-olive-pill"
                style={{ padding: '8px 14px', fontSize: 12 }}
                onClick={handleApplyCouponNow}
              >
                Apply
              </button>
            </div>
          </div>

          {/* Research Papers, Supplement Chart & FSSAI Badges */}
          <div
            style={{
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
                <FileText size={14} /> Supplement Chart
              </button>
              <a
                href={product.lab_report_url || '#'}
                target="_blank"
                rel="noreferrer"
                className="btn-outline"
              >
                <FlaskConical size={14} /> IIT Jammu Lab Report
              </a>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, fontWeight: 600 }}>
              <span className="verified-badge">
                <ShieldCheck size={13} /> FSSAI: {product.fssai}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>Origin: {product.origin}</span>
            </div>
          </div>

          {/* 300ML = 30 GLASSES & Black Residue Info Cards */}
          <div className="info-mini-grid">
            <div className="info-mini-card">
              <img
                src="https://cdn.shopify.com/s/files/1/0685/0681/2616/files/Juice.webp"
                alt="300ML equals 30 glasses"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{product.servings_note}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Just 10 ml concentrated pulp in 1 glass of water daily
                </div>
              </div>
            </div>
            <div className="info-mini-card">
              <img
                src="https://cdn.shopify.com/s/files/1/0685/0681/2616/files/Black_Particle.webp"
                alt="Natural Black Berry Residue"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>Natural Black Residue</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {product.residue_note}
                </div>
              </div>
            </div>
          </div>

          {/* 7 Product Accordions */}
          <div className="accordion-list">
            {(product.accordions || []).map((acc) => {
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

          {/* Frequently Bought Together Widget */}
          {fbtProducts.length > 0 && (
            <div
              style={{
                marginTop: 24,
                background: '#fff',
                border: '1px solid var(--border-tan)',
                borderRadius: 14,
                padding: 18,
                boxShadow: 'var(--shadow-card)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <strong style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>
                  Frequently Bought Together
                </strong>
                <span className="verified-badge">Complete Daily Combo</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {fbtProducts.map((fp) => {
                  const isChecked = Boolean(fbtSelected[fp.id]);
                  const chosenVarId = fbtVariants[fp.id] || fp.variants?.[0]?.id;
                  const chosenVar = fp.variants?.find((v) => v.id === chosenVarId) || fp.variants?.[0];
                  return (
                    <div
                      key={fp.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: 10,
                        borderRadius: 10,
                        background: isChecked ? 'var(--bg-ivory)' : 'var(--bg-cream)',
                        border: '1px solid var(--border-tan)'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) =>
                          setFbtSelected((prev) => ({ ...prev, [fp.id]: e.target.checked }))
                        }
                        style={{ width: 17, height: 17, accentColor: 'var(--olive-dark)', cursor: 'pointer' }}
                      />
                      <div style={{ width: 46, height: 46, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                        <SafeImage src={fp.images?.[0]} alt={fp.short_title} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{fp.short_title}</div>
                        <select
                          value={chosenVarId}
                          onChange={(e) =>
                            setFbtVariants((prev) => ({ ...prev, [fp.id]: Number(e.target.value) }))
                          }
                          style={{
                            marginTop: 4,
                            fontSize: 12,
                            padding: '4px 8px',
                            borderRadius: 6,
                            border: '1px solid var(--border-tan)',
                            background: '#fff',
                            width: '100%',
                            maxWidth: '100%'
                          }}
                        >
                          {(fp.variants || []).map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.label} — {formatINR(v.price)}
                            </option>
                          ))}
                        </select>
                      </div>
                      {chosenVar && (
                        <div style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: 'var(--orange-primary)' }}>
                          {formatINR(chosenVar.price)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-tan)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap'
                }}
              >
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Bundle Total ({fbtItemsToBundle.length} items)
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <strong style={{ fontSize: 18 }}>{formatINR(fbtTotal)}</strong>
                    {fbtMrp > fbtTotal && (
                      <span style={{ fontSize: 13, textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                        {formatINR(fbtMrp)}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-olive-pill"
                  disabled={fbtItemsToBundle.length === 0}
                  onClick={() =>
                    addBundle(
                      fbtItemsToBundle.map((x) => ({
                        productId: x.product.id,
                        variantId: x.variant.id,
                        quantity: 1
                      }))
                    )
                  }
                >
                  Add Bundle
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Supplement Chart Modal */}
      {chartModalOpen && (
        <div className="modal-backdrop" onClick={() => setChartModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 18 }}>Nutritional & Supplement Chart</h3>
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
