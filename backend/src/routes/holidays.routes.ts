import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT holiday_code AS id, holiday_name, TO_CHAR(holiday_date, 'YYYY-MM-DD') AS holiday_date, holiday_type, category, department, location, duration, status, details, created_at
       FROM holidays
       ORDER BY holiday_date ASC`
    );
    res.json({ holidays: result.rows });
  } catch {
    res.json({ holidays: [] });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT holiday_code AS id, holiday_name, TO_CHAR(holiday_date, 'YYYY-MM-DD') AS holiday_date, holiday_type, category, department, location, duration, status, details
       FROM holidays
       WHERE holiday_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ holiday: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Holiday not found' });
});

router.post('/', async (req, res) => {
  const {
    holidayName,
    holidayDate,
    holidayType,
    category,
    department,
    location,
    duration,
    status,
  } = req.body as Record<string, string | undefined>;

  if (!holidayName || !holidayDate) {
    res.status(400).json({ error: 'Holiday Name and Holiday Date are required' });
    return;
  }

  let holCode = `HOL-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM holidays');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    holCode = `HOL-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO holidays (holiday_code, holiday_name, TO_CHAR(holiday_date, 'YYYY-MM-DD') AS holiday_date, holiday_type, category, department, location, duration, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)`,
      [
        holCode,
        holidayName.trim(),
        holidayDate,
        holidayType || 'National',
        category || 'Public Holiday',
        department || 'All Departments',
        location || 'All Locations',
        duration || 'Full Day',
        status || 'Active',
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save holiday' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Holiday added',
    holiday: { id: holCode, holidayName },
  });
});

router.put('/:id', async (req, res) => {
  const {
    holidayName,
    holidayDate,
    holidayType,
    category,
    department,
    location,
    duration,
    status,
  } = req.body as Record<string, string | undefined>;

  try {
    await pool.query(
      `UPDATE holidays
       SET holiday_name = $1, holiday_date = $2, holiday_type = $3, category = $4, department = $5, location = $6, duration = $7, status = $8, details = $9::jsonb
       WHERE holiday_code = $10`,
      [
        holidayName || '',
        holidayDate || null,
        holidayType || 'National',
        category || 'Public Holiday',
        department || 'All Departments',
        location || 'All Locations',
        duration || 'Full Day',
        status || 'Active',
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update holiday' });
    return;
  }
  res.json({ success: true, message: 'Holiday updated', holiday: { id: req.params.id } });
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  const nextStatus = status === 'Inactive' ? 'Inactive' : 'Active';
  try {
    await pool.query('UPDATE holidays SET status = $1 WHERE holiday_code = $2', [
      nextStatus,
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status: nextStatus });
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM holidays WHERE holiday_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Holiday deleted', id: req.params.id });
});

export default router;
