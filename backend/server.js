// backend/server.js
require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const db = require('./db');
const exchangeService = require('./exchangeRateService');

const app = express();
app.use(cors());
app.use(express.json()); // parse JSON bodies

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 4000;

// DB insert helper (same as before)
function insertTransaction({ amount, currency, converted_inr, category, description, status, timestamp_utc }) {
  const stmt = db.prepare(`
    INSERT INTO transactions
    (amount, currency, converted_inr, category, description, status, timestamp_utc)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(amount, currency, converted_inr, category, description, status, timestamp_utc);
  return info.lastInsertRowid;
}

// GET all
app.get('/transactions', (req, res) => {
  const rows = db.prepare('SELECT * FROM transactions ORDER BY id DESC').all();
  res.json(rows);
});

// Summary
app.get('/summary', (req, res) => {
  const totalRow = db.prepare("SELECT SUM(converted_inr) as total_inr FROM transactions WHERE status='converted'").get();
  const countRow = db.prepare('SELECT COUNT(*) as count FROM transactions').get();
  // category breakdown - choose SUM(converted_inr) where converted_inr is not null
  const byCategory = db.prepare(`
    SELECT category, COUNT(*) as count, SUM(COALESCE(converted_inr,0)) as total_inr
    FROM transactions
    GROUP BY category
  `).all();
  res.json({
    total_inr: totalRow.total_inr || 0,
    count: countRow.count || 0,
    byCategory
  });
});

// POST add transaction
app.post('/transactions', async (req, res) => {
  try {
    const { amount, currency, category, description } = req.body;

    // Validation
    if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Amount must be a number > 0' });
    }
    if (!['INR', 'USD'].includes(currency)) {
      return res.status(400).json({ error: 'Currency must be INR or USD' });
    }
    if (!category) {
      return res.status(400).json({ error: 'Category is required' });
    }
    if (description && description.length > 100) {
      return res.status(400).json({ error: 'Description too long (max 100 chars)' });
    }

    let converted_inr = null;
    let status = 'pending';

    try {
      const rate = await exchangeService.getRate();
      converted_inr = currency === 'USD' ? parseFloat((amount * rate).toFixed(2)) : parseFloat(amount.toFixed(2));
      status = 'converted';
    } catch (e) {
      // Rate fetch failed - keep pending
      console.warn('Rate fetch failed at POST /transactions:', e.message || e);
      converted_inr = null;
      status = 'pending';
    }

    const ts = new Date().toISOString();
    const id = insertTransaction({ amount, currency, converted_inr, category, description, status, timestamp_utc: ts });
    const saved = db.prepare('SELECT * FROM transactions WHERE id=?').get(id);

    io.emit('transaction_added', saved);
    res.json(saved);
  } catch (err) {
    console.error('POST /transactions error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Bulk sync (frontend offline sync)
app.post('/sync', async (req, res) => {
  const items = Array.isArray(req.body) ? req.body : [];
  const results = [];
  for (const it of items) {
    try {
      const { amount, currency, category, description, timestamp_utc } = it;
      if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) { results.push({ ok: false, error: 'Invalid amount' }); continue; }
      if (description && description.length > 100) { results.push({ ok: false, error: 'Description too long' }); continue; }

      let converted_inr = null;
      let status = 'pending';
      try {
        const rate = await exchangeService.getRate();
        converted_inr = currency === 'USD' ? parseFloat((amount * rate).toFixed(2)) : parseFloat(amount.toFixed(2));
        status = 'converted';
      } catch (e) {
        converted_inr = null; status = 'pending';
      }
      const ts = timestamp_utc || new Date().toISOString();
      const id = insertTransaction({ amount, currency, converted_inr, category, description, status, timestamp_utc: ts });
      const saved = db.prepare('SELECT * FROM transactions WHERE id=?').get(id);
      io.emit('transaction_added', saved);
      results.push({ ok: true, row: saved });
    } catch (e) {
      console.error('sync item error', e);
      results.push({ ok: false, error: 'Server error' });
    }
  }
  res.json(results);
});

// Force convert any pending transactions (route + you can call from cron)
app.post('/convert-pending', async (req, res) => {
  try {
    // fetch pending rows
    const pending = db.prepare("SELECT * FROM transactions WHERE status='pending'").all();
    if (!pending.length) return res.json({ converted: 0, message: 'No pending transactions' });

    let rate;
    try {
      rate = await exchangeService.getRate();
    } catch (e) {
      return res.status(500).json({ error: 'Could not fetch exchange rate to convert pending items', details: e.message || e });
    }

    const updateStmt = db.prepare("UPDATE transactions SET converted_inr = ?, status = 'converted' WHERE id = ?");
    let convertedCount = 0;
    for (const p of pending) {
      let converted = p.currency === 'USD' ? parseFloat((p.amount * rate).toFixed(2)) : parseFloat(p.amount.toFixed(2));
      updateStmt.run(converted, p.id);
      const updated = db.prepare('SELECT * FROM transactions WHERE id=?').get(p.id);
      io.emit('transaction_added', updated); // emit update (frontend should handle duplicates)
      convertedCount++;
    }
    res.json({ converted: convertedCount });
  } catch (err) {
    console.error('POST /convert-pending error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Debug endpoints for rate
app.get('/rate/debug', (req, res) => {
  try {
    return res.json(exchangeService.getCacheInfo());
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});
app.post('/rate/refresh', async (req, res) => {
  try {
    const rate = await exchangeService.refreshRate();
    return res.json({ rate });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// start server
server.listen(PORT, () => {
  console.log(`Backend listening on ${PORT}`);
});
io.on('connection', (socket) => {
  console.log('Socket connected', socket.id);
});
