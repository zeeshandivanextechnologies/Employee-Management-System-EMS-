import { Router } from 'express';
import { pool } from '../config/db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/check-in', authenticate, (req: AuthRequest, res) => {
  res.json({ status: 'checked_in', employeeId: req.user?.employeeId, timestamp: new Date().toISOString() });
});

router.post('/check-out', authenticate, (req: AuthRequest, res) => {
  res.json({ status: 'checked_out', employeeId: req.user?.employeeId, timestamp: new Date().toISOString() });
});

router.get('/history', authenticate, (_req, res) => {
  res.json({ records: [] });
});

router.get('/records', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT attendance_code AS id, employee_id, employee_name, department, designation, attendance_date, check_in, check_out, attendance_type, work_mode, total_hours, approval_status, details, created_at
       FROM manual_attendance
       ORDER BY attendance_date DESC, created_at DESC`
    );
    res.json({ records: result.rows });
  } catch {
    res.json({ records: [] });
  }
});

router.get('/records/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT attendance_code AS id, employee_id, employee_name, department, designation, attendance_date, check_in, check_out, attendance_type, work_mode, total_hours, approval_status, details
       FROM manual_attendance
       WHERE attendance_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ record: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Attendance record not found' });
});

router.post('/records', async (req, res) => {
  const {
    employeeId,
    employeeName,
    department,
    designation,
    attendanceDate,
    checkIn,
    checkOut,
    attendanceType,
    workMode,
    totalHours,
    approvalStatus,
  } = req.body as Record<string, string | undefined>;

  if (!employeeName || !attendanceDate) {
    res.status(400).json({ error: 'Employee Name and Attendance Date are required' });
    return;
  }

  let attCode = `ATT-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM manual_attendance');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    attCode = `ATT-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO manual_attendance (attendance_code, employee_id, employee_name, department, designation, attendance_date, check_in, check_out, attendance_type, work_mode, total_hours, approval_status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb)`,
      [
        attCode,
        employeeId || '',
        employeeName.trim(),
        department || '',
        designation || '',
        attendanceDate,
        checkIn || '',
        checkOut || '',
        attendanceType || 'Present',
        workMode || 'Office',
        totalHours || '0h 0m',
        approvalStatus || 'Pending',
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save attendance record' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Attendance marked',
    record: { id: attCode, employeeName },
  });
});

router.put('/records/:id', async (req, res) => {
  const {
    employeeId,
    employeeName,
    department,
    designation,
    attendanceDate,
    checkIn,
    checkOut,
    attendanceType,
    workMode,
    totalHours,
    approvalStatus,
  } = req.body as Record<string, string | undefined>;

  try {
    await pool.query(
      `UPDATE manual_attendance
       SET employee_id = $1, employee_name = $2, department = $3, designation = $4, attendance_date = $5, check_in = $6, check_out = $7, attendance_type = $8, work_mode = $9, total_hours = $10, approval_status = $11, details = $12::jsonb
       WHERE attendance_code = $13`,
      [
        employeeId || '',
        employeeName || '',
        department || '',
        designation || '',
        attendanceDate || null,
        checkIn || '',
        checkOut || '',
        attendanceType || 'Present',
        workMode || 'Office',
        totalHours || '0h 0m',
        approvalStatus || 'Pending',
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update attendance record' });
    return;
  }
  res.json({ success: true, message: 'Attendance updated', record: { id: req.params.id } });
});

router.patch('/records/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  try {
    await pool.query('UPDATE manual_attendance SET approval_status = $1 WHERE attendance_code = $2', [
      status || 'Approved',
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status });
});

router.delete('/records/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM manual_attendance WHERE attendance_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Attendance deleted', id: req.params.id });
});

router.get('/corrections', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT correction_code AS id, employee_id, employee_name, department, designation, attendance_date, original_check_in, corrected_check_in, original_check_out, corrected_check_out, correction_type, reason, approval_status, details, created_at
       FROM attendance_corrections
       ORDER BY created_at DESC`
    );
    res.json({ corrections: result.rows });
  } catch {
    res.json({ corrections: [] });
  }
});

router.get('/corrections/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT correction_code AS id, employee_id, employee_name, department, designation, attendance_date, original_check_in, corrected_check_in, original_check_out, corrected_check_out, correction_type, reason, approval_status, details
       FROM attendance_corrections
       WHERE correction_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ correction: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Correction request not found' });
});

router.post('/corrections', async (req, res) => {
  const {
    employeeId,
    employeeName,
    department,
    designation,
    attendanceDate,
    originalCheckIn,
    correctedCheckIn,
    originalCheckOut,
    correctedCheckOut,
    correctionType,
    reason,
    approvalStatus,
  } = req.body as Record<string, string | undefined>;

  if (!employeeName || !attendanceDate) {
    res.status(400).json({ error: 'Employee Name and Attendance Date are required' });
    return;
  }

  let corCode = `COR-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM attendance_corrections');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    corCode = `COR-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO attendance_corrections (correction_code, employee_id, employee_name, department, designation, attendance_date, original_check_in, corrected_check_in, original_check_out, corrected_check_out, correction_type, reason, approval_status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14::jsonb)`,
      [
        corCode,
        employeeId || '',
        employeeName.trim(),
        department || '',
        designation || '',
        attendanceDate,
        originalCheckIn || '',
        correctedCheckIn || '',
        originalCheckOut || '',
        correctedCheckOut || '',
        correctionType || 'Check-In',
        reason || '',
        approvalStatus || 'Pending',
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save correction request' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Correction request submitted',
    correction: { id: corCode, employeeName },
  });
});

router.put('/corrections/:id', async (req, res) => {
  const {
    employeeId,
    employeeName,
    department,
    designation,
    attendanceDate,
    originalCheckIn,
    correctedCheckIn,
    originalCheckOut,
    correctedCheckOut,
    correctionType,
    reason,
    approvalStatus,
  } = req.body as Record<string, string | undefined>;

  try {
    await pool.query(
      `UPDATE attendance_corrections
       SET employee_id = $1, employee_name = $2, department = $3, designation = $4, attendance_date = $5, original_check_in = $6, corrected_check_in = $7, original_check_out = $8, corrected_check_out = $9, correction_type = $10, reason = $11, approval_status = $12, details = $13::jsonb
       WHERE correction_code = $14`,
      [
        employeeId || '',
        employeeName || '',
        department || '',
        designation || '',
        attendanceDate || null,
        originalCheckIn || '',
        correctedCheckIn || '',
        originalCheckOut || '',
        correctedCheckOut || '',
        correctionType || 'Check-In',
        reason || '',
        approvalStatus || 'Pending',
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update correction request' });
    return;
  }
  res.json({ success: true, message: 'Correction updated', correction: { id: req.params.id } });
});

router.patch('/corrections/bulk-status', async (req, res) => {
  const { ids, status } = req.body as { ids?: string[]; status?: string };
  if (!Array.isArray(ids) || ids.length === 0) {
    res.status(400).json({ error: 'No correction requests selected' });
    return;
  }
  try {
    await pool.query(
      'UPDATE attendance_corrections SET approval_status = $1 WHERE correction_code = ANY($2::text[])',
      [status || 'Approved', ids]
    );
  } catch {
    // ignore
  }
  res.json({ success: true, ids, status });
});

router.patch('/corrections/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  try {
    await pool.query('UPDATE attendance_corrections SET approval_status = $1 WHERE correction_code = $2', [
      status || 'Approved',
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status });
});

router.delete('/corrections/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM attendance_corrections WHERE correction_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Correction deleted', id: req.params.id });
});

// Employee Self-Service: GET /api/v1/attendance/my-records
router.get('/my-records', async (req, res) => {
  try {
    const employeeId = String(req.query.employeeId || '').trim();
    const result = await pool.query(
      `SELECT attendance_code AS id, employee_id, employee_name, department, designation,
              TO_CHAR(attendance_date, 'YYYY-MM-DD') AS attendance_date,
              check_in, check_out, attendance_type, work_mode, total_hours, approval_status
       FROM manual_attendance
       WHERE ($1 = '' OR employee_id = $1)
       ORDER BY attendance_date DESC, created_at DESC`,
      [employeeId]
    );
    const records = result.rows;
    const presentDays = records.filter((r: any) => r.attendance_type === 'Present').length;
    const absentDays = records.filter((r: any) => r.attendance_type === 'Absent').length;
    const halfDays = records.filter((r: any) => r.attendance_type === 'Half Day').length;
    const leaveDays = records.filter((r: any) => r.attendance_type === 'Leave').length;
    const holidays = records.filter((r: any) => r.attendance_type === 'Holiday').length;
    const weeklyOffs = records.filter((r: any) => r.attendance_type === 'Weekly Off').length;

    res.json({
      success: true,
      records,
      summary: {
        totalWorkingDays: records.length,
        presentDays,
        absentDays,
        halfDays,
        leaveDays,
        holidays,
        weeklyOffs,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load attendance' });
  }
});

// Employee Self-Service: POST /api/v1/attendance/my-check-in
router.post('/my-check-in', async (req, res) => {
  try {
    const { employeeId, employeeName, department, designation, workMode } = req.body;
    if (!employeeId) {
      return res.status(400).json({ success: false, message: 'Employee ID is required' });
    }
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toTimeString().slice(0, 5);
    const code = `ATT-${Date.now().toString().slice(-6)}`;

    const existing = await pool.query(
      `SELECT attendance_code FROM manual_attendance WHERE employee_id = $1 AND attendance_date = $2 LIMIT 1`,
      [employeeId, today]
    );
    if (existing.rows.length) {
      await pool.query(
        `UPDATE manual_attendance SET check_in = COALESCE(check_in, $1), work_mode = $2 WHERE attendance_code = $3`,
        [nowTime, workMode || 'Office', existing.rows[0].attendance_code]
      );
      return res.json({ success: true, message: 'Checked in', checkIn: nowTime });
    }

    await pool.query(
      `INSERT INTO manual_attendance (
        attendance_code, employee_id, employee_name, department, designation,
        attendance_date, check_in, attendance_type, work_mode, total_hours, approval_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,'Present',$8,'Active','Approved')`,
      [code, employeeId, employeeName || employeeId, department || '', designation || '', today, nowTime, workMode || 'Office']
    );
    res.status(201).json({ success: true, message: 'Checked in', checkIn: nowTime });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Check-in failed' });
  }
});

// Employee Self-Service: POST /api/v1/attendance/my-check-out
router.post('/my-check-out', async (req, res) => {
  try {
    const { employeeId } = req.body;
    if (!employeeId) {
      return res.status(400).json({ success: false, message: 'Employee ID is required' });
    }
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toTimeString().slice(0, 5);
    const existing = await pool.query(
      `SELECT attendance_code, check_in FROM manual_attendance WHERE employee_id = $1 AND attendance_date = $2 LIMIT 1`,
      [employeeId, today]
    );
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'No check-in found for today' });
    }
    const checkIn = existing.rows[0].check_in || nowTime;
    const [ih, im] = checkIn.split(':').map(Number);
    const [oh, om] = nowTime.split(':').map(Number);
    const mins = Math.max(0, (oh * 60 + om) - (ih * 60 + im));
    const totalHours = `${Math.floor(mins / 60)}h ${mins % 60}m`;

    await pool.query(
      `UPDATE manual_attendance SET check_out = $1, total_hours = $2 WHERE attendance_code = $3`,
      [nowTime, totalHours, existing.rows[0].attendance_code]
    );
    res.json({ success: true, message: 'Checked out', checkOut: nowTime, totalHours });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Check-out failed' });
  }
});

// Employee Self-Service: GET /api/v1/attendance/my-corrections
router.get('/my-corrections', async (req, res) => {
  try {
    const employeeId = String(req.query.employeeId || '').trim();
    const result = await pool.query(
      `SELECT id, request_code AS "requestCode", employee_id AS "employeeId",
              employee_name AS "employeeName", department, designation,
              TO_CHAR(attendance_date, 'YYYY-MM-DD') AS "attendanceDate",
              attendance_status AS "attendanceStatus",
              current_check_in AS "currentCheckIn", correct_check_in AS "correctCheckIn",
              current_check_out AS "currentCheckOut", correct_check_out AS "correctCheckOut",
              correction_type AS "correctionType", reason, supporting_doc AS "supportingDoc",
              status, hr_remarks AS "hrRemarks", TO_CHAR(created_at, 'YYYY-MM-DD') AS "requestDate"
       FROM attendance_corrections
       WHERE ($1 = '' OR employee_id = $1)
       ORDER BY created_at DESC`,
      [employeeId]
    );
    res.json({ success: true, data: result.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load corrections' });
  }
});

// Employee Self-Service: POST /api/v1/attendance/my-corrections
router.post('/my-corrections', async (req, res) => {
  try {
    const {
      employeeId,
      employeeName,
      department,
      designation,
      attendanceDate,
      attendanceStatus,
      currentCheckIn,
      correctCheckIn,
      currentCheckOut,
      correctCheckOut,
      correctionType,
      reason,
      supportingDoc,
    } = req.body;
    if (!employeeId || !attendanceDate || !correctionType) {
      return res.status(400).json({ success: false, message: 'Employee, Date, and Correction Type are required' });
    }
    const code = `ACR-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO attendance_corrections (
        correction_code, request_code, employee_id, employee_name, department, designation,
        attendance_date, attendance_status, current_check_in, correct_check_in,
        current_check_out, correct_check_out, correction_type, reason, supporting_doc
      ) VALUES ($1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
      RETURNING id, request_code AS "requestCode", status`,
      [
        code,
        employeeId,
        employeeName || employeeId,
        department || '',
        designation || '',
        attendanceDate,
        attendanceStatus || 'Present',
        currentCheckIn || '',
        correctCheckIn || '',
        currentCheckOut || '',
        correctCheckOut || '',
        correctionType,
        reason || '',
        supportingDoc || '',
      ]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to submit correction' });
  }
});

// HR Panel: PATCH /api/v1/attendance/my-corrections/:id
router.patch('/my-corrections/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, hrRemarks } = req.body;
    const result = await pool.query(
      `UPDATE attendance_corrections
       SET status = COALESCE($2, status),
           hr_remarks = COALESCE($3, hr_remarks)
       WHERE id::text = $1 OR request_code = $1 OR correction_code = $1
       RETURNING id, request_code AS "requestCode", employee_id AS "employeeId",
                 TO_CHAR(attendance_date, 'YYYY-MM-DD') AS "attendanceDate",
                 correct_check_in AS "correctCheckIn", correct_check_out AS "correctCheckOut",
                 status, hr_remarks AS "hrRemarks"`,
      [id, status || null, hrRemarks !== undefined ? hrRemarks : null]
    );
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: 'Correction request not found' });
    }
    const row = result.rows[0];
    if (status === 'Approved' && row.employeeId && row.attendanceDate) {
      await pool.query(
        `UPDATE manual_attendance
         SET check_in = COALESCE(NULLIF($1, ''), check_in),
             check_out = COALESCE(NULLIF($2, ''), check_out)
         WHERE employee_id = $3 AND attendance_date = $4`,
        [row.correctCheckIn || '', row.correctCheckOut || '', row.employeeId, row.attendanceDate]
      );
    }
    res.json({ success: true, data: row });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update correction' });
  }
});

export default router;
