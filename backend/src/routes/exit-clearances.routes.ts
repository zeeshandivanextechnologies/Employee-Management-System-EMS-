import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

function formatDate(d: any) {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 10);
  return new Date(d).toISOString().slice(0, 10);
}

function mapClearance(row: any) {
  return {
    id: row.id,
    clearanceCode: row.clearance_code,
    employeeId: row.employee_id,
    employeeName: row.employee_name,
    department: row.department || '',
    designation: row.designation || '',
    lastWorkingDay: formatDate(row.last_working_day),
    itClearance: row.it_clearance,
    assetClearance: row.asset_clearance,
    financeClearance: row.finance_clearance,
    hrClearance: row.hr_clearance,
    relievingLetterStatus: row.relieving_letter_status,
    status: row.status,
    details: row.details || {},
    createdAt: row.created_at,
  };
}

// GET /api/v1/exit-clearances
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM exit_clearances ORDER BY last_working_day DESC, created_at DESC`
    );
    res.json({ success: true, data: result.rows.map(mapClearance) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load exit clearances' });
  }
});

// GET /api/v1/exit-clearances/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT * FROM exit_clearances WHERE id::text = $1 OR clearance_code = $1 LIMIT 1`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Exit clearance not found' });
    }
    res.json({ success: true, data: mapClearance(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load exit clearance' });
  }
});

// POST /api/v1/exit-clearances
router.post('/', async (req, res) => {
  try {
    const {
      clearanceCode,
      employeeId,
      employeeName,
      department,
      designation,
      lastWorkingDay,
      itClearance,
      assetClearance,
      financeClearance,
      hrClearance,
      relievingLetterStatus,
      status,
      details,
    } = req.body;

    if (!employeeId || !employeeName || !lastWorkingDay) {
      return res.status(400).json({
        success: false,
        message: 'Employee and Last Working Day are required',
      });
    }

    const code = clearanceCode || `EXT-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO exit_clearances (
        clearance_code, employee_id, employee_name, department, designation,
        last_working_day, it_clearance, asset_clearance, finance_clearance,
        hr_clearance, relieving_letter_status, status, details
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      RETURNING *`,
      [
        code,
        employeeId,
        employeeName,
        department || null,
        designation || null,
        lastWorkingDay,
        itClearance || 'Pending',
        assetClearance || 'Pending',
        financeClearance || 'Pending',
        hrClearance || 'Pending',
        relievingLetterStatus || 'Not Issued',
        status || 'In Progress',
        JSON.stringify(details || {}),
      ]
    );

    res.status(201).json({ success: true, data: mapClearance(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to create exit clearance' });
  }
});

// PUT /api/v1/exit-clearances/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      employeeId,
      employeeName,
      department,
      designation,
      lastWorkingDay,
      itClearance,
      assetClearance,
      financeClearance,
      hrClearance,
      relievingLetterStatus,
      status,
      details,
    } = req.body;

    const result = await pool.query(
      `UPDATE exit_clearances SET
        employee_id = COALESCE($2, employee_id),
        employee_name = COALESCE($3, employee_name),
        department = $4,
        designation = $5,
        last_working_day = COALESCE($6, last_working_day),
        it_clearance = COALESCE($7, it_clearance),
        asset_clearance = COALESCE($8, asset_clearance),
        finance_clearance = COALESCE($9, finance_clearance),
        hr_clearance = COALESCE($10, hr_clearance),
        relieving_letter_status = COALESCE($11, relieving_letter_status),
        status = COALESCE($12, status),
        details = COALESCE($13, details)
      WHERE id::text = $1 OR clearance_code = $1
      RETURNING *`,
      [
        id,
        employeeId,
        employeeName,
        department || null,
        designation || null,
        lastWorkingDay || null,
        itClearance,
        assetClearance,
        financeClearance,
        hrClearance,
        relievingLetterStatus,
        status,
        details ? JSON.stringify(details) : null,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Exit clearance not found' });
    }
    res.json({ success: true, data: mapClearance(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update exit clearance' });
  }
});

// PATCH /api/v1/exit-clearances/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await pool.query(
      `UPDATE exit_clearances SET status = $2 WHERE id::text = $1 OR clearance_code = $1 RETURNING *`,
      [id, status]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Exit clearance not found' });
    }
    res.json({ success: true, data: mapClearance(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update status' });
  }
});

// DELETE /api/v1/exit-clearances/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `DELETE FROM exit_clearances WHERE id::text = $1 OR clearance_code = $1 RETURNING id`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Exit clearance not found' });
    }
    res.json({ success: true, message: 'Exit clearance deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete exit clearance' });
  }
});

export default router;
