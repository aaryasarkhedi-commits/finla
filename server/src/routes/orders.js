import { Router } from 'express';
import { safeJsonParse } from '../db.js';
import { buildCartPayload, getSessionId } from './cart.js';

function generateOrderNumber() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `WW-2026-${num}`;
}

export function createOrdersRouter(db) {
  const router = Router();

  router.post('/', (req, res) => {
    const sessionId = getSessionId(req);
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      state,
      pincode,
      paymentMethod = 'UPI'
    } = req.body || {};

    if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !city || !state || !pincode) {
      return res.status(400).json({ error: 'All shipping and contact fields are required.' });
    }

    const cart = buildCartPayload(db, sessionId);
    if (cart.items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }

    const orderNumber = generateOrderNumber();
    const { summary } = cart;
    const paymentStatus = paymentMethod === 'COD' ? 'pending' : 'paid';

    db.exec('BEGIN');
    try {
      const insertResult = db
        .prepare(`
          INSERT INTO orders (
            order_number, session_id, customer_name, customer_email, customer_phone,
            shipping_address, city, state, pincode, payment_method, payment_status,
            order_status, subtotal, mrp_savings, discount_amount, coupon_code,
            shipping_fee, total, free_gifts, items
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          orderNumber,
          sessionId,
          String(customerName).trim(),
          String(customerEmail).trim(),
          String(customerPhone).trim(),
          String(shippingAddress).trim(),
          String(city).trim(),
          String(state).trim(),
          String(pincode).trim(),
          String(paymentMethod).toUpperCase(),
          paymentStatus,
          'confirmed',
          summary.subtotal,
          summary.mrpSavings,
          summary.discountAmount,
          summary.appliedCoupon?.code || null,
          summary.shippingFee,
          summary.total,
          JSON.stringify(summary.unlockedGifts),
          JSON.stringify(cart.items)
        );

      const decrementStock = db.prepare(
        'UPDATE product_variants SET stock = MAX(0, stock - ?) WHERE id = ?'
      );
      for (const item of cart.items) {
        decrementStock.run(item.quantity, item.variantId);
      }

      db.prepare('DELETE FROM cart_items WHERE session_id = ?').run(sessionId);
      db.prepare('DELETE FROM cart_coupons WHERE session_id = ?').run(sessionId);

      db.exec('COMMIT');

      const orderRow = db.prepare('SELECT * FROM orders WHERE id = ?').get(insertResult.lastInsertRowid);
      res.status(201).json({
        order: {
          ...orderRow,
          free_gifts: safeJsonParse(orderRow.free_gifts, []),
          items: safeJsonParse(orderRow.items, [])
        }
      });
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  });

  router.get('/track', (req, res) => {
    const { orderNumber } = req.query;
    if (!orderNumber) {
      return res.status(400).json({ error: 'orderNumber query parameter is required.' });
    }

    const row = db
      .prepare('SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)')
      .get(String(orderNumber).trim());

    if (!row) {
      return res.status(404).json({ error: `Order ${orderNumber} not found.` });
    }

    res.json({
      order: {
        ...row,
        free_gifts: safeJsonParse(row.free_gifts, []),
        items: safeJsonParse(row.items, [])
      }
    });
  });

  return router;
}
