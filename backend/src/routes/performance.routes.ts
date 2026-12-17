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

async function ensureSuperAdminPerfTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS performance_goals (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      employee_name VARCHAR(120),
      department VARCHAR(80),
      goal_title VARCHAR(200) NOT NULL,
      target_value NUMERIC(10,2) DEFAULT 100,
      achieved_value NUMERIC(10,2) DEFAULT 0,
      deadline DATE,
      status VARCHAR(32) DEFAULT 'In Progress',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS performance_pip (
      id SERIAL PRIMARY KEY,
      pip_code VARCHAR(32) NOT NULL,
      employee_id VARCHAR(64) NOT NULL,
      employee_name VARCHAR(120),
      department VARCHAR(80),
      issue TEXT NOT NULL,
      improvement_goals TEXT,
      start_date DATE DEFAULT CURRENT_DATE,
      end_date DATE,
      status VARCHAR(32) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS performance_feedback (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      employee_name VARCHAR(120),
      feedback_by VARCHAR(120) DEFAULT 'Super Admin',
      feedback_type VARCHAR(64) DEFAULT 'Positive Feedback',
      category VARCHAR(80) DEFAULT 'Recognition',
      description TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

router.get('/super-admin/overview', async (_req, res) => {
  try {
    await ensureSuperAdminPerfTables();
    const [revRes, appRes, goalRes, pipRes, fbRes, empRes] = await Promise.all([
      pool.query(`SELECT * FROM performance_reviews ORDER BY created_at DESC LIMIT 100`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM appraisals ORDER BY created_at DESC LIMIT 100`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM performance_goals ORDER BY created_at DESC LIMIT 100`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM performance_pip ORDER BY created_at DESC LIMIT 100`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM performance_feedback ORDER BY created_at DESC LIMIT 100`).catch(() => ({ rows: [] })),
      pool.query(`SELECT employee_code, full_name, department, designation FROM employees ORDER BY full_name ASC LIMIT 200`).catch(() => ({ rows: [] })),
    ]);

    const reviews = revRes.rows || [];
    const appraisals = appRes.rows || [];
    const pips = pipRes.rows || [];
    const employees = empRes.rows || [];
    const completed = reviews.filter((r: any) => String(r.status || '').toLowerCase().includes('complete') || String(r.status || '').toLowerCase() === 'approved').length;
    const pending = reviews.filter((r: any) => String(r.status || '').toLowerCase().includes('pending')).length;
    const avgScore = reviews.length
      ? Number((reviews.reduce((s: number, r: any) => s + Number(r.rating || r.score || 4), 0) / reviews.length).toFixed(1))
      : 0;
    const topPerformers = reviews.filter((r: any) => Number(r.rating || r.score || 0) >= 4).length;

    res.json({
      success: true,
      data: {
        stats: {
          totalEmployees: employees.length,
          reviewsCompleted: completed,
          reviewsPending: pending,
          topPerformers,
          avgPerformance: avgScore,
          atRisk: pips.length,
          appraisalsPending: appraisals.filter((a: any) => String(a.status || '').toLowerCase().includes('pending')).length,
          activePips: pips.filter((p: any) => String(p.status || '').toLowerCase() === 'active').length,
        },
        reviews,
        appraisals,
        goals: goalRes.rows || [],
        pips,
        feedback: fbRes.rows || [],
        employees,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load performance overview' });
  }
});

router.post('/goals', async (req, res) => {
  try {
    await ensureSuperAdminPerfTables();
    const { employeeId, employeeName, department, goalTitle, targetValue, achievedValue, deadline } = req.body || {};
    if (!employeeId || !goalTitle) {
      return res.status(400).json({ success: false, message: 'employeeId and goalTitle are required' });
    }
    const r = await pool.query(
      `INSERT INTO performance_goals (employee_id, employee_name, department, goal_title, target_value, achieved_value, deadline)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [employeeId, employeeName || employeeId, department || 'General', goalTitle, Number(targetValue || 100), Number(achievedValue || 0), deadline || null]
    );
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create goal' });
  }
});

router.post('/pip', async (req, res) => {
  try {
    await ensureSuperAdminPerfTables();
    const { employeeId, employeeName, department, issue, improvementGoals, endDate } = req.body || {};
    if (!employeeId || !issue) {
      return res.status(400).json({ success: false, message: 'employeeId and issue are required' });
    }
    const code = `PIP-${Date.now().toString().slice(-5)}`;
    const r = await pool.query(
      `INSERT INTO performance_pip (pip_code, employee_id, employee_name, department, issue, improvement_goals, end_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [code, employeeId, employeeName || employeeId, department || 'General', issue, improvementGoals || '', endDate || null]
    );
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create PIP' });
  }
});

router.post('/feedback', async (req, res) => {
  try {
    await ensureSuperAdminPerfTables();
    const { employeeId, employeeName, feedbackType, category, description } = req.body || {};
    if (!employeeId || !description) {
      return res.status(400).json({ success: false, message: 'employeeId and description are required' });
    }
    const r = await pool.query(
      `INSERT INTO performance_feedback (employee_id, employee_name, feedback_type, category, description)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [employeeId, employeeName || employeeId, feedbackType || 'Positive Feedback', category || 'Recognition', description]
    );
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to save feedback' });
  }
});

export default router;
