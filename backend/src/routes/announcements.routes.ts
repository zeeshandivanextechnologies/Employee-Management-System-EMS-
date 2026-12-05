import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

function formatDate(d: any) {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 10);
  return new Date(d).toISOString().slice(0, 10);
}

function mapAnnouncement(row: any) {
  return {
    id: row.id,
    noticeCode: row.notice_code,
    title: row.title,
    category: row.category,
    priority: row.priority,
    targetAudience: row.target_audience,
    department: row.department || '',
    publishDate: formatDate(row.publish_date),
    expiryDate: formatDate(row.expiry_date),
    isPinned: Boolean(row.is_pinned),
    status: row.status,
    details: row.details || {},
    createdAt: row.created_at,
  };
}

// GET /api/v1/announcements
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM announcements ORDER BY is_pinned DESC, publish_date DESC, created_at DESC`
    );
    res.json({ success: true, data: result.rows.map(mapAnnouncement) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load announcements' });
  }
});

// GET /api/v1/announcements/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT * FROM announcements WHERE id::text = $1 OR notice_code = $1 LIMIT 1`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    res.json({ success: true, data: mapAnnouncement(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load announcement' });
  }
});

// POST /api/v1/announcements
router.post('/', async (req, res) => {
  try {
    const {
      noticeCode,
      title,
      category,
      priority,
      targetAudience,
      department,
      publishDate,
      expiryDate,
      isPinned,
      status,
      details,
    } = req.body;

    if (!title || !category) {
      return res.status(400).json({ success: false, message: 'Title and Category are required' });
    }

    const code = noticeCode || `NTC-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO announcements (
        notice_code, title, category, priority, target_audience, department,
        publish_date, expiry_date, is_pinned, status, details
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING *`,
      [
        code,
        title,
        category,
        priority || 'Normal',
        targetAudience || 'All Employees',
        department || null,
        publishDate || new Date().toISOString().slice(0, 10),
        expiryDate || null,
        Boolean(isPinned),
        status || 'Published',
        JSON.stringify(details || {}),
      ]
    );

    res.status(201).json({ success: true, data: mapAnnouncement(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create announcement' });
  }
});

// PUT /api/v1/announcements/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      category,
      priority,
      targetAudience,
      department,
      publishDate,
      expiryDate,
      isPinned,
      status,
      details,
    } = req.body;

    const result = await pool.query(
      `UPDATE announcements SET
        title = COALESCE($2, title),
        category = COALESCE($3, category),
        priority = COALESCE($4, priority),
        target_audience = COALESCE($5, target_audience),
        department = $6,
        publish_date = COALESCE($7, publish_date),
        expiry_date = $8,
        is_pinned = COALESCE($9, is_pinned),
        status = COALESCE($10, status),
        details = COALESCE($11, details)
      WHERE id::text = $1 OR notice_code = $1
      RETURNING *`,
      [
        id,
        title,
        category,
        priority,
        targetAudience,
        department || null,
        publishDate || null,
        expiryDate || null,
        typeof isPinned === 'boolean' ? isPinned : null,
        status,
        details ? JSON.stringify(details) : null,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    res.json({ success: true, data: mapAnnouncement(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update announcement' });
  }
});

// PATCH /api/v1/announcements/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await pool.query(
      `UPDATE announcements SET status = $2 WHERE id::text = $1 OR notice_code = $1 RETURNING *`,
      [id, status]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    res.json({ success: true, data: mapAnnouncement(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update status' });
  }
});

// DELETE /api/v1/announcements/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `DELETE FROM announcements WHERE id::text = $1 OR notice_code = $1 RETURNING id`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }
    res.json({ success: true, message: 'Announcement deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete announcement' });
  }
});

export default router;
