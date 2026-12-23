import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext.jsx';
import { apiFetch } from './api/client.js';
import HeaderGroup from './components/HeaderGroup.jsx';
import FooterSection from './components/FooterSection.jsx';
import ProductPage from './pages/ProductPage.jsx';
import CollectionPage from './pages/CollectionPage.jsx';
import InquiriesPage from './pages/InquiriesPage.jsx';

export default function App() {
  const [allProducts, setAllProducts] = useState([]);

  useEffect(() => {
    apiFetch('/api/products')
      .then((res) => setAllProducts(res.products || []))
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <CartProvider>
        <div id="top" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <HeaderGroup allProducts={allProducts} />
          <div style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<ProductPage allProducts={allProducts} />} />
              <Route path="/products/wellwith-sea-buckthorn-juice-300ml" element={<ProductPage allProducts={allProducts} />} />
              <Route path="/collections" element={<CollectionPage />} />
              <Route path="/inquiries" element={<InquiriesPage />} />
            </Routes>
          </div>
          <FooterSection />
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}
