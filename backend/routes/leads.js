const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// Validation helpers
const VALID_SOURCES = ['Call', 'WhatsApp', 'Field'];
const VALID_STATUSES = ['Interested', 'Not Interested', 'Converted'];

const validatePhone = (phone) => /^[+\d\s\-().]{7,20}$/.test(phone);

// GET /api/leads — get all leads with optional search & filter
router.get('/', async (req, res) => {
  try {
    const { search, status, source } = req.query;
    let query = 'SELECT * FROM leads WHERE 1=1';
    const params = [];
    let idx = 1;

    if (search) {
      query += ` AND (LOWER(name) LIKE $${idx} OR phone LIKE $${idx})`;
      params.push(`%${search.toLowerCase()}%`);
      idx++;
    }
    if (status && VALID_STATUSES.includes(status)) {
      query += ` AND status = $${idx}`;
      params.push(status);
      idx++;
    }
    if (source && VALID_SOURCES.includes(source)) {
      query += ` AND source = $${idx}`;
      params.push(source);
      idx++;
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows, total: result.rowCount });
  } catch (err) {
    console.error('GET /leads error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/leads/stats — dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'Interested')::int AS interested,
        COUNT(*) FILTER (WHERE status = 'Not Interested')::int AS not_interested,
        COUNT(*) FILTER (WHERE status = 'Converted')::int AS converted,
        COUNT(*) FILTER (WHERE source = 'Call')::int AS from_call,
        COUNT(*) FILTER (WHERE source = 'WhatsApp')::int AS from_whatsapp,
        COUNT(*) FILTER (WHERE source = 'Field')::int AS from_field
      FROM leads
    `);
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('GET /leads/stats error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/leads — add a new lead
router.post('/', async (req, res) => {
  try {
    const { name, phone, source } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    if (!phone || !validatePhone(phone)) {
      return res.status(400).json({ success: false, message: 'Valid phone number is required' });
    }
    if (!source || !VALID_SOURCES.includes(source)) {
      return res.status(400).json({
        success: false,
        message: `Source must be one of: ${VALID_SOURCES.join(', ')}`,
      });
    }

    const result = await pool.query(
      `INSERT INTO leads (name, phone, source, status)
       VALUES ($1, $2, $3, 'Interested')
       RETURNING *`,
      [name.trim(), phone.trim(), source]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('POST /leads error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH /api/leads/:id/status — update lead status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const result = await pool.query(
      `UPDATE leads SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('PATCH /leads/:id/status error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE /api/leads/:id — delete a lead
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM leads WHERE id = $1 RETURNING id`, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    res.json({ success: true, message: 'Lead deleted successfully' });
  } catch (err) {
    console.error('DELETE /leads/:id error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
