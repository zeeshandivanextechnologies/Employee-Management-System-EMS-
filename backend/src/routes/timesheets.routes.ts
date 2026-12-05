import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

function formatDate(d: any) {
  if (!d) return '';
  if (typeof d === 'string') return d.slice(0, 10);
  return new Date(d).toISOString().slice(0, 10);
}

function mapTimesheet(row: any) {
  return {
    id: row.id,
    timesheetCode: row.timesheet_code,
    employeeId: row.employee_id,
    employeeName: row.employee_name,
    projectCode: row.project_code || '',
    projectName: row.project_name,
    taskTitle: row.task_title,
    workDate: formatDate(row.work_date),
    hoursWorked: Number(row.hours_worked || 0),
    workSummary: row.work_summary || '',
    status: row.status,
    createdAt: row.created_at,
  };
}

// GET /api/v1/timesheets
router.get('/', async (req, res) => {
  try {
    const employeeId = String(req.query.employeeId || '').trim();
    const result = await pool.query(
      `SELECT * FROM timesheets WHERE ($1 = '' OR employee_id = $1) ORDER BY work_date DESC, created_at DESC`,
      [employeeId]
    );
    res.json({ success: true, data: result.rows.map(mapTimesheet) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load timesheets' });
  }
});

// POST /api/v1/timesheets
router.post('/', async (req, res) => {
  try {
    const {
      employeeId,
      employeeName,
      projectCode,
      projectName,
      taskTitle,
      workDate,
      hoursWorked,
      workSummary,
    } = req.body;

    if (!employeeId || !projectName || !taskTitle || !hoursWorked) {
      return res.status(400).json({
        success: false,
        message: 'Employee, Project, Task, and Hours Worked are required',
      });
    }

    const code = `TS-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO timesheets (
        timesheet_code, employee_id, employee_name, project_code, project_name,
        task_title, work_date, hours_worked, work_summary
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [
        code,
        employeeId,
        employeeName || employeeId,
        projectCode || '',
        projectName,
        taskTitle,
        workDate || new Date().toISOString().slice(0, 10),
        Number(hoursWorked),
        workSummary || '',
      ]
    );
    res.status(201).json({ success: true, data: mapTimesheet(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to log timesheet' });
  }
});

// PATCH /api/v1/timesheets/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await pool.query(
      `UPDATE timesheets SET status = $2 WHERE id::text = $1 OR timesheet_code = $1 RETURNING *`,
      [id, status]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Timesheet not found' });
    }
    res.json({ success: true, data: mapTimesheet(result.rows[0]) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update status' });
  }
});

// DELETE /api/v1/timesheets/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`DELETE FROM timesheets WHERE id::text = $1 OR timesheet_code = $1 RETURNING id`, [id]);
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Timesheet not found' });
    }
    res.json({ success: true, message: 'Timesheet deleted' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to delete timesheet' });
  }
});

export default router;
