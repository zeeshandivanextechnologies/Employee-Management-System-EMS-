import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

function formatDate(d: any) {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 10);
  return new Date(d).toISOString().slice(0, 10);
}

function mapResignation(row: any) {
  return {
    id: row.id,
    resignationCode: row.resignation_code,
    employeeId: row.employee_id,
    employeeName: row.employee_name,
    department: row.department || '',
    designation: row.designation || '',
    resignationDate: formatDate(row.resignation_date),
    lastWorkingDay: formatDate(row.last_working_day),
    noticePeriodDays: Number(row.notice_period_days || 0),
    reason: row.reason,
    handoverTo: row.handover_to || '',
    status: row.status,
    details: row.details || {},
    createdAt: row.created_at,
  };
}

// GET /api/v1/resignations
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM resignations ORDER BY resignation_date DESC, created_at DESC`
    );
    res.json({ success: true, data: result.rows.map(mapResignation) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load resignations' });
  }
});

// GET /api/v1/resignations/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT * FROM resignations WHERE id::text = $1 OR resignation_code = $1 LIMIT 1`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Resignation request not found' });
    }
    res.json({ success: true, data: mapResignation(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load resignation' });
  }
});

// POST /api/v1/resignations
router.post('/', async (req, res) => {
  try {
    const {
      resignationCode,
      employeeId,
      employeeName,
      department,
      designation,
      resignationDate,
      lastWorkingDay,
      noticePeriodDays,
      reason,
      handoverTo,
      status,
      details,
    } = req.body;

    if (!employeeId || !employeeName || !lastWorkingDay || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Employee, Last Working Day, and Reason are required',
      });
    }

    const code = resignationCode || `RES-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO resignations (
        resignation_code, employee_id, employee_name, department, designation,
        resignation_date, last_working_day, notice_period_days, reason, handover_to,
        status, details
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
      RETURNING *`,
      [
        code,
        employeeId,
        employeeName,
        department || null,
        designation || null,
        resignationDate || new Date().toISOString().slice(0, 10),
        lastWorkingDay,
        Number(noticePeriodDays || 60),
        reason,
        handoverTo || null,
        status || 'Pending Approval',
        JSON.stringify(details || {}),
      ]
    );

    res.status(201).json({ success: true, data: mapResignation(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create resignation request' });
  }
});

// PUT /api/v1/resignations/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      employeeId,
      employeeName,
      department,
      designation,
      resignationDate,
      lastWorkingDay,
      noticePeriodDays,
      reason,
      handoverTo,
      status,
      details,
    } = req.body;

    const result = await pool.query(
      `UPDATE resignations SET
        employee_id = COALESCE($2, employee_id),
        employee_name = COALESCE($3, employee_name),
        department = $4,
        designation = $5,
        resignation_date = COALESCE($6, resignation_date),
        last_working_day = COALESCE($7, last_working_day),
        notice_period_days = COALESCE($8, notice_period_days),
        reason = COALESCE($9, reason),
        handover_to = $10,
        status = COALESCE($11, status),
        details = COALESCE($12, details)
      WHERE id::text = $1 OR resignation_code = $1
      RETURNING *`,
      [
        id,
        employeeId,
        employeeName,
        department || null,
        designation || null,
        resignationDate || null,
        lastWorkingDay || null,
        noticePeriodDays !== undefined ? Number(noticePeriodDays) : null,
        reason,
        handoverTo || null,
        status,
        details ? JSON.stringify(details) : null,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Resignation request not found' });
    }
    res.json({ success: true, data: mapResignation(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update resignation' });
  }
});

// PATCH /api/v1/resignations/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await pool.query(
      `UPDATE resignations SET status = $2 WHERE id::text = $1 OR resignation_code = $1 RETURNING *`,
      [id, status]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Resignation request not found' });
    }
    res.json({ success: true, data: mapResignation(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update status' });
  }
});

// DELETE /api/v1/resignations/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `DELETE FROM resignations WHERE id::text = $1 OR resignation_code = $1 RETURNING id`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Resignation request not found' });
    }
    res.json({ success: true, message: 'Resignation request deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete resignation' });
  }
});

export default router;
