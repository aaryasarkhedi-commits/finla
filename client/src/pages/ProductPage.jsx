import React, { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../api/client.js';
import DesertHeroBanner from '../components/DesertHeroBanner.jsx';
import ProductHero from '../components/ProductHero.jsx';
import StickyAtcBar from '../components/StickyAtcBar.jsx';
import StorefrontSections from '../components/StorefrontSections.jsx';
import ReviewsSection from '../components/ReviewsSection.jsx';
import FaqSection from '../components/FaqSection.jsx';

export default function ProductPage() {
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [fbtProducts, setFbtProducts] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [loading, setLoading] = useState(true);

  const atcSectionRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [prodData, blogData, faqData] = await Promise.all([
          apiFetch('/api/products/wellwith-sea-buckthorn-juice-300ml'),
          apiFetch('/api/content/blogs'),
          apiFetch('/api/content/faqs')
        ]);

        if (!active) return;
        setProduct(prodData.product);
        setRelated(prodData.related || []);
        setFbtProducts(prodData.fbtProducts || []);
        setBlogs(blogData.blogs || []);
        setFaqs(faqData.faqs || []);
        if (prodData.product?.variants?.[0]) {
          setSelectedVariantId(prodData.product.variants[0].id);
        }
      } catch (err) {
        console.error('Failed to load storefront:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 18, fontWeight: 600 }}>Loading WellWith Storefront...</div>
      </div>
    );
  }

  return (
    <main>
      <DesertHeroBanner />

      <ProductHero
        product={product}
        fbtProducts={fbtProducts}
        selectedVariantId={selectedVariantId}
        onSelectVariant={setSelectedVariantId}
        atcSectionRef={atcSectionRef}
      />

      <StorefrontSections relatedProducts={related} blogs={blogs} />

      <ReviewsSection productId={product?.id || 1} />

      <FaqSection faqs={faqs} />

      <StickyAtcBar
        product={product}
        selectedVariantId={selectedVariantId}
        onSelectVariant={setSelectedVariantId}
        targetRef={atcSectionRef}
      />
    </main>
  );
}
