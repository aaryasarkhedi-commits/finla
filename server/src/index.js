import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { getDb } from './db.js';
import { seedIfEmpty } from './seed.js';
import { createProductsRouter } from './routes/products.js';
import { createCartRouter } from './routes/cart.js';
import { createOrdersRouter } from './routes/orders.js';
import { createReviewsRouter } from './routes/reviews.js';
import { createContentRouter } from './routes/content.js';
import { createAdminRouter } from './routes/admin.js';
import { createInquiriesRouter } from './routes/inquiries.js';
import { createAuthRouter } from './routes/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(dbPath) {
  const db = getDb(dbPath);
  seedIfEmpty(db);

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'wellwith-backend', timestamp: new Date().toISOString() });
  });

  app.use('/api/products', createProductsRouter(db));
  app.use('/api/cart', createCartRouter(db));
  app.use('/api/orders', createOrdersRouter(db));
  app.use('/api/reviews', createReviewsRouter(db));
  app.use('/api/content', createContentRouter(db));
  app.use('/api/admin', createAdminRouter(db));
  app.use('/api/inquiries', createInquiriesRouter(db));
  app.use('/api/auth', createAuthRouter());

  // Serve built React frontend if present (local/VPS mode; Vercel CDN serves client/dist)
  const clientDistDir = path.join(__dirname, '..', '..', 'client', 'dist');
  if (!process.env.VERCEL && fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMainModule) {
  const PORT = Number(process.env.PORT) || 5000;
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`WellWith backend listening on http://localhost:${PORT}`);
  });
}
