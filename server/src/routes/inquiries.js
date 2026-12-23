import { Router } from 'express';
import { requirePortalAuth } from '../utils/auth.js';

function generateInquiryNumber() {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `INQ-2026-${num}`;
}

const ALLOWED_STATUSES = ['new', 'contacted', 'qualified', 'closed'];

export function createInquiriesRouter(db) {
  const router = Router();

  router.get('/', requirePortalAuth, (req, res) => {
    const status = String(req.query.status || 'all').toLowerCase();
    const q = String(req.query.q || '').trim().toLowerCase();

    let rows = db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC, id DESC').all();

    const counts = {
      all: rows.length,
      new: rows.filter((r) => r.status === 'new').length,
      contacted: rows.filter((r) => r.status === 'contacted').length,
      qualified: rows.filter((r) => r.status === 'qualified').length,
      closed: rows.filter((r) => r.status === 'closed').length
    };

    if (status !== 'all' && ALLOWED_STATUSES.includes(status)) {
      rows = rows.filter((r) => r.status === status);
    }

    if (q) {
      rows = rows.filter(
        (r) =>
          r.inquiry_number.toLowerCase().includes(q) ||
          r.full_name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.phone.toLowerCase().includes(q) ||
          r.company_or_city.toLowerCase().includes(q) ||
          r.product_interest.toLowerCase().includes(q) ||
          r.message.toLowerCase().includes(q)
      );
    }

    res.json({ inquiries: rows, counts });
  });

  router.post('/', (req, res) => {
    const {
      fullName,
      email,
      phone,
      companyOrCity = '',
      inquiryType = 'Product Inquiry',
      productInterest = '',
      quantityEstimate = '',
      message
    } = req.body || {};

    if (!fullName || !email || !phone || !message) {
      return res.status(400).json({ error: 'Name, email, phone number, and message are required.' });
    }

    const cleanEmail = String(email).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const inquiryNumber = generateInquiryNumber();

    const result = db
      .prepare(`
        INSERT INTO inquiries (
          inquiry_number, full_name, email, phone, company_or_city,
          inquiry_type, product_interest, quantity_estimate, message, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')
      `)
      .run(
        inquiryNumber,
        String(fullName).trim(),
        cleanEmail,
        String(phone).trim(),
        String(companyOrCity).trim(),
        String(inquiryType).trim() || 'Product Inquiry',
        String(productInterest).trim(),
        String(quantityEstimate).trim(),
        String(message).trim()
      );

    const created = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ inquiry: created });
  });

  router.patch('/:id', requirePortalAuth, (req, res) => {
    const id = Number(req.params.id);
    const { status, adminNotes } = req.body || {};

    if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid inquiry status.' });
    }

    const existing = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    db.prepare(`
      UPDATE inquiries
      SET status = COALESCE(?, status),
          admin_notes = COALESCE(?, admin_notes),
          updated_at = datetime('now')
      WHERE id = ?
    `).run(
      status !== undefined ? status : null,
      adminNotes !== undefined ? String(adminNotes) : null,
      id
    );

    const updated = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    res.json({ inquiry: updated });
  });

  router.delete('/:id', requirePortalAuth, (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id FROM inquiries WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
    res.json({ deleted: true, id });
  });

  return router;
}
