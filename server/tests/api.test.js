import test from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import http from 'node:http';
import { createApp } from '../src/index.js';
import { closeDb } from '../src/db.js';

let app;

test.before(() => {
  closeDb();
  app = createApp(':memory:');
});

test.after(() => {
  closeDb();
});

/**
 * Dispatch an HTTP request directly into the Express app without binding a TCP port
 * (works in network-restricted sandboxes while exercising full Express routing & JSON middleware).
 */
function api(urlPath, { method = 'GET', body = null, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const socket = new PassThrough();
    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = urlPath;
    req.headers = {
      'content-type': 'application/json',
      'x-session-id': 'test-session-1',
      ...Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]))
    };

    const res = new http.ServerResponse(req);
    const chunks = [];
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      const raw = Buffer.concat(chunks).toString('utf8');
      let data = {};
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        data = raw;
      }
      resolve({ status: res.statusCode, data });
    };

    if (body !== null && body !== undefined) {
      const payload = typeof body === 'string' ? body : JSON.stringify(body);
      req.headers['content-length'] = String(Buffer.byteLength(payload));
      req.push(payload);
    }
    req.push(null);

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });
  });
}

test('GET /api/health returns ok', async () => {
  const { status, data } = await api('/api/health');
  assert.equal(status, 200);
  assert.equal(data.status, 'ok');
});

test('GET /api/products/:slug returns flagship product with 4 variants', async () => {
  const { status, data } = await api('/api/products/wellwith-sea-buckthorn-juice-300ml');
  assert.equal(status, 200);
  assert.equal(data.product.variants.length, 4);
  assert.equal(data.product.variants[0].price, 749);
  assert.ok(data.related.length >= 3);
  assert.equal(data.fbtProducts.length, 3);
});

test('Cart flow: add item, apply WELLCOME5 coupon, unlock gift tier, and place order', async () => {
  const prodRes = await api('/api/products/wellwith-sea-buckthorn-juice-300ml');
  const product = prodRes.data.product;
  const twoMonthVariant = product.variants[2]; // ₹2,656 -> unlocks ₹1,500 gift tier

  const addRes = await api('/api/cart/items', {
    method: 'POST',
    body: JSON.stringify({ productId: product.id, variantId: twoMonthVariant.id, quantity: 1 })
  });
  assert.equal(addRes.status, 201);
  assert.equal(addRes.data.summary.subtotal, 2656);
  assert.equal(addRes.data.summary.unlockedGifts.length, 1);

  const couponRes = await api('/api/cart/coupon', {
    method: 'POST',
    body: JSON.stringify({ code: 'WELLCOME5' })
  });
  assert.equal(couponRes.status, 200);
  assert.equal(couponRes.data.summary.appliedCoupon.code, 'WELLCOME5');
  assert.equal(couponRes.data.summary.discountAmount, 132.8);

  const orderRes = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      customerName: 'Test Buyer',
      customerEmail: 'buyer@example.com',
      customerPhone: '9876543210',
      shippingAddress: '101 MG Road',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
      paymentMethod: 'UPI'
    })
  });
  assert.equal(orderRes.status, 201);
  assert.ok(orderRes.data.order.order_number.startsWith('WW-2026-'));
  assert.equal(orderRes.data.order.coupon_code, 'WELLCOME5');

  // Verify cart is cleared after checkout
  const cartAfter = await api('/api/cart');
  assert.equal(cartAfter.data.items.length, 0);

  // Verify order tracking works
  const trackRes = await api(`/api/orders/track?orderNumber=${orderRes.data.order.order_number}`);
  assert.equal(trackRes.status, 200);
  assert.equal(trackRes.data.order.customer_name, 'Test Buyer');
});

test('Reviews API supports posting, sorting, and marking helpful', async () => {
  const postRes = await api('/api/reviews', {
    method: 'POST',
    body: JSON.stringify({
      productId: 1,
      authorName: 'Kiran Rao',
      location: 'Mysuru',
      rating: 5,
      title: 'Pure quality',
      body: 'Very fresh sea buckthorn pulp.'
    })
  });
  assert.equal(postRes.status, 201);
  const reviewId = postRes.data.review.id;

  const helpfulRes = await api(`/api/reviews/${reviewId}/helpful`, { method: 'POST' });
  assert.equal(helpfulRes.status, 200);
  assert.equal(helpfulRes.data.helpful_count, 1);

  const listRes = await api('/api/reviews?productId=1&sort=pictures');
  assert.equal(listRes.status, 200);
  assert.ok(listRes.data.reviews.every((r) => r.media_urls.length > 0));
});

test('Admin API enforces auth, returns overview, and manages catalog/reviews', async () => {
  const unauth = await api('/api/admin/overview');
  assert.equal(unauth.status, 401);

  const loginRes = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'admin@offroot.in', password: 'OffRoot@2026' })
  });
  assert.equal(loginRes.status, 200);
  const authHeader = { Authorization: `Bearer ${loginRes.data.token}` };

  const overview = await api('/api/admin/overview', { headers: authHeader });
  assert.equal(overview.status, 200);
  assert.ok(overview.data.products.length >= 6);
  assert.ok(overview.data.reviews.length >= 9);

  const prodId = overview.data.products[0].id;
  const patchProd = await api(`/api/admin/products/${prodId}`, {
    method: 'PATCH',
    headers: authHeader,
    body: JSON.stringify({ origin: 'Gujarat & Rajasthan, India' })
  });
  assert.equal(patchProd.status, 200);
  assert.equal(patchProd.data.product.origin, 'Gujarat & Rajasthan, India');

  const reviewId = overview.data.reviews[0].id;
  const delRev = await api(`/api/admin/reviews/${reviewId}`, {
    method: 'DELETE',
    headers: authHeader
  });
  assert.equal(delRev.status, 200);
  assert.equal(delRev.data.deleted, true);
});

test('Inquiries API enforces auth on private endpoints while allowing public submission', async () => {
  // Public inquiry submission works without auth
  const createRes = await api('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Vikram Shah',
      email: 'vikram@example.com',
      phone: '9988776655',
      companyOrCity: 'Ahmedabad',
      inquiryType: 'Wholesale / Retail',
      productInterest: 'OFF ROOT Desert Prickly Pear 500ml',
      quantityEstimate: '50 bottles',
      message: 'Please share distributor catalog and specs.'
    })
  });
  assert.equal(createRes.status, 201);
  assert.ok(createRes.data.inquiry.inquiry_number.startsWith('INQ-2026-'));
  const inqId = createRes.data.inquiry.id;

  // Unauthenticated private endpoints return 401
  const unauthGet = await api('/api/inquiries?status=new');
  assert.equal(unauthGet.status, 401);
  const unauthPatch = await api(`/api/inquiries/${inqId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'contacted' })
  });
  assert.equal(unauthPatch.status, 401);
  const unauthDel = await api(`/api/inquiries/${inqId}`, { method: 'DELETE' });
  assert.equal(unauthDel.status, 401);

  // Wrong credentials fail with 401
  const badLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'admin@offroot.in', password: 'wrong-password' })
  });
  assert.equal(badLogin.status, 401);

  // Valid login succeeds and returns Bearer token
  const loginRes = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username: 'admin@offroot.in', password: 'OffRoot@2026' })
  });
  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.data.token);

  const authHeader = { Authorization: `Bearer ${loginRes.data.token}` };

  const meRes = await api('/api/auth/me', { headers: authHeader });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.data.authenticated, true);

  const listRes = await api('/api/inquiries?status=new', { headers: authHeader });
  assert.equal(listRes.status, 200);
  assert.ok(listRes.data.inquiries.some((i) => i.id === inqId));

  const patchRes = await api(`/api/inquiries/${inqId}`, {
    method: 'PATCH',
    headers: authHeader,
    body: JSON.stringify({ status: 'contacted', adminNotes: 'Called customer' })
  });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.data.inquiry.status, 'contacted');
  assert.equal(patchRes.data.inquiry.admin_notes, 'Called customer');

  const delRes = await api(`/api/inquiries/${inqId}`, { method: 'DELETE', headers: authHeader });
  assert.equal(delRes.status, 200);
  assert.equal(delRes.data.deleted, true);
});
