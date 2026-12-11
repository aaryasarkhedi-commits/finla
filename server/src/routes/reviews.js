import { Router } from 'express';
import { safeJsonParse } from '../db.js';

export function createReviewsRouter(db) {
  const router = Router();

  router.get('/', (req, res) => {
    const productId = Number(req.query.productId) || 1;
    const sort = String(req.query.sort || 'recent');

    let orderBy = 'created_at DESC, id DESC';
    let extraWhere = '';

    switch (sort) {
      case 'highest':
        orderBy = 'rating DESC, created_at DESC';
        break;
      case 'lowest':
        orderBy = 'rating ASC, created_at DESC';
        break;
      case 'pictures':
        extraWhere = "AND media_urls != '[]'";
        orderBy = 'created_at DESC';
        break;
      case 'pictures-first':
        orderBy = "CASE WHEN media_urls != '[]' THEN 0 ELSE 1 END ASC, created_at DESC";
        break;
      case 'helpful':
        orderBy = 'helpful_count DESC, created_at DESC';
        break;
      default:
        orderBy = 'created_at DESC, id DESC';
    }

    const rows = db
      .prepare(`SELECT * FROM reviews WHERE product_id = ? ${extraWhere} ORDER BY ${orderBy}`)
      .all(productId);

    const reviews = rows.map((r) => ({
      ...r,
      verified: Boolean(r.verified),
      media_urls: safeJsonParse(r.media_urls, [])
    }));

    const product = db
      .prepare('SELECT rating_avg, rating_count FROM products WHERE id = ?')
      .get(productId);

    const breakdownRows = db
      .prepare('SELECT rating, COUNT(*) AS cnt FROM reviews WHERE product_id = ? GROUP BY rating')
      .all(productId);

    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const b of breakdownRows) {
      counts[b.rating] = b.cnt;
    }

    res.json({
      reviews,
      summary: {
        average: product?.rating_avg || 4.72,
        totalCount: product?.rating_count || reviews.length,
        breakdown: counts
      }
    });
  });

  router.post('/', (req, res) => {
    const {
      productId = 1,
      authorName,
      authorEmail = '',
      location = 'India',
      rating,
      title,
      body,
      mediaUrl = ''
    } = req.body || {};

    const numRating = Number(rating);
    if (!authorName || !title || !body || !Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ error: 'Name, rating (1-5), title, and review body are required.' });
    }

    const mediaUrls = mediaUrl && String(mediaUrl).trim() ? [String(mediaUrl).trim()] : [];

    const insertRes = db
      .prepare(`
        INSERT INTO reviews (product_id, author_name, author_email, location, rating, title, body, verified, media_urls)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
      `)
      .run(
        Number(productId),
        String(authorName).trim(),
        String(authorEmail).trim(),
        String(location).trim(),
        numRating,
        String(title).trim(),
        String(body).trim(),
        JSON.stringify(mediaUrls)
      );

    // Update product rating aggregate cleanly
    const agg = db
      .prepare('SELECT COUNT(*) AS cnt, AVG(rating) AS avg_rating FROM reviews WHERE product_id = ?')
      .get(Number(productId));

    const product = db.prepare('SELECT rating_count FROM products WHERE id = ?').get(Number(productId));
    const nextCount = (product?.rating_count || 0) + 1;
    const roundedAvg = Math.round((agg.avg_rating || 4.7) * 100) / 100;

    db.prepare('UPDATE products SET rating_avg = ?, rating_count = ? WHERE id = ?').run(
      roundedAvg,
      nextCount,
      Number(productId)
    );

    const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(insertRes.lastInsertRowid);
    res.status(201).json({
      review: {
        ...created,
        verified: Boolean(created.verified),
        media_urls: safeJsonParse(created.media_urls, [])
      }
    });
  });

  router.post('/:id/helpful', (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id FROM reviews WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Review not found' });
    }

    db.prepare('UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?').run(id);
    const updated = db.prepare('SELECT helpful_count FROM reviews WHERE id = ?').get(id);
    res.json({ id, helpful_count: updated.helpful_count });
  });

  return router;
}
