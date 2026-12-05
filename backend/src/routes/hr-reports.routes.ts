import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

function mapReport(row: any) {
  return {
    id: row.id,
    reportCode: row.report_code,
    title: row.title,
    reportType: row.report_type,
    department: row.department || 'All Departments',
    period: row.period,
    format: row.format || 'PDF',
    generatedBy: row.generated_by || 'HR Admin',
    status: row.status,
    details: row.details || {},
    createdAt: row.created_at,
  };
}

// GET /api/v1/hr-reports
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM hr_reports ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows.map(mapReport) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load HR reports' });
  }
});

// GET /api/v1/hr-reports/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT * FROM hr_reports WHERE id::text = $1 OR report_code = $1 LIMIT 1`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, data: mapReport(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load report' });
  }
});

// POST /api/v1/hr-reports
router.post('/', async (req, res) => {
  try {
    const {
      reportCode,
      title,
      reportType,
      department,
      period,
      format,
      generatedBy,
      status,
      details,
    } = req.body;

    if (!title || !reportType || !period) {
      return res.status(400).json({
        success: false,
        message: 'Title, Report Type, and Period are required',
      });
    }

    const code = reportCode || `RPT-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO hr_reports (
        report_code, title, report_type, department, period,
        format, generated_by, status, details
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING *`,
      [
        code,
        title,
        reportType,
        department || 'All Departments',
        period,
        format || 'PDF',
        generatedBy || 'HR Admin',
        status || 'Ready',
        JSON.stringify(details || {}),
      ]
    );

    res.status(201).json({ success: true, data: mapReport(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to generate report' });
  }
});

// PUT /api/v1/hr-reports/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      reportType,
      department,
      period,
      format,
      generatedBy,
      status,
      details,
    } = req.body;

    const result = await pool.query(
      `UPDATE hr_reports SET
        title = COALESCE($2, title),
        report_type = COALESCE($3, report_type),
        department = COALESCE($4, department),
        period = COALESCE($5, period),
        format = COALESCE($6, format),
        generated_by = COALESCE($7, generated_by),
        status = COALESCE($8, status),
        details = COALESCE($9, details)
      WHERE id::text = $1 OR report_code = $1
      RETURNING *`,
      [
        id,
        title,
        reportType,
        department,
        period,
        format,
        generatedBy,
        status,
        details ? JSON.stringify(details) : null,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, data: mapReport(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update report' });
  }
});

// PATCH /api/v1/hr-reports/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await pool.query(
      `UPDATE hr_reports SET status = $2 WHERE id::text = $1 OR report_code = $1 RETURNING *`,
      [id, status]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, data: mapReport(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update status' });
  }
});

// DELETE /api/v1/hr-reports/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `DELETE FROM hr_reports WHERE id::text = $1 OR report_code = $1 RETURNING id`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Report not found' });
    }
    res.json({ success: true, message: 'Report deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete report' });
  }
});

export default router;
