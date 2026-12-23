import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Search,
  ShoppingBag,
  PackageCheck,
  LayoutDashboard,
  X,
  ArrowRight,
  Menu
} from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { CONCERN_CATEGORIES } from '../data/storefrontData.js';
import { apiFetch, formatINR } from '../api/client.js';
import SafeImage from './SafeImage.jsx';

export default function HeaderGroup({ allProducts = [] }) {
  const { cart, setDrawerOpen, addItem } = useCart();
  const navigate = useNavigate();

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeConcern, setActiveConcern] = useState(CONCERN_CATEGORIES[0]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!searchOpen) return;
    const term = searchQuery.trim();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await apiFetch(`/api/products?q=${encodeURIComponent(term)}`);
        setSearchResults(res.products || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery, searchOpen]);

  const concernProducts = allProducts.filter((p) =>
    p.concern_tags?.some((t) => t.toLowerCase().includes(activeConcern.name.toLowerCase()))
  );

  return (
    <>
      {/* 1. Top Black Friday Promo Strip */}
      <div className="promo-strip">
        <span className="promo-strip-badge">Black Friday Sale</span>
        <span>UP TO 40% OFF + FREE GIFTS UP TO ₹1,180 ON WELLNESS PACKS</span>
        <span style={{ opacity: 0.7 }}>|</span>
        <span>Use Code: <strong>WELLCOME5</strong></span>
      </div>

      {/* 2. Sticky Header */}
      <header className="site-header" onMouseLeave={() => setMegaOpen(false)}>
        <div className="container header-inner">
          {/* Left Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            <nav className="header-nav" aria-label="Main navigation">
              <button
                type="button"
                className="header-nav-btn"
                onClick={() => setMegaOpen((v) => !v)}
                onMouseEnter={() => setMegaOpen(true)}
              >
                Shop By Concern <ChevronDown size={15} />
              </button>
              <Link to="/collections">Collections</Link>
              <a href="/#our-story">Our Story</a>
              <a href="/#monks-journal">Blogs</a>
            </nav>
          </div>

          {/* Centered Logo */}
          <Link to="/" className="brand-wordmark" aria-label="Home">
            <img src="/images/offroot-logo.jpg" alt="Brand Logo" className="brand-logo-img" />
            <span>wellwith</span>
            <sup>™</sup>
          </Link>

          {/* Right Utility Actions */}
          <div className="header-actions">
            <Link to="/track-order" className="icon-btn header-utility-mobile-hide" title="Track Order">
              <PackageCheck size={17} />
              <span className="hide-mobile">Track Order</span>
            </Link>
            <button
              type="button"
              className="icon-btn"
              aria-label="Open Search"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={17} />
            </button>
            <Link to="/admin" className="icon-btn header-utility-mobile-hide" title="Admin Dashboard">
              <LayoutDashboard size={17} />
              <span className="hide-mobile">Admin</span>
            </Link>
            <button
              type="button"
              className="cart-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Shopping Cart"
            >
              <ShoppingBag size={16} />
              <span className="cart-label-text">Cart</span>
              <span className="cart-count-pill">{cart.summary.itemCount}</span>
            </button>
          </div>
        </div>

        {/* Shop By Concern Mega Menu */}
        {megaOpen && (
          <div className="mega-menu-panel" role="dialog" aria-label="Shop By Concern">
            <div className="container mega-menu-grid">
              <div className="concern-list">
                {CONCERN_CATEGORIES.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    className={`concern-item ${activeConcern.name === cat.name ? 'active' : ''}`}
                    onMouseEnter={() => setActiveConcern(cat)}
                    onClick={() => {
                      setMegaOpen(false);
                      navigate(`/collections?concern=${encodeURIComponent(cat.name)}`);
                    }}
                  >
                    <span>{cat.name}</span>
                    <ArrowRight size={14} />
                  </button>
                ))}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div>
                    <h4 style={{ fontSize: 16, fontWeight: 600 }}>{activeConcern.name}</h4>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)' }}>{activeConcern.desc}</p>
                  </div>
                  <Link
                    to={`/collections?concern=${encodeURIComponent(activeConcern.name)}`}
                    onClick={() => setMegaOpen(false)}
                    style={{ fontSize: 13, fontWeight: 600, color: 'var(--orange-primary)' }}
                  >
                    View all →
                  </Link>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 12 }}>
                  {(concernProducts.length > 0 ? concernProducts : allProducts.slice(0, 4)).slice(0, 4).map((prod) => {
                    const firstVar = prod.variants?.[0];
                    return (
                      <Link
                        key={prod.id}
                        to={prod.slug === 'wellwith-sea-buckthorn-juice-300ml' ? '/' : `/collections?product=${prod.slug}`}
                        onClick={() => setMegaOpen(false)}
                        style={{
                          display: 'flex',
                          gap: 10,
                          alignItems: 'center',
                          padding: 8,
                          borderRadius: 10,
                          border: '1px solid var(--border-tan)',
                          background: 'var(--bg-ivory)'
                        }}
                      >
                        <div style={{ width: 52, height: 52, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                          <SafeImage src={prod.images?.[0]} alt={prod.short_title} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {prod.short_title}
                          </div>
                          {firstVar && (
                            <div style={{ fontSize: 12, color: 'var(--orange-primary)', fontWeight: 700 }}>
                              {formatINR(firstVar.price)}
                            </div>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  borderRadius: 14,
                  overflow: 'hidden',
                  border: '1px solid var(--border-tan)',
                  background: 'var(--bg-cream)',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div style={{ height: 140, overflow: 'hidden' }}>
                  <SafeImage src={activeConcern.promoImg} alt={activeConcern.promoTitle} />
                </div>
                <div style={{ padding: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--orange-primary)', textTransform: 'uppercase' }}>
                    Featured Ritual
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 600, margin: '4px 0 10px' }}>
                    {activeConcern.promoTitle}
                  </div>
                  <button
                    type="button"
                    className="btn-olive-pill"
                    style={{ width: '100%', padding: '9px 14px', fontSize: 12 }}
                    onClick={() => {
                      setMegaOpen(false);
                      navigate(`/collections?concern=${encodeURIComponent(activeConcern.name)}`);
                    }}
                  >
                    Explore Concern
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer" onClick={() => setMobileMenuOpen(false)}>
          <div className="mobile-nav-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Mobile Navigation">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border-tan)' }}>
              <span className="brand-wordmark" style={{ fontSize: 24 }}>
                <img src="/images/offroot-logo.jpg" alt="Brand Logo" className="brand-logo-img" style={{ height: 28 }} />
                <span>wellwith</span><sup>™</sup>
              </span>
              <button
                type="button"
                aria-label="Close Menu"
                onClick={() => setMobileMenuOpen(false)}
                style={{ width: 34, height: 34, borderRadius: '999px', border: '1px solid var(--border-tan)', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 16 }}>
              <Link to="/" onClick={() => setMobileMenuOpen(false)} style={mobileLinkStyle}>Home / Product</Link>
              <Link to="/collections" onClick={() => setMobileMenuOpen(false)} style={mobileLinkStyle}>All Collections</Link>
              <a href="/#our-story" onClick={() => setMobileMenuOpen(false)} style={mobileLinkStyle}>Our Story</a>
              <a href="/#monks-journal" onClick={() => setMobileMenuOpen(false)} style={mobileLinkStyle}>Blogs (Monk&apos;s Journal)</a>
              <Link to="/track-order" onClick={() => setMobileMenuOpen(false)} style={mobileLinkStyle}>Track Order</Link>
              <Link to="/admin" onClick={() => setMobileMenuOpen(false)} style={mobileLinkStyle}>Admin Dashboard</Link>
            </div>

            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-tan)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--orange-primary)', textTransform: 'uppercase', marginBottom: 8 }}>
                Shop By Concern
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {CONCERN_CATEGORIES.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(`/collections?concern=${encodeURIComponent(cat.name)}`);
                    }}
                    style={{
                      padding: '6px 10px',
                      borderRadius: 999,
                      border: '1px solid var(--border-tan)',
                      background: '#fff',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Right-Hand Search Drawer */}
      {searchOpen && (
        <div className="drawer-backdrop" onClick={() => setSearchOpen(false)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                padding: '18px 20px',
                borderBottom: '1px solid var(--border-tan)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#fff'
              }}
            >
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>SEARCH WELLWITH</strong>
              <button
                type="button"
                aria-label="Close Search"
                onClick={() => setSearchOpen(false)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '999px',
                  border: '1px solid var(--border-tan)',
                  background: '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ padding: 20, borderBottom: '1px solid var(--border-tan)' }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={17}
                  style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="SEARCH FOR Sea Buckthorn, Omega 7, Skin Care..."
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 42px',
                    borderRadius: 10,
                    border: '1.5px solid var(--border-strong)',
                    background: '#fff',
                    fontSize: 14
                  }}
                />
              </div>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
              {searching ? (
                <p style={{ color: 'var(--text-muted)' }}>Searching products...</p>
              ) : searchResults.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No matching products found.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {searchResults.map((prod) => {
                    const firstVar = prod.variants?.[0];
                    return (
                      <div
                        key={prod.id}
                        style={{
                          display: 'flex',
                          gap: 12,
                          padding: 12,
                          background: '#fff',
                          borderRadius: 12,
                          border: '1px solid var(--border-tan)',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ width: 64, height: 64, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                          <SafeImage src={prod.images?.[0]} alt={prod.short_title} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Link
                            to={prod.slug === 'wellwith-sea-buckthorn-juice-300ml' ? '/' : `/collections?product=${prod.slug}`}
                            onClick={() => setSearchOpen(false)}
                            style={{ fontWeight: 600, fontSize: 14, display: 'block' }}
                          >
                            {prod.short_title}
                          </Link>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{prod.category}</div>
                          {firstVar && (
                            <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                              <strong style={{ color: 'var(--orange-primary)', fontSize: 14 }}>
                                {formatINR(firstVar.price)}
                              </strong>
                              <span style={{ fontSize: 12, textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                                {formatINR(firstVar.mrp)}
                              </span>
                            </div>
                          )}
                        </div>
                        {firstVar && (
                          <button
                            type="button"
                            className="btn-orange"
                            style={{ padding: '8px 12px', fontSize: 12 }}
                            onClick={() => {
                              addItem(prod.id, firstVar.id, 1, true);
                              setSearchOpen(false);
                            }}
                          >
                            Add
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const mobileLinkStyle = {
  padding: '10px 12px',
  borderRadius: 10,
  background: '#fff',
  border: '1px solid var(--border-tan)',
  fontWeight: 600,
  fontSize: 14
};
