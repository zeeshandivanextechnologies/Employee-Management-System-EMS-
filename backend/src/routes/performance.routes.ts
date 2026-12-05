import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

router.get('/reviews', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT review_code AS id, cycle_name, review_period, employee_id, employee_name, department, designation, reviewer_name, overall_rating, status, details, created_at
       FROM performance_reviews
       ORDER BY created_at DESC`
    );
    res.json({ reviews: result.rows });
  } catch {
    res.json({ reviews: [] });
  }
});

router.get('/reviews/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT review_code AS id, cycle_name, review_period, employee_id, employee_name, department, designation, reviewer_name, overall_rating, status, details
       FROM performance_reviews
       WHERE review_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ review: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Review not found' });
});

router.post('/reviews', async (req, res) => {
  const {
    cycleName,
    reviewPeriod,
    employeeId,
    employeeName,
    department,
    designation,
    reviewerName,
    overallRating,
    status,
  } = req.body as Record<string, string | number | undefined>;

  if (!cycleName || !employeeName) {
    res.status(400).json({ error: 'Cycle Name and Employee Name are required' });
    return;
  }

  let revCode = `REV-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM performance_reviews');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    revCode = `REV-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO performance_reviews (review_code, cycle_name, review_period, employee_id, employee_name, department, designation, reviewer_name, overall_rating, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)`,
      [
        revCode,
        String(cycleName).trim(),
        String(reviewPeriod || 'Quarterly'),
        String(employeeId || ''),
        String(employeeName).trim(),
        String(department || ''),
        String(designation || ''),
        String(reviewerName || ''),
        Number(overallRating || 0),
        String(status || 'Self Review Pending'),
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save performance review' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Review cycle started',
    review: { id: revCode, employeeName },
  });
});

router.put('/reviews/:id', async (req, res) => {
  const {
    cycleName,
    reviewPeriod,
    employeeId,
    employeeName,
    department,
    designation,
    reviewerName,
    overallRating,
    status,
  } = req.body as Record<string, string | number | undefined>;

  try {
    await pool.query(
      `UPDATE performance_reviews
       SET cycle_name = $1, review_period = $2, employee_id = $3, employee_name = $4, department = $5, designation = $6, reviewer_name = $7, overall_rating = $8, status = $9, details = $10::jsonb
       WHERE review_code = $11`,
      [
        String(cycleName || ''),
        String(reviewPeriod || 'Quarterly'),
        String(employeeId || ''),
        String(employeeName || ''),
        String(department || ''),
        String(designation || ''),
        String(reviewerName || ''),
        Number(overallRating || 0),
        String(status || 'Self Review Pending'),
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update performance review' });
    return;
  }
  res.json({ success: true, message: 'Review updated', review: { id: req.params.id } });
});

router.patch('/reviews/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  try {
    await pool.query('UPDATE performance_reviews SET status = $1 WHERE review_code = $2', [
      status || 'Completed',
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status });
});

router.delete('/reviews/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM performance_reviews WHERE review_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Review deleted', id: req.params.id });
});

router.get('/appraisals', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT appraisal_code AS id, employee_id, employee_name, department, current_designation, new_designation, current_ctc, increment_pct, new_ctc, effective_date, status, details, created_at
       FROM appraisals
       ORDER BY created_at DESC`
    );
    res.json({ appraisals: result.rows });
  } catch {
    res.json({ appraisals: [] });
  }
});

router.get('/appraisals/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT appraisal_code AS id, employee_id, employee_name, department, current_designation, new_designation, current_ctc, increment_pct, new_ctc, effective_date, status, details
       FROM appraisals
       WHERE appraisal_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ appraisal: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Appraisal not found' });
});

router.post('/appraisals', async (req, res) => {
  const {
    employeeId,
    employeeName,
    department,
    currentDesignation,
    newDesignation,
    currentCtc,
    incrementPct,
    newCtc,
    effectiveDate,
    status,
  } = req.body as Record<string, string | number | undefined>;

  if (!employeeName) {
    res.status(400).json({ error: 'Employee Name is required' });
    return;
  }

  let aprCode = `APR-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM appraisals');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    aprCode = `APR-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO appraisals (appraisal_code, employee_id, employee_name, department, current_designation, new_designation, current_ctc, increment_pct, new_ctc, effective_date, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb)`,
      [
        aprCode,
        String(employeeId || ''),
        String(employeeName).trim(),
        String(department || ''),
        String(currentDesignation || ''),
        String(newDesignation || ''),
        Number(currentCtc || 0),
        Number(incrementPct || 0),
        Number(newCtc || 0),
        effectiveDate ? String(effectiveDate) : null,
        String(status || 'Pending'),
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save appraisal' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Appraisal created',
    appraisal: { id: aprCode, employeeName },
  });
});

router.put('/appraisals/:id', async (req, res) => {
  const {
    employeeId,
    employeeName,
    department,
    currentDesignation,
    newDesignation,
    currentCtc,
    incrementPct,
    newCtc,
    effectiveDate,
    status,
  } = req.body as Record<string, string | number | undefined>;

  try {
    await pool.query(
      `UPDATE appraisals
       SET employee_id = $1, employee_name = $2, department = $3, current_designation = $4, new_designation = $5, current_ctc = $6, increment_pct = $7, new_ctc = $8, effective_date = $9, status = $10, details = $11::jsonb
       WHERE appraisal_code = $12`,
      [
        String(employeeId || ''),
        String(employeeName || ''),
        String(department || ''),
        String(currentDesignation || ''),
        String(newDesignation || ''),
        Number(currentCtc || 0),
        Number(incrementPct || 0),
        Number(newCtc || 0),
        effectiveDate ? String(effectiveDate) : null,
        String(status || 'Pending'),
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update appraisal' });
    return;
  }
  res.json({ success: true, message: 'Appraisal updated', appraisal: { id: req.params.id } });
});

router.patch('/appraisals/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  try {
    await pool.query('UPDATE appraisals SET status = $1 WHERE appraisal_code = $2', [
      status || 'Approved',
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status });
});

router.delete('/appraisals/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM appraisals WHERE appraisal_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Appraisal deleted', id: req.params.id });
});

export default router;
