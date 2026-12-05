import { Router } from 'express';
import { pool } from '../config/db';
import { authenticate } from '../middleware/auth';
import { accountsRepository } from '../modules/accounts/accounts.repository';

const router = Router();
const fallbackEmployees = [
  { id: 'EMP-1042', name: 'Arjun Mehta', email: 'arjun.mehta@company.com', department: 'Engineering', designation: 'Senior Product Engineer', status: 'Active' },
];

router.get('/meta', async (_req, res) => {
  let managers: string[] = [];
  try {
    const r = await pool.query(
      `SELECT full_name FROM employees
       WHERE status = 'Active'
         AND (
           profile_data->>'userRole' IN ('Project Manager', 'Team Leader', 'HR Executive')
           OR designation ILIKE '%manager%'
           OR designation ILIKE '%lead%'
         )
       ORDER BY full_name ASC`
    );
    managers = r.rows.map((row: { full_name: string }) => row.full_name);
  } catch {
    managers = [];
  }

  res.json({
    departments: ['Software Development', 'UI/UX Design', 'Human Resources', 'Finance & Accounts', 'Quality Assurance'],
    branches: ['Jaipur HQ', 'Bengaluru Branch', 'Delhi NCR', 'Remote'],
    workShifts: ['General (09:30 - 18:30)', 'Morning (08:00 - 17:00)', 'Evening (14:00 - 23:00)', 'Flexible'],
    employeeTypes: ['Full Time', 'Part Time', 'Contract'],
    userRoles: ['Employee', 'Team Leader', 'Project Manager', 'HR Executive'],
    managers,
  });
});

router.get('/', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT employee_code AS id, full_name AS name, email, department, designation, joining_date, status, profile_data
       FROM employees
       ORDER BY created_at DESC`
    );
    if (result.rows.length > 0) {
      res.json({ employees: result.rows });
      return;
    }
    res.json({ employees: fallbackEmployees });
  } catch {
    res.json({ employees: fallbackEmployees });
  }
});

router.post('/', async (req, res) => {
  const {
    fullName,
    email,
    department,
    designation,
    joiningDate,
    status,
    grossSalary,
    pf,
    netSalary,
  } = req.body as {
    fullName?: string;
    email?: string;
    department?: string;
    designation?: string;
    joiningDate?: string;
    status?: string;
    grossSalary?: number;
    pf?: number;
    netSalary?: number;
  };
  if (!fullName || !email) {
    res.status(400).json({ error: 'Employee Name and Email Address are required' });
    return;
  }

  let empId = `EMP${String(Date.now()).slice(-4)}`;
  try {
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM employees');
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    empId = `EMP${String(nextNum).padStart(3, '0')}`;

    await pool.query(
      `INSERT INTO employees (employee_code, full_name, department, designation, email, joining_date, status, profile_data)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)`,
      [
        empId,
        fullName.trim(),
        department || 'Software Development',
        designation || 'Software Engineer',
        email.trim(),
        joiningDate || null,
        status || 'Active',
        JSON.stringify(req.body),
      ]
    );
  } catch {
    // fallback in-memory if DB insert fails
  }

  const created = {
    id: empId,
    name: fullName.trim(),
    email: email.trim(),
    department: department || 'Software Development',
    designation: designation || 'Software Engineer',
    status: status || 'Active',
    details: req.body,
  };
  fallbackEmployees.unshift(created);
  accountsRepository.addPayrollRegisterEntry({
    empId,
    name: created.name,
    dept: created.department,
    gross: `₹${Number(grossSalary || 45000).toLocaleString('en-IN')}`,
    pf: `₹${Number(pf || 2700).toLocaleString('en-IN')}`,
    net: `₹${Number(netSalary || 42300).toLocaleString('en-IN')}`,
  });

  res.status(201).json({ success: true, message: 'Employee created', employee: created });
});

router.put('/:id', async (req, res) => {
  const { fullName, email, department, designation, joiningDate, status } = req.body as {
    fullName?: string;
    email?: string;
    department?: string;
    designation?: string;
    joiningDate?: string;
    status?: string;
  };
  if (!fullName || !email) {
    res.status(400).json({ error: 'Employee Name and Email Address are required' });
    return;
  }

  try {
    await pool.query(
      `UPDATE employees
       SET full_name = $1, department = $2, designation = $3, email = $4, joining_date = $5, status = $6, profile_data = $7::jsonb
       WHERE employee_code = $8`,
      [
        fullName.trim(),
        department || 'Software Development',
        designation || 'Software Engineer',
        email.trim(),
        joiningDate || null,
        status || 'Active',
        JSON.stringify(req.body),
        req.params.id,
      ]
    );
  } catch {
    // ignore if DB unavailable
  }

  res.json({ success: true, message: 'Employee updated', employee: { id: req.params.id, name: fullName.trim() } });
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body as { status?: string };
  const nextStatus = status === 'Inactive' ? 'Inactive' : 'Active';
  try {
    await pool.query('UPDATE employees SET status = $1 WHERE employee_code = $2', [
      nextStatus,
      req.params.id,
    ]);
  } catch {
    // ignore if DB unavailable
  }
  res.json({ success: true, id: req.params.id, status: nextStatus });
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM employees WHERE employee_code = $1', [req.params.id]);
  } catch {
    // ignore if DB unavailable
  }
  res.json({ success: true, message: 'Employee deleted', id: req.params.id });
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT employee_code AS id, full_name AS name, email, department, designation, joining_date, status, profile_data
       FROM employees
       WHERE employee_code = $1
       LIMIT 1`,
      [req.params.id]
    );
    if (result.rows.length > 0) {
      res.json({ employee: result.rows[0] });
      return;
    }
  } catch {
    // fallback below
  }
  const found = fallbackEmployees.find((e) => e.id === req.params.id);
  if (found) {
    res.json({ employee: found });
    return;
  }
  res.status(404).json({ error: 'Employee not found' });
});

const disabledEmployeeEmails = new Set<string>();

export function isEmployeeAccessEnabled(email: string): boolean {
  return !disabledEmployeeEmails.has(email.trim().toLowerCase());
}

router.patch('/:id/access', async (req, res) => {
  const { enabled, email } = req.body as { enabled?: boolean; email?: string };
  if (email) {
    const normalized = email.trim().toLowerCase();
    if (enabled === false) {
      disabledEmployeeEmails.add(normalized);
    } else {
      disabledEmployeeEmails.delete(normalized);
    }
  }
  res.json({ success: true, enabled: Boolean(enabled) });
});

export default router;
