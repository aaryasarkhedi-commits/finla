import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Globe,
  Sparkles,
  Mountain,
  HeartHandshake,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Star,
  Play,
  X,
  ArrowRight
} from 'lucide-react';
import {
  TRUST_STRIP_ITEMS,
  VIDEO_GRID_CARDS,
  ROOT_TO_FRUIT_LEFT,
  ROOT_TO_FRUIT_RIGHT,
  CAREFULLY_SOURCED_BADGES,
  PROMO_SLIDES,
  REEL_STORIES,
  CATEGORY_CARDS
} from '../data/storefrontData.js';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../api/client.js';
import SafeImage from './SafeImage.jsx';

function TrustIcon({ name }) {
  switch (name) {
    case 'globe': return <Globe size={24} />;
    case 'sparkles': return <Sparkles size={24} />;
    case 'mountain': return <Mountain size={24} />;
    case 'heart': return <HeartHandshake size={24} />;
    default: return <ShieldCheck size={24} />;
  }
}

export default function StorefrontSections({ relatedProducts = [], blogs = [] }) {
  const { addItem } = useCart();
  const [sliderIdx, setSliderIdx] = useState(0);
  const [recVariants, setRecVariants] = useState({});
  const [activeReel, setActiveReel] = useState(null);
  const [activeBlog, setActiveBlog] = useState(null);
  const reelsRef = useRef(null);

  const scrollReels = (dir) => {
    if (!reelsRef.current) return;
    reelsRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <>
      {/* 3. 5-Column Brand Trust Strip */}
      <section className="section-pad" style={{ paddingTop: 28, paddingBottom: 44 }}>
        <div className="container">
          <div className="trust-5-grid">
            {TRUST_STRIP_ITEMS.map((item) => (
              <div key={item.title} className="trust-5-card">
                <div className="olive-circle-icon">
                  <TrustIcon name={item.icon} />
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. 3-Column Video / Nutrient Highlight Grid */}
      <section className="section-pad" style={{ background: '#fff', borderTop: '1px solid var(--border-tan)', borderBottom: '1px solid var(--border-tan)' }}>
        <div className="container">
          <h2 className="section-heading">Packed with powerful nutrients</h2>
          <p className="section-subheading">
            Formulated with potent wild Himalayan superfoods for real, everyday cellular wellness.
          </p>
          <div className="cards-3-grid">
            {VIDEO_GRID_CARDS.map((card) => (
              <div
                key={card.title}
                style={{
                  borderRadius: 16,
                  overflow: 'hidden',
                  border: '1px solid var(--border-tan)',
                  background: 'var(--bg-cream)'
                }}
              >
                <div style={{ aspectRatio: '4 / 3', position: 'relative' }}>
                  <SafeImage src={card.image} alt={card.title} />
                  <span
                    style={{
                      position: 'absolute',
                      top: 12,
                      left: 12,
                      background: 'var(--olive-dark)',
                      color: '#fff',
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 700
                    }}
                  >
                    {card.tag}
                  </span>
                </div>
                <div style={{ padding: 18 }}>
                  <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 6 }}>{card.title}</h3>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Root-to-Fruit Anatomy Showcase */}
      <section id="our-story" className="section-pad">
        <div className="container">
          <h2 className="section-heading">
            Root to Fruit Nourishment with <span style={{ color: 'var(--orange-primary)' }}>SEA BUCKTHORN</span>
          </h2>
          <p className="section-subheading">
            Every part of the wild Ladakh sea buckthorn shrub carries dense phytonutrients — thoughtfully preserved in our cold-pressed formulations.
          </p>

          <div className="root-to-fruit-grid">
            <div>
              {ROOT_TO_FRUIT_LEFT.map((item) => (
                <div key={item.part} className="anatomy-card">
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--orange-primary)', textTransform: 'uppercase' }}>
                    {item.part}
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, margin: '4px 0' }}>{item.title}</h3>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>{item.desc}</p>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 250,
                  height: 250,
                  margin: '0 auto 20px',
                  borderRadius: '999px',
                  border: '8px solid var(--peach-bar)',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-elevated)',
                  background: '#fff'
                }}
              >
                <SafeImage
                  src="https://wellwithlife.com/cdn/shop/files/sea-buckthorn-pulp-concentrate.webp"
                  alt="Sea Buckthorn Berry"
                />
              </div>
              <Link to="/collections" className="btn-olive-pill">
                EXPLORE PRODUCTS
              </Link>
            </div>

            <div>
              {ROOT_TO_FRUIT_RIGHT.map((item) => (
                <div key={item.part} className="anatomy-card">
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--olive-dark)', textTransform: 'uppercase' }}>
                    {item.part}
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, margin: '4px 0' }}>{item.title}</h3>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Carefully Sourced Olive-Green Band */}
      <section className="olive-band">
        <div className="container">
          <h2 className="section-heading" style={{ color: '#fff' }}>
            Carefully Sourced, Crafted With Intention
          </h2>
          <p className="section-subheading" style={{ color: 'rgba(255,255,255,0.82)' }}>
            Natural golden berry oil preservation keeps rare Omega-7 lipids and antioxidants alive without heat-stripping or synthetic fillers.
          </p>

          <div className="carefully-grid">
            {CAREFULLY_SOURCED_BADGES.map((badge, idx) => (
              <div key={badge.title} className="carefully-badge">
                <div className="carefully-circle">
                  <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--gold-badge)' }}>0{idx + 1}</span>
                  <span style={{ fontSize: 11, opacity: 0.85, marginTop: 4 }}>{badge.sub}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14 }}>
                  {badge.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. ORAC Value Infographic Banner */}
      <section className="section-pad">
        <div className="container">
          <div
            style={{
              background: '#fff',
              borderRadius: 20,
              border: '1px solid var(--border-tan)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-card)'
            }}
          >
            <div style={{ maxHeight: 420, overflow: 'hidden' }}>
              <SafeImage
                src="https://wellwithlife.com/cdn/shop/files/BANNER_Orac-Value_SBT-Pulp-Concentrate_a1296124-00f6-4182-82f0-fcf91526ac05.webp"
                alt="ORAC Antioxidant Comparison Infographic"
              />
            </div>
            <div
              style={{
                padding: '20px 28px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 16,
                background: 'var(--bg-ivory)',
                borderTop: '1px solid var(--border-tan)',
                textAlign: 'center'
              }}
            >
              <div>
                <strong style={{ fontSize: 22, color: 'var(--orange-primary)' }}>10 ml Pulp</strong>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Daily antioxidant serving</div>
              </div>
              <div>
                <strong style={{ fontSize: 22, color: 'var(--olive-dark)' }}>= 3 Oranges</strong>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Vitamin C density</div>
              </div>
              <div>
                <strong style={{ fontSize: 22, color: 'var(--olive-dark)' }}>= 5 Pomegranates</strong>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Polyphenol ORAC score</div>
              </div>
              <div>
                <strong style={{ fontSize: 22, color: 'var(--olive-dark)' }}>= 10 Apples</strong>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Daily cellular shield</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Promotional Desktop Slider */}
      <section style={{ paddingBottom: 40 }}>
        <div className="container">
          <div
            style={{
              position: 'relative',
              borderRadius: 20,
              overflow: 'hidden',
              border: '1px solid var(--border-tan)',
              background: '#3B2F31',
              color: '#fff',
              minHeight: 320,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              alignItems: 'center'
            }}
          >
            <div style={{ padding: '40px 44px' }}>
              <span
                style={{
                  background: 'var(--orange-primary)',
                  color: '#fff',
                  padding: '4px 12px',
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.06em'
                }}
              >
                {PROMO_SLIDES[sliderIdx].badge}
              </span>
              <h2 style={{ fontSize: 28, fontWeight: 600, margin: '14px 0 10px', color: '#fff' }}>
                {PROMO_SLIDES[sliderIdx].title}
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.82)', marginBottom: 20 }}>
                {PROMO_SLIDES[sliderIdx].subtitle}
              </p>
              <Link to="/collections" className="btn-orange">
                {PROMO_SLIDES[sliderIdx].cta} <ArrowRight size={16} />
              </Link>
            </div>
            <div style={{ height: 320 }}>
              <SafeImage src={PROMO_SLIDES[sliderIdx].image} alt={PROMO_SLIDES[sliderIdx].title} />
            </div>

            <button
              type="button"
              className="carousel-arrow prev"
              aria-label="Previous slide"
              style={{ color: 'var(--text-dark)' }}
              onClick={() => setSliderIdx((i) => (i - 1 + PROMO_SLIDES.length) % PROMO_SLIDES.length)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="carousel-arrow next"
              aria-label="Next slide"
              style={{ color: 'var(--text-dark)' }}
              onClick={() => setSliderIdx((i) => (i + 1) % PROMO_SLIDES.length)}
            >
              <ChevronRight size={18} />
            </button>

            <div
              style={{
                position: 'absolute',
                bottom: 14,
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: 8
              }}
            >
              {PROMO_SLIDES.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  aria-label={`Slide ${i + 1}`}
                  onClick={() => setSliderIdx(i)}
                  style={{
                    width: i === sliderIdx ? 24 : 9,
                    height: 9,
                    borderRadius: 999,
                    border: 'none',
                    background: i === sliderIdx ? 'var(--orange-primary)' : 'rgba(255,255,255,0.5)',
                    cursor: 'pointer',
                    transition: 'width 0.2s ease'
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. Our Recommendations (4-Column Grid) */}
      {relatedProducts.length > 0 && (
        <section className="section-pad">
          <div className="container">
            <h2 className="section-heading">Our Recommendations</h2>
            <p className="section-subheading">
              Pair your morning Sea Buckthorn ritual with targeted Ladakh botanicals.
            </p>
            <div className="cards-4-grid">
              {relatedProducts.slice(0, 4).map((prod) => {
                const chosenVarId = recVariants[prod.id] || prod.variants?.[0]?.id;
                const activeVar = prod.variants?.find((v) => v.id === chosenVarId) || prod.variants?.[0];
                const discountPct = activeVar
                  ? Math.round(((activeVar.mrp - activeVar.price) / activeVar.mrp) * 100)
                  : 0;

                return (
                  <div key={prod.id} className="product-card">
                    <div className="product-card-img">
                      <SafeImage src={prod.images?.[0]} alt={prod.short_title} />
                    </div>
                    <div className="product-card-body">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600 }}>
                        <Star size={13} fill="var(--olive-dark)" stroke="var(--olive-dark)" />
                        <span>{prod.rating_avg}</span>
                        <span style={{ color: 'var(--text-muted)' }}>({prod.rating_count})</span>
                      </div>

                      <h3 style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.35 }}>
                        {prod.short_title}
                      </h3>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {(prod.benefit_tags || []).slice(0, 2).map((t) => (
                          <span
                            key={t}
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              padding: '2px 7px',
                              borderRadius: 999,
                              background: 'var(--olive-tint)',
                              color: 'var(--olive-dark)'
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      {activeVar && (
                        <>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                            <strong style={{ color: 'var(--orange-primary)', fontSize: 17 }}>
                              {formatINR(activeVar.price)}
                            </strong>
                            <span style={{ fontSize: 12, textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                              {formatINR(activeVar.mrp)}
                            </span>
                            {discountPct > 0 && (
                              <span
                                style={{
                                  background: 'var(--sage-bg)',
                                  color: 'var(--sage-text)',
                                  fontSize: 11,
                                  fontWeight: 700,
                                  padding: '2px 7px',
                                  borderRadius: 999
                                }}
                              >
                                {discountPct}% OFF
                              </span>
                            )}
                          </div>

                          <select
                            value={activeVar.id}
                            onChange={(e) =>
                              setRecVariants((prev) => ({ ...prev, [prod.id]: Number(e.target.value) }))
                            }
                            style={{
                              marginTop: 'auto',
                              padding: '8px 10px',
                              borderRadius: 8,
                              border: '1px solid var(--border-tan)',
                              background: 'var(--bg-ivory)',
                              fontSize: 12,
                              fontWeight: 600
                            }}
                          >
                            {(prod.variants || []).map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.label} — {formatINR(v.price)}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            className="btn-orange"
                            style={{ width: '100%', padding: '10px 14px', fontSize: 13 }}
                            onClick={() => addItem(prod.id, activeVar.id, 1, true)}
                          >
                            Add to Cart
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 10. Power, Purity & Pulp Editorial Split */}
      <section style={{ padding: '20px 0 40px' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              borderRadius: 20,
              overflow: 'hidden',
              border: '1px solid var(--border-tan)',
              boxShadow: 'var(--shadow-card)'
            }}
          >
            <div style={{ minHeight: 320 }}>
              <SafeImage
                src="https://wellwithlife.com/cdn/shop/files/women-drinking-sea-buckthorn-juice.webp"
                alt="High-altitude Ladakh sea buckthorn harvest"
              />
            </div>
            <div
              style={{
                background: 'var(--orange-primary)',
                color: '#fff',
                padding: '44px 40px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'flex-start',
                gap: 14
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Harvested at 12,000+ Feet
              </span>
              <h2 style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.15, color: '#fff' }}>
                Power, Purity &amp; Pulp
              </h2>
              <p style={{ margin: 0, fontSize: 15, color: 'rgba(255,255,255,0.92)' }}>
                Wild Himalayan berries cold-pressed within hours of harvest to preserve natural golden berry oil, Vitamin C, and gut-soothing bioactives.
              </p>
              <Link
                to="/collections"
                className="btn-olive-pill"
                style={{ background: '#fff', color: 'var(--olive-dark)', marginTop: 6 }}
              >
                Explore Collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Real People, Real Results Reels Carousel */}
      <section className="section-pad">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 className="section-heading" style={{ textAlign: 'left', marginBottom: 4 }}>
                Real People, Real Results
              </h2>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                Daily wellness stories from verified WellWith community members across India.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn-outline" aria-label="Scroll reels left" onClick={() => scrollReels(-1)}>
                <ChevronLeft size={16} />
              </button>
              <button type="button" className="btn-outline" aria-label="Scroll reels right" onClick={() => scrollReels(1)}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div
            ref={reelsRef}
            style={{
              display: 'flex',
              gap: 16,
              overflowX: 'auto',
              paddingBottom: 10,
              scrollSnapType: 'x mandatory'
            }}
          >
            {REEL_STORIES.map((reel) => (
              <div
                key={reel.id}
                onClick={() => setActiveReel(reel)}
                style={{
                  minWidth: 245,
                  maxWidth: 245,
                  borderRadius: 16,
                  overflow: 'hidden',
                  border: '1px solid var(--border-tan)',
                  background: '#fff',
                  cursor: 'pointer',
                  scrollSnapAlign: 'start',
                  boxShadow: 'var(--shadow-card)',
                  flexShrink: 0
                }}
              >
                <div style={{ height: 300, position: 'relative' }}>
                  <SafeImage src={reel.thumb} alt={reel.customer} />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(to top, rgba(20,20,12,0.75) 10%, transparent 55%)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: 14,
                      color: '#fff'
                    }}
                  >
                    <span
                      style={{
                        alignSelf: 'flex-start',
                        background: 'rgba(65,66,24,0.85)',
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 600
                      }}
                    >
                      {reel.metric}
                    </span>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: '999px',
                        background: 'var(--orange-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        alignSelf: 'center'
                      }}
                    >
                      <Play size={20} fill="#fff" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{reel.customer}</div>
                      <div style={{ fontSize: 12, opacity: 0.9 }}>{reel.caption}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. 3-Column Category Cards */}
      <section className="section-pad" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="cards-3-grid">
            {CATEGORY_CARDS.map((cat) => (
              <Link
                key={cat.title}
                to={`/collections?category=${encodeURIComponent(cat.category)}`}
                style={{
                  position: 'relative',
                  borderRadius: 18,
                  overflow: 'hidden',
                  height: 320,
                  border: '1px solid var(--border-tan)',
                  display: 'block'
                }}
              >
                <SafeImage src={cat.image} alt={cat.title} />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(31,32,20,0.85) 12%, transparent 65%)',
                    padding: 24,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    color: '#fff'
                  }}
                >
                  <h3 style={{ fontSize: 22, fontWeight: 700, color: '#fff' }}>{cat.title}</h3>
                  <p style={{ margin: '4px 0 10px', fontSize: 13, opacity: 0.9 }}>{cat.desc}</p>
                  <span style={{ color: 'var(--gold-badge)', fontWeight: 700, fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    Explore now <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 13. The Monk's Journal */}
      {blogs.length > 0 && (
        <section id="monks-journal" className="section-pad" style={{ background: '#fff', borderTop: '1px solid var(--border-tan)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h2 className="section-heading" style={{ textAlign: 'left', marginBottom: 4 }}>
                  The Monk&apos;s Journal
                </h2>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  Research notes on Himalayan botanicals, Omega-7 science, and clean nutrition.
                </p>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setActiveBlog(blogs[0])}
              >
                View all blogs
              </button>
            </div>

            <div className="cards-3-grid">
              {blogs.map((blog) => (
                <article
                  key={blog.id}
                  onClick={() => setActiveBlog(blog)}
                  style={{
                    background: 'var(--bg-cream)',
                    borderRadius: 16,
                    overflow: 'hidden',
                    border: '1px solid var(--border-tan)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <div style={{ height: 210, overflow: 'hidden', flexShrink: 0 }}>
                    <SafeImage src={blog.image_url} alt={blog.title} />
                  </div>
                  <div style={{ padding: 18, display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--orange-primary)', textTransform: 'uppercase' }}>
                      {blog.category} • {blog.published_at}
                    </div>
                    <h3 style={{ fontSize: 17, fontWeight: 600, margin: '6px 0 8px', lineHeight: 1.35 }}>
                      {blog.title}
                    </h3>
                    <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--text-muted)', flex: 1 }}>
                      {blog.excerpt}
                    </p>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--olive-dark)' }}>
                      Read article →
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Reel Story Modal */}
      {activeReel && (
        <div className="modal-backdrop" onClick={() => setActiveReel(null)}>
          <div className="modal-card" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong>{activeReel.customer} • {activeReel.metric}</strong>
              <button type="button" onClick={() => setActiveReel(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ borderRadius: 12, overflow: 'hidden', height: 280, marginBottom: 14 }}>
              <SafeImage src={activeReel.thumb} alt={activeReel.customer} />
            </div>
            <p style={{ fontWeight: 600, marginBottom: 6 }}>{activeReel.caption}</p>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>&ldquo;{activeReel.quote}&rdquo;</p>
          </div>
        </div>
      )}

      {/* Blog Reader Modal */}
      {activeBlog && (
        <div className="modal-backdrop" onClick={() => setActiveBlog(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--orange-primary)', textTransform: 'uppercase' }}>
                {activeBlog.category} • {activeBlog.published_at}
              </span>
              <button type="button" onClick={() => setActiveBlog(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <h2 style={{ fontSize: 22, marginBottom: 14 }}>{activeBlog.title}</h2>
            <div style={{ borderRadius: 12, overflow: 'hidden', height: 240, marginBottom: 16 }}>
              <SafeImage src={activeBlog.image_url} alt={activeBlog.title} />
            </div>
            <div style={{ whiteSpace: 'pre-line', color: 'var(--text-dark)', fontSize: 15, lineHeight: 1.7 }}>
              {activeBlog.content}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
