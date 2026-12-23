import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { apiFetch } from '../api/client.js';
import { CONCERN_CATEGORIES } from '../data/storefrontData.js';
import SafeImage from '../components/SafeImage.jsx';

const CATEGORIES = ['All', 'Super Nutrition', 'Super Supplements', 'Super Self-Care'];

export default function CollectionPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get('category') || 'All';
  const activeConcern = searchParams.get('concern') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (activeCategory && activeCategory !== 'All') params.set('category', activeCategory);
        if (activeConcern) params.set('concern', activeConcern);

        const res = await apiFetch(`/api/products?${params.toString()}`);
        if (!active) return;
        setProducts(res.products || []);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [activeCategory, activeConcern]);

  return (
    <main className="container section-pad">
      <div style={{ marginBottom: 28 }}>
        <div className="breadcrumbs" style={{ paddingTop: 0 }}>
          <Link to="/">Home</Link>
          <span>›</span>
          <span>Catalog</span>
          {activeConcern && (
            <>
              <span>›</span>
              <strong>{activeConcern}</strong>
            </>
          )}
        </div>
        <h1 style={{ fontSize: 'clamp(24px, 3vw, 32px)', marginBottom: 6 }}>
          {activeConcern ? `${activeConcern} Catalog` : activeCategory === 'All' ? 'All Botanical Formulations' : activeCategory}
        </h1>
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Explore our cold-pressed desert concentrates and submit an inquiry for product specs, retail, or bulk supply.
        </p>
      </div>

      {/* Category & Concern Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              if (cat === 'All') next.delete('category');
              else next.set('category', cat);
              setSearchParams(next);
            }}
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              border: '1px solid',
              borderColor: activeCategory === cat ? 'var(--olive-dark)' : 'var(--border-tan)',
              background: activeCategory === cat ? 'var(--olive-dark)' : '#fff',
              color: activeCategory === cat ? '#fff' : 'var(--text-dark)',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
        <button
          type="button"
          onClick={() => {
            const next = new URLSearchParams(searchParams);
            next.delete('concern');
            setSearchParams(next);
          }}
          style={{
            padding: '5px 12px',
            borderRadius: 999,
            border: '1px solid var(--border-tan)',
            background: !activeConcern ? 'var(--peach-bar)' : '#fff',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          All Concerns
        </button>
        {CONCERN_CATEGORIES.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              next.set('concern', c.name);
              setSearchParams(next);
            }}
            style={{
              padding: '5px 12px',
              borderRadius: 999,
              border: '1px solid var(--border-tan)',
              background: activeConcern === c.name ? 'var(--peach-bar)' : '#fff',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading catalog...</p>
      ) : products.length === 0 ? (
        <div style={{ background: '#fff', padding: 36, borderRadius: 16, border: '1px solid var(--border-tan)', textAlign: 'center' }}>
          <p>No products matched that filter.</p>
          <button
            type="button"
            className="btn-olive-pill"
            onClick={() => setSearchParams({})}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="cards-4-grid">
          {products.map((prod) => (
            <div key={prod.id} className="product-card">
              <Link to="/" className="product-card-img">
                <SafeImage src={prod.images?.[0]} alt={prod.short_title} />
              </Link>
              <div className="product-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                  <span style={{ fontWeight: 700, color: 'var(--olive-dark)' }}>{prod.category}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 600 }}>
                    <Star size={12} fill="var(--olive-dark)" stroke="var(--olive-dark)" /> {prod.rating_avg}
                  </span>
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 600 }}>{prod.short_title}</h3>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>{prod.subtitle}</p>
                <div style={{ fontSize: 11.5, color: 'var(--olive-dark)', fontWeight: 600 }}>
                  {prod.servings_note}
                </div>

                <Link
                  to={`/?product=${encodeURIComponent(prod.short_title)}#inquiry-section`}
                  className="btn-orange"
                  style={{ width: '100%', padding: '10px 14px', fontSize: 13, marginTop: 'auto' }}
                >
                  Send Inquiry
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
