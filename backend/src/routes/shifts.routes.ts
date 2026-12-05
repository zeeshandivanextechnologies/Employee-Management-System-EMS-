import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

router.get('/assignments/all', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT assignment_code AS id, employee_id, employee_name, department, designation, shift_name, start_date, end_date, effective_from, reporting_manager, status
       FROM shift_assignments
       ORDER BY created_at DESC`
    );
    res.json({ assignments: result.rows });
  } catch {
    res.json({ assignments: [] });
  }
});

router.post('/assignments', async (req, res) => {
  const {
    employeeId,
    employeeName,
    department,
    designation,
    shiftName,
    startDate,
    endDate,
    effectiveFrom,
    reportingManager,
    status,
  } = req.body as Record<string, string | undefined>;

  if (!employeeName || !shiftName) {
    res.status(400).json({ error: 'Employee Name and Shift Name are required' });
    return;
  }

  let assignCode = `ASN-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM shift_assignments');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    assignCode = `ASN-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO shift_assignments (assignment_code, employee_id, employee_name, department, designation, shift_name, start_date, end_date, effective_from, reporting_manager, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        assignCode,
        employeeId || '',
        employeeName.trim(),
        department || '',
        designation || '',
        shiftName,
        startDate || null,
        endDate || null,
        effectiveFrom || null,
        reportingManager || '',
        status || 'Active',
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to assign shift' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Shift assigned',
    assignment: { id: assignCode, employeeName, shiftName },
  });
});

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT shift_code AS id, shift_name, shift_type, department, start_time, end_time, break_start, break_end, total_hours, grace_minutes, weekly_off, status, details, created_at
       FROM shifts
       ORDER BY created_at DESC`
    );
    res.json({ shifts: result.rows });
  } catch {
    res.json({ shifts: [] });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT shift_code AS id, shift_name, shift_type, department, start_time, end_time, break_start, break_end, total_hours, grace_minutes, weekly_off, status, details
       FROM shifts
       WHERE shift_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ shift: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Shift not found' });
});

router.post('/', async (req, res) => {
  const {
    shiftName,
    shiftType,
    department,
    startTime,
    endTime,
    breakStart,
    breakEnd,
    totalHours,
    graceMinutes,
    weeklyOff,
    status,
  } = req.body as Record<string, string | number | undefined>;

  if (!shiftName || !startTime || !endTime) {
    res.status(400).json({ error: 'Shift Name, Start Time, and End Time are required' });
    return;
  }

  let shfCode = `SHF-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM shifts');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    shfCode = `SHF-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO shifts (shift_code, shift_name, shift_type, department, start_time, end_time, break_start, break_end, total_hours, grace_minutes, weekly_off, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb)`,
      [
        shfCode,
        String(shiftName).trim(),
        String(shiftType || 'General'),
        String(department || 'All Departments'),
        String(startTime),
        String(endTime),
        String(breakStart || ''),
        String(breakEnd || ''),
        String(totalHours || '8h 0m'),
        Number(graceMinutes ?? 15),
        String(weeklyOff || 'Sunday'),
        String(status || 'Active'),
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save shift' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Shift created',
    shift: { id: shfCode, shiftName },
  });
});

router.put('/:id', async (req, res) => {
  const {
    shiftName,
    shiftType,
    department,
    startTime,
    endTime,
    breakStart,
    breakEnd,
    totalHours,
    graceMinutes,
    weeklyOff,
    status,
  } = req.body as Record<string, string | number | undefined>;

  try {
    await pool.query(
      `UPDATE shifts
       SET shift_name = $1, shift_type = $2, department = $3, start_time = $4, end_time = $5, break_start = $6, break_end = $7, total_hours = $8, grace_minutes = $9, weekly_off = $10, status = $11, details = $12::jsonb
       WHERE shift_code = $13`,
      [
        String(shiftName || ''),
        String(shiftType || 'General'),
        String(department || 'All Departments'),
        String(startTime || ''),
        String(endTime || ''),
        String(breakStart || ''),
        String(breakEnd || ''),
        String(totalHours || '8h 0m'),
        Number(graceMinutes ?? 15),
        String(weeklyOff || 'Sunday'),
        String(status || 'Active'),
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update shift' });
    return;
  }
  res.json({ success: true, message: 'Shift updated', shift: { id: req.params.id } });
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  const nextStatus = status === 'Inactive' ? 'Inactive' : 'Active';
  try {
    await pool.query('UPDATE shifts SET status = $1 WHERE shift_code = $2', [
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
    await pool.query('DELETE FROM shifts WHERE shift_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Shift deleted', id: req.params.id });
});

export default router;
