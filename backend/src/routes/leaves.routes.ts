import { Router } from 'express';
import { pool } from '../config/db';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/balance', authenticate, (_req, res) => {
  res.json({ casual: 5, sick: 4, earned: 3, totalAvailable: 12 });
});

router.post('/apply', authenticate, (req, res) => {
  res.status(201).json({ message: 'Leave request submitted', request: req.body });
});

router.get('/policies', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT policy_code AS id, policy_name, leave_type, department, employment_type, days_per_year, carry_forward, status, details, rules, created_at
       FROM leave_policies
       ORDER BY created_at DESC`
    );
    res.json({ policies: result.rows });
  } catch {
    res.json({ policies: [] });
  }
});

router.get('/policies/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT policy_code AS id, policy_name, leave_type, department, employment_type, days_per_year, carry_forward, status, details, rules
       FROM leave_policies
       WHERE policy_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ policy: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Leave policy not found' });
});

router.post('/policies', async (req, res) => {
  const {
    policyName,
    leaveType,
    department,
    employmentType,
    daysPerYear,
    carryForward,
    status,
    rules,
  } = req.body as Record<string, unknown>;

  if (!policyName || !leaveType) {
    res.status(400).json({ error: 'Policy Name and Leave Type are required' });
    return;
  }

  let polCode = `POL-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM leave_policies');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    polCode = `POL-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO leave_policies (policy_code, policy_name, leave_type, department, employment_type, days_per_year, carry_forward, status, details, rules)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb)`,
      [
        polCode,
        String(policyName).trim(),
        String(leaveType),
        String(department || 'All Departments'),
        String(employmentType || 'Full-Time'),
        Number(daysPerYear || 12),
        String(carryForward || 'No'),
        String(status || 'Active'),
        JSON.stringify(req.body),
        JSON.stringify(rules || {}),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save leave policy' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Leave policy created',
    policy: { id: polCode, policyName },
  });
});

router.put('/policies/:id', async (req, res) => {
  const {
    policyName,
    leaveType,
    department,
    employmentType,
    daysPerYear,
    carryForward,
    status,
    rules,
  } = req.body as Record<string, unknown>;

  try {
    await pool.query(
      `UPDATE leave_policies
       SET policy_name = $1, leave_type = $2, department = $3, employment_type = $4, days_per_year = $5, carry_forward = $6, status = $7, details = $8::jsonb, rules = $9::jsonb
       WHERE policy_code = $10`,
      [
        String(policyName || ''),
        String(leaveType || 'Casual Leave'),
        String(department || 'All Departments'),
        String(employmentType || 'Full-Time'),
        Number(daysPerYear || 12),
        String(carryForward || 'No'),
        String(status || 'Active'),
        JSON.stringify(req.body),
        JSON.stringify(rules || {}),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update leave policy' });
    return;
  }
  res.json({ success: true, message: 'Leave policy updated', policy: { id: req.params.id } });
});

router.patch('/policies/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  const nextStatus = status === 'Inactive' ? 'Inactive' : 'Active';
  try {
    await pool.query('UPDATE leave_policies SET status = $1 WHERE policy_code = $2', [
      nextStatus,
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status: nextStatus });
});

router.delete('/policies/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM leave_policies WHERE policy_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Leave policy deleted', id: req.params.id });
});

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT leave_code AS id, employee_code, employee_name, department, designation, leave_type, from_date, to_date, total_days, reason, status, details, created_at
       FROM leave_requests
       ORDER BY created_at DESC`
    );
    res.json({ leaves: result.rows });
  } catch {
    res.json({ leaves: [] });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT leave_code AS id, employee_code, employee_name, department, designation, leave_type, from_date, to_date, total_days, reason, status, details
       FROM leave_requests
       WHERE leave_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ leave: result.rows[0] });
      return;
    }
  } catch {
    // ignore
  }
  res.status(404).json({ error: 'Leave request not found' });
});

router.post('/', async (req, res) => {
  const {
    employeeId,
    employeeName,
    department,
    designation,
    leaveType,
    fromDate,
    toDate,
    totalDays,
    reason,
    approvalStatus,
  } = req.body as Record<string, string | number | undefined>;

  if (!employeeName || !fromDate || !toDate) {
    res.status(400).json({ error: 'Employee Name, From Date, and To Date are required' });
    return;
  }

  let leaveCode = `LV-${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM leave_requests');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    leaveCode = `LV-${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO leave_requests (leave_code, employee_code, employee_name, department, designation, leave_type, from_date, to_date, total_days, reason, status, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb)`,
      [
        leaveCode,
        String(employeeId || ''),
        String(employeeName).trim(),
        String(department || ''),
        String(designation || ''),
        String(leaveType || 'Casual Leave'),
        String(fromDate),
        String(toDate),
        Number(totalDays || 1),
        String(reason || ''),
        String(approvalStatus || 'Pending'),
        JSON.stringify(req.body),
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to save leave request' });
    return;
  }

  res.status(201).json({
    success: true,
    message: 'Leave request saved',
    leave: { id: leaveCode, employeeName },
  });
});

router.put('/:id', async (req, res) => {
  const {
    employeeId,
    employeeName,
    department,
    designation,
    leaveType,
    fromDate,
    toDate,
    totalDays,
    reason,
    approvalStatus,
  } = req.body as Record<string, string | number | undefined>;

  try {
    await pool.query(
      `UPDATE leave_requests
       SET employee_code = $1, employee_name = $2, department = $3, designation = $4, leave_type = $5, from_date = $6, to_date = $7, total_days = $8, reason = $9, status = $10, details = $11::jsonb
       WHERE leave_code = $12`,
      [
        String(employeeId || ''),
        String(employeeName || ''),
        String(department || ''),
        String(designation || ''),
        String(leaveType || 'Casual Leave'),
        String(fromDate),
        String(toDate),
        Number(totalDays || 1),
        String(reason || ''),
        String(approvalStatus || 'Pending'),
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    res.status(500).json({ error: 'Failed to update leave request' });
    return;
  }
  res.json({ success: true, message: 'Leave updated', leave: { id: req.params.id } });
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  try {
    await pool.query('UPDATE leave_requests SET status = $1 WHERE leave_code = $2', [
      status || 'Approved',
      req.params.id,
    ]);
  } catch {
    // ignore
  }
  res.json({ success: true, id: req.params.id, status });
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM leave_requests WHERE leave_code = $1', [req.params.id]);
  } catch {
    // ignore
  }
  res.json({ success: true, message: 'Leave request deleted', id: req.params.id });
});

export default router;
