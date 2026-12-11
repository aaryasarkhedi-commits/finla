import { Router } from 'express';
import { safeJsonParse } from '../db.js';
import { calculateCartSummary } from '../utils/pricing.js';

export function getSessionId(req) {
  return String(req.headers['x-session-id'] || req.query.sessionId || 'guest-default').slice(0, 120);
}

export function buildCartPayload(db, sessionId) {
  const rows = db
    .prepare(`
      SELECT
        ci.id AS cart_item_id,
        ci.quantity,
        p.id AS product_id,
        p.slug,
        p.short_title,
        p.title,
        p.images,
        v.id AS variant_id,
        v.label AS variant_label,
        v.badge_text,
        v.price,
        v.mrp,
        v.image_url AS variant_image_url,
        v.stock
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      JOIN product_variants v ON v.id = ci.variant_id
      WHERE ci.session_id = ?
      ORDER BY ci.id ASC
    `)
    .all(sessionId);

  const items = rows.map((r) => {
    const productImages = safeJsonParse(r.images, []);
    return {
      id: r.cart_item_id,
      productId: r.product_id,
      variantId: r.variant_id,
      slug: r.slug,
      title: r.short_title || r.title,
      variantLabel: r.variant_label,
      badgeText: r.badge_text,
      price: Number(r.price),
      mrp: Number(r.mrp),
      quantity: Number(r.quantity),
      stock: Number(r.stock),
      image: r.variant_image_url || productImages[0] || ''
    };
  });

  const savedCoupon = db
    .prepare('SELECT code FROM cart_coupons WHERE session_id = ?')
    .get(sessionId);
  const couponRow = savedCoupon
    ? db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(savedCoupon.code)
    : null;

  const summary = calculateCartSummary(items, couponRow);

  // Recommended quick add-ons not yet in cart
  const recRows = db
    .prepare(`
      SELECT p.id, p.slug, p.short_title, p.images,
             v.id AS variant_id, v.label AS variant_label, v.price, v.mrp, v.image_url
      FROM products p
      JOIN product_variants v ON v.product_id = p.id
      WHERE v.sort_order = 1 AND p.slug != 'wellwith-sea-buckthorn-juice-300ml'
      ORDER BY p.id ASC
      LIMIT 4
    `)
    .all();

  const recommendations = recRows.map((r) => ({
    productId: r.id,
    variantId: r.variant_id,
    slug: r.slug,
    title: r.short_title,
    variantLabel: r.variant_label,
    price: Number(r.price),
    mrp: Number(r.mrp),
    image: r.image_url || safeJsonParse(r.images, [])[0] || ''
  }));

  return { sessionId, items, summary, recommendations };
}

export function createCartRouter(db) {
  const router = Router();

  router.get('/', (req, res) => {
    const sessionId = getSessionId(req);
    res.json(buildCartPayload(db, sessionId));
  });

  router.post('/items', (req, res) => {
    const sessionId = getSessionId(req);
    const { productId, variantId, quantity = 1 } = req.body || {};

    const variant = db
      .prepare('SELECT * FROM product_variants WHERE id = ? AND product_id = ?')
      .get(Number(variantId), Number(productId));

    if (!variant) {
      return res.status(404).json({ error: 'Product variant not found' });
    }

    const qty = Math.max(1, Math.min(20, Number(quantity) || 1));

    db.prepare(`
      INSERT INTO cart_items (session_id, product_id, variant_id, quantity)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(session_id, variant_id)
      DO UPDATE SET quantity = MIN(20, quantity + excluded.quantity), updated_at = datetime('now')
    `).run(sessionId, Number(productId), Number(variantId), qty);

    res.status(201).json(buildCartPayload(db, sessionId));
  });

  router.post('/bundle', (req, res) => {
    const sessionId = getSessionId(req);
    const { items } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Bundle items array is required' });
    }

    const upsert = db.prepare(`
      INSERT INTO cart_items (session_id, product_id, variant_id, quantity)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(session_id, variant_id)
      DO UPDATE SET quantity = MIN(20, quantity + excluded.quantity), updated_at = datetime('now')
    `);

    for (const entry of items) {
      const variant = db
        .prepare('SELECT * FROM product_variants WHERE id = ? AND product_id = ?')
        .get(Number(entry.variantId), Number(entry.productId));
      if (variant) {
        upsert.run(sessionId, Number(entry.productId), Number(entry.variantId), Math.max(1, Number(entry.quantity) || 1));
      }
    }

    res.status(201).json(buildCartPayload(db, sessionId));
  });

  router.patch('/items/:id', (req, res) => {
    const sessionId = getSessionId(req);
    const itemId = Number(req.params.id);
    const quantity = Number(req.body?.quantity);

    if (!Number.isFinite(quantity)) {
      return res.status(400).json({ error: 'Valid quantity is required' });
    }

    if (quantity <= 0) {
      db.prepare('DELETE FROM cart_items WHERE id = ? AND session_id = ?').run(itemId, sessionId);
    } else {
      db.prepare(
        "UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ? AND session_id = ?"
      ).run(Math.min(20, Math.floor(quantity)), itemId, sessionId);
    }

    res.json(buildCartPayload(db, sessionId));
  });

  router.delete('/items/:id', (req, res) => {
    const sessionId = getSessionId(req);
    db.prepare('DELETE FROM cart_items WHERE id = ? AND session_id = ?').run(Number(req.params.id), sessionId);
    res.json(buildCartPayload(db, sessionId));
  });

  router.post('/coupon', (req, res) => {
    const sessionId = getSessionId(req);
    const code = String(req.body?.code || '').trim().toUpperCase();

    if (!code) {
      db.prepare('DELETE FROM cart_coupons WHERE session_id = ?').run(sessionId);
      return res.json(buildCartPayload(db, sessionId));
    }

    const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').get(code);
    if (!coupon) {
      return res.status(400).json({ error: `Coupon "${code}" is invalid or expired.` });
    }

    db.prepare(`
      INSERT INTO cart_coupons (session_id, code, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(session_id) DO UPDATE SET code = excluded.code, updated_at = datetime('now')
    `).run(sessionId, code);

    res.json(buildCartPayload(db, sessionId));
  });

  return router;
}
