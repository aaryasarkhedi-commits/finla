import { Router } from 'express';
import { safeJsonParse } from '../db.js';

export function formatProductRow(db, row) {
  const variants = db
    .prepare('SELECT * FROM product_variants WHERE product_id = ? ORDER BY sort_order ASC, id ASC')
    .all(row.id);

  return {
    ...row,
    concern_tags: safeJsonParse(row.concern_tags, []),
    benefit_tags: safeJsonParse(row.benefit_tags, []),
    images: safeJsonParse(row.images, []),
    accordions: safeJsonParse(row.accordions, []),
    is_featured: Boolean(row.is_featured),
    variants
  };
}

export function createProductsRouter(db) {
  const router = Router();

  router.get('/', (req, res) => {
    const { category, concern, q } = req.query;
    const rows = db.prepare('SELECT * FROM products ORDER BY is_featured DESC, id ASC').all();
    let products = rows.map((r) => formatProductRow(db, r));

    if (category && category !== 'all') {
      const catLower = String(category).toLowerCase();
      products = products.filter((p) => p.category.toLowerCase() === catLower);
    }

    if (concern && concern !== 'all') {
      const concernLower = String(concern).toLowerCase();
      products = products.filter((p) =>
        p.concern_tags.some((t) => t.toLowerCase().includes(concernLower))
      );
    }

    if (q && String(q).trim()) {
      const term = String(q).trim().toLowerCase();
      products = products.filter(
        (p) =>
          p.title.toLowerCase().includes(term) ||
          p.short_title.toLowerCase().includes(term) ||
          p.subtitle.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term) ||
          p.concern_tags.some((t) => t.toLowerCase().includes(term))
      );
    }

    res.json({ products });
  });

  router.get('/:slug', (req, res) => {
    const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug);
    if (!row) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = formatProductRow(db, row);
    const relatedRows = db
      .prepare('SELECT * FROM products WHERE id != ? ORDER BY is_featured DESC, id ASC LIMIT 4')
      .all(row.id);
    const related = relatedRows.map((r) => formatProductRow(db, r));

    // Frequently bought together candidates (flagship + Omega 7 + Gummies)
    const fbtRows = db
      .prepare(
        `SELECT * FROM products WHERE slug IN (?, ?, ?) ORDER BY id ASC`
      )
      .all(
        'wellwith-sea-buckthorn-juice-300ml',
        'omega-7-sea-buckthorn-oil-capsules',
        'sea-buckthorn-immunity-gummies'
      );
    const fbtProducts = fbtRows.map((r) => formatProductRow(db, r));

    res.json({ product, related, fbtProducts });
  });

  return router;
}
