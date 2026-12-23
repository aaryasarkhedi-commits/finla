import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api/client.js';
import DesertHeroBanner from '../components/DesertHeroBanner.jsx';
import ProductHero from '../components/ProductHero.jsx';
import StorefrontSections from '../components/StorefrontSections.jsx';
import InquirySection from '../components/InquirySection.jsx';
import ReviewsSection from '../components/ReviewsSection.jsx';
import FaqSection from '../components/FaqSection.jsx';

export default function ProductPage({ allProducts = [] }) {
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [preselectedProduct, setPreselectedProduct] = useState(searchParams.get('product') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const paramProd = searchParams.get('product');
    if (paramProd) setPreselectedProduct(paramProd);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [prodData, blogData, faqData] = await Promise.all([
          apiFetch('/api/products/offroot-prickly-pear-concentrate-500ml'),
          apiFetch('/api/content/blogs'),
          apiFetch('/api/content/faqs')
        ]);

        if (!active) return;
        setProduct(prodData.product);
        setRelated(prodData.related || []);
        setBlogs(blogData.blogs || []);
        setFaqs(faqData.faqs || []);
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
        <div style={{ fontSize: 18, fontWeight: 600 }}>Loading Showcase...</div>
      </div>
    );
  }

  return (
    <main>
      <DesertHeroBanner />

      <ProductHero
        product={product}
        onInquireProduct={(title) => setPreselectedProduct(title)}
      />

      <StorefrontSections
        relatedProducts={related}
        blogs={blogs}
        onInquireProduct={(title) => setPreselectedProduct(title)}
      />

      <InquirySection
        products={allProducts.length > 0 ? allProducts : related}
        preselectedProduct={preselectedProduct}
      />

      <ReviewsSection productId={product?.id || 1} />

      <FaqSection faqs={faqs} />
    </main>
  );
}
