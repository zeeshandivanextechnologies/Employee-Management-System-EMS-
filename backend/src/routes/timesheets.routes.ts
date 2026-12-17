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

// Super Admin Timesheet Overview, Settings & Audit Logs
async function ensureSuperAdminTimesheetTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS timesheet_settings (
      id INTEGER PRIMARY KEY DEFAULT 1,
      daily_hours NUMERIC(4,1) DEFAULT 8,
      weekly_hours NUMERIC(5,1) DEFAULT 40,
      submission_frequency VARCHAR(32) DEFAULT 'Weekly',
      submission_deadline VARCHAR(64) DEFAULT 'Friday 6:00 PM',
      overtime_rule VARCHAR(120) DEFAULT 'Hours > 8h/day require manager approval',
      lock_days INTEGER DEFAULT 7,
      weekend_rule VARCHAR(64) DEFAULT 'Saturday & Sunday Off',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS timesheet_audit_logs (
      id SERIAL PRIMARY KEY,
      timesheet_id VARCHAR(64),
      user_name VARCHAR(120) DEFAULT 'Super Admin',
      user_role VARCHAR(64) DEFAULT 'Super Admin',
      activity VARCHAR(120) NOT NULL,
      old_value TEXT,
      new_value TEXT,
      remarks TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

router.get('/super-admin/overview', async (_req, res) => {
  try {
    await ensureSuperAdminTimesheetTables();
    const [tsRes, empRes, setRes, logRes] = await Promise.all([
      pool.query(`
        SELECT t.*, COALESCE(e.department, 'General') AS department,
               COALESCE(e.designation, '') AS designation
        FROM timesheets t
        LEFT JOIN employees e ON e.employee_code = t.employee_id OR CAST(e.id AS TEXT) = t.employee_id
        ORDER BY t.created_at DESC
        LIMIT 200
      `),
      pool.query(`SELECT COUNT(*)::int AS total FROM employees`),
      pool.query(`SELECT * FROM timesheet_settings WHERE id = 1`),
      pool.query(`SELECT * FROM timesheet_audit_logs ORDER BY created_at DESC LIMIT 50`),
    ]);

    const rows = tsRes.rows || [];
    const totalEmployees = empRes.rows[0]?.total || 0;
    const pending = rows.filter((r: any) => String(r.status || '').toLowerCase() === 'pending').length;
    const approved = rows.filter((r: any) => String(r.status || '').toLowerCase() === 'approved').length;
    const rejected = rows.filter((r: any) => String(r.status || '').toLowerCase() === 'rejected').length;
    const totalHours = rows.reduce((s: number, r: any) => s + Number(r.total_hours || 0), 0);
    const overtimeHours = rows.reduce((s: number, r: any) => s + Math.max(0, Number(r.total_hours || 0) - 8), 0);

    res.json({
      success: true,
      data: {
        stats: {
          totalEmployees,
          submitted: rows.length,
          pending,
          approved,
          rejected,
          missing: Math.max(0, totalEmployees - rows.length),
          totalHours: Number(totalHours.toFixed(1)),
          overtimeHours: Number(overtimeHours.toFixed(1)),
        },
        timesheets: rows,
        settings: setRes.rows[0] || {
          daily_hours: 8,
          weekly_hours: 40,
          submission_frequency: 'Weekly',
          submission_deadline: 'Friday 6:00 PM',
          overtime_rule: 'Hours > 8h/day require manager approval',
          lock_days: 7,
          weekend_rule: 'Saturday & Sunday Off',
        },
        auditLogs: logRes.rows || [],
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load timesheet overview' });
  }
});

router.put('/super-admin/settings', async (req, res) => {
  try {
    await ensureSuperAdminTimesheetTables();
    const { daily_hours, weekly_hours, submission_frequency, submission_deadline, overtime_rule, lock_days, weekend_rule } = req.body || {};
    await pool.query(
      `INSERT INTO timesheet_settings (id, daily_hours, weekly_hours, submission_frequency, submission_deadline, overtime_rule, lock_days, weekend_rule)
       VALUES (1, $1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         daily_hours = EXCLUDED.daily_hours,
         weekly_hours = EXCLUDED.weekly_hours,
         submission_frequency = EXCLUDED.submission_frequency,
         submission_deadline = EXCLUDED.submission_deadline,
         overtime_rule = EXCLUDED.overtime_rule,
         lock_days = EXCLUDED.lock_days,
         weekend_rule = EXCLUDED.weekend_rule,
         updated_at = CURRENT_TIMESTAMP`,
      [Number(daily_hours || 8), Number(weekly_hours || 40), submission_frequency || 'Weekly', submission_deadline || 'Friday 6:00 PM', overtime_rule || '', Number(lock_days || 7), weekend_rule || 'Saturday & Sunday Off']
    );
    await pool.query(
      `INSERT INTO timesheet_audit_logs (user_name, user_role, activity, new_value) VALUES ('Super Admin', 'Super Admin', 'Timesheet Settings Updated', $1)`,
      [`Daily: ${daily_hours}h, Weekly: ${weekly_hours}h`]
    );
    res.json({ success: true, message: 'Settings saved' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to save settings' });
  }
});

router.post('/super-admin/reminder', async (req, res) => {
  try {
    await ensureSuperAdminTimesheetTables();
    const { timesheetId, employeeName } = req.body || {};
    await pool.query(
      `INSERT INTO timesheet_audit_logs (timesheet_id, user_name, user_role, activity, remarks) VALUES ($1, 'Super Admin', 'Super Admin', 'Reminder Sent', $2)`,
      [String(timesheetId || ''), `Reminder sent for ${employeeName || 'Employee'}`]
    );
    res.json({ success: true, message: 'Reminder logged' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to send reminder' });
  }
});

export default router;
