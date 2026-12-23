import { Router } from 'express';

export function createContentRouter(db) {
  const router = Router();

  router.get('/blogs', (_req, res) => {
    const blogs = db.prepare('SELECT * FROM blogs ORDER BY id ASC').all();
    res.json({ blogs });
  });

  router.get('/faqs', (_req, res) => {
    const faqs = db.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all();
    res.json({ faqs });
  });

  router.get('/coupons', (_req, res) => {
    const coupons = db.prepare('SELECT code, discount_type, discount_value, min_order, description FROM coupons WHERE active = 1').all();
    res.json({ coupons });
  });

  router.post('/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    db.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)').run(email);
    res.status(201).json({
      subscribed: true,
      email,
      message: 'Thank you for subscribing to our wellness journal and product updates!'
    });
  });

  return router;
}
