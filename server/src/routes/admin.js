import { Router } from 'express';
import { safeJsonParse } from '../db.js';
import { formatProductRow } from './products.js';

export function createAdminRouter(db) {
  const router = Router();

  router.get('/overview', (_req, res) => {
    const orderStats = db
      .prepare('SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS revenue FROM orders')
      .get();
    const productStats = db.prepare('SELECT COUNT(*) AS count FROM products').get();
    const reviewStats = db.prepare('SELECT COUNT(*) AS count FROM reviews').get();
    const subscriberStats = db.prepare('SELECT COUNT(*) AS count FROM subscribers').get();

    const orders = db
      .prepare('SELECT * FROM orders ORDER BY created_at DESC, id DESC LIMIT 50')
      .all()
      .map((o) => ({
        ...o,
        free_gifts: safeJsonParse(o.free_gifts, []),
        items: safeJsonParse(o.items, [])
      }));

    const products = db
      .prepare('SELECT * FROM products ORDER BY id ASC')
      .all()
      .map((p) => formatProductRow(db, p));

    const coupons = db.prepare('SELECT * FROM coupons ORDER BY code ASC').all();
    const subscribers = db.prepare('SELECT * FROM subscribers ORDER BY id DESC LIMIT 50').all();

    res.json({
      kpis: {
        totalOrders: orderStats.count,
        totalRevenue: Math.round(orderStats.revenue * 100) / 100,
        totalProducts: productStats.count,
        totalReviews: reviewStats.count,
        totalSubscribers: subscriberStats.count
      },
      orders,
      products,
      coupons,
      subscribers
    });
  });

  router.patch('/orders/:id', (req, res) => {
    const id = Number(req.params.id);
    const { orderStatus, paymentStatus } = req.body || {};

    const allowedStatuses = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
    const allowedPayments = ['pending', 'paid', 'refunded'];

    if (orderStatus && !allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }
    if (paymentStatus && !allowedPayments.includes(paymentStatus)) {
      return res.status(400).json({ error: 'Invalid payment status' });
    }

    const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Order not found' });
    }

    db.prepare(`
      UPDATE orders
      SET order_status = COALESCE(?, order_status),
          payment_status = COALESCE(?, payment_status),
          updated_at = datetime('now')
      WHERE id = ?
    `).run(orderStatus || null, paymentStatus || null, id);

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    res.json({
      order: {
        ...updated,
        free_gifts: safeJsonParse(updated.free_gifts, []),
        items: safeJsonParse(updated.items, [])
      }
    });
  });

  router.patch('/variants/:id', (req, res) => {
    const id = Number(req.params.id);
    const { price, mrp, stock } = req.body || {};
    const existing = db.prepare('SELECT * FROM product_variants WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Variant not found' });
    }

    const nextPrice = price !== undefined ? Math.max(1, Number(price)) : existing.price;
    const nextMrp = mrp !== undefined ? Math.max(nextPrice, Number(mrp)) : existing.mrp;
    const nextStock = stock !== undefined ? Math.max(0, Math.floor(Number(stock))) : existing.stock;

    db.prepare('UPDATE product_variants SET price = ?, mrp = ?, stock = ? WHERE id = ?').run(
      nextPrice,
      nextMrp,
      nextStock,
      id
    );

    const updated = db.prepare('SELECT * FROM product_variants WHERE id = ?').get(id);
    res.json({ variant: updated });
  });

  router.post('/coupons', (req, res) => {
    const { code, discount_type = 'percent', discount_value, min_order = 0, description = '' } = req.body || {};
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode || !Number.isFinite(Number(discount_value)) || Number(discount_value) <= 0) {
      return res.status(400).json({ error: 'Valid coupon code and discount value are required.' });
    }

    db.prepare(`
      INSERT INTO coupons (code, discount_type, discount_value, min_order, description, active)
      VALUES (?, ?, ?, ?, ?, 1)
      ON CONFLICT(code) DO UPDATE SET
        discount_type = excluded.discount_type,
        discount_value = excluded.discount_value,
        min_order = excluded.min_order,
        description = excluded.description,
        active = 1
    `).run(cleanCode, discount_type, Number(discount_value), Number(min_order) || 0, description);

    const coupons = db.prepare('SELECT * FROM coupons ORDER BY code ASC').all();
    res.status(201).json({ coupons });
  });

  router.patch('/coupons/:code', (req, res) => {
    const cleanCode = String(req.params.code || '').toUpperCase();
    const { active } = req.body || {};
    db.prepare('UPDATE coupons SET active = ? WHERE code = ?').run(active ? 1 : 0, cleanCode);
    const coupons = db.prepare('SELECT * FROM coupons ORDER BY code ASC').all();
    res.json({ coupons });
  });

  return router;
}
