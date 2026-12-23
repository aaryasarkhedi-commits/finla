import { Router } from 'express';
import { safeJsonParse } from '../db.js';
import { formatProductRow } from './products.js';
import { requirePortalAuth } from '../utils/auth.js';

export function createAdminRouter(db) {
  const router = Router();

  // Protect all admin routes with Bearer token authentication
  router.use(requirePortalAuth);

  router.get('/overview', (_req, res) => {
    const inquiryStats = db
      .prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_count FROM inquiries")
      .get();
    const productStats = db.prepare('SELECT COUNT(*) AS count FROM products').get();
    const reviewStats = db.prepare('SELECT COUNT(*) AS count FROM reviews').get();
    const subscriberStats = db.prepare('SELECT COUNT(*) AS count FROM subscribers').get();

    const products = db
      .prepare('SELECT * FROM products ORDER BY id ASC')
      .all()
      .map((p) => formatProductRow(db, p));

    const reviews = db
      .prepare(`
        SELECT r.*, p.short_title AS product_title
        FROM reviews r
        LEFT JOIN products p ON p.id = r.product_id
        ORDER BY r.created_at DESC, r.id DESC
        LIMIT 100
      `)
      .all()
      .map((r) => ({
        ...r,
        verified: Boolean(r.verified),
        media_urls: safeJsonParse(r.media_urls, [])
      }));

    const subscribers = db
      .prepare('SELECT * FROM subscribers ORDER BY id DESC LIMIT 100')
      .all();

    res.json({
      kpis: {
        totalInquiries: inquiryStats.total || 0,
        newInquiries: inquiryStats.new_count || 0,
        totalProducts: productStats.count || 0,
        totalReviews: reviewStats.count || 0,
        totalSubscribers: subscriberStats.count || 0
      },
      products,
      reviews,
      subscribers
    });
  });

  router.patch('/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const { shortTitle, subtitle, origin } = req.body || {};
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }

    db.prepare(`
      UPDATE products
      SET short_title = COALESCE(?, short_title),
          subtitle = COALESCE(?, subtitle),
          origin = COALESCE(?, origin)
      WHERE id = ?
    `).run(
      shortTitle !== undefined ? String(shortTitle).trim() : null,
      subtitle !== undefined ? String(subtitle).trim() : null,
      origin !== undefined ? String(origin).trim() : null,
      id
    );

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ product: formatProductRow(db, updated) });
  });

  router.delete('/reviews/:id', (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id, product_id FROM reviews WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Review not found' });
    }

    db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
    const agg = db
      .prepare('SELECT COUNT(*) AS cnt, COALESCE(AVG(rating), 4.7) AS avg_rating FROM reviews WHERE product_id = ?')
      .get(existing.product_id);
    db.prepare('UPDATE products SET rating_avg = ? WHERE id = ?').run(
      Math.round(agg.avg_rating * 100) / 100,
      existing.product_id
    );

    res.json({ deleted: true, id });
  });

  return router;
}
