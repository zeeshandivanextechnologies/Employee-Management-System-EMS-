import { Router } from 'express';
import { pool } from '../config/db';
import { authenticate } from '../middleware/auth';

const router = Router();

interface PrepRow {
  empId: string;
  name: string;
  department: string;
  workingDays: number;
  presentDays: number;
  paidLeaveDays: number;
  lopDays: number;
  payableDays: number;
  status: string;
}

let cachedPrep: PrepRow[] = [];

async function buildPayrollPrepFromDb(): Promise<PrepRow[]> {
  const empRes = await pool.query(
    `SELECT employee_code AS id, full_name AS name, department, status
     FROM employees
     WHERE status = 'Active'
     ORDER BY employee_code ASC`
  );

  const attRes = await pool.query(
    `SELECT employee_id, attendance_type, approval_status
     FROM manual_attendance`
  );

  const lvRes = await pool.query(
    `SELECT employee_code, total_days, status
     FROM leave_requests
     WHERE status = 'Approved'`
  );

  const workingDays = 26;
  return empRes.rows.map((e: { id: string; name: string; department: string }) => {
    const empAtt = attRes.rows.filter((a: { employee_id: string }) => a.employee_id === e.id);
    const presentDays = empAtt.filter((a: { attendance_type: string }) =>
      ['Present', 'Work From Home', 'On Duty'].includes(a.attendance_type)
    ).length || workingDays;
    const paidLeaveDays = lvRes.rows
      .filter((l: { employee_code: string }) => l.employee_code === e.id)
      .reduce((acc: number, l: { total_days: number }) => acc + Number(l.total_days || 0), 0);
    const payableDays = Math.min(workingDays, presentDays + paidLeaveDays);
    const lopDays = Math.max(0, workingDays - payableDays);

    return {
      empId: e.id,
      name: e.name,
      department: e.department || 'Software Development',
      workingDays,
      presentDays,
      paidLeaveDays,
      lopDays,
      payableDays,
      status: lopDays === 0 ? 'Ready' : 'Pending Review',
    };
  });
}

router.get('/preparation', async (_req, res) => {
  try {
    if (cachedPrep.length === 0) {
      cachedPrep = await buildPayrollPrepFromDb();
    }
    res.json({ records: cachedPrep });
  } catch {
    res.json({ records: cachedPrep });
  }
});

router.post('/preparation/sync', async (_req, res) => {
  try {
    cachedPrep = await buildPayrollPrepFromDb();
    res.json({ success: true, message: 'Attendance & leaves synced', records: cachedPrep });
  } catch {
    res.status(500).json({ error: 'Failed to sync attendance' });
  }
});

router.patch('/preparation/:empId/status', (req, res) => {
  const { status } = req.body as { status?: string };
  cachedPrep = cachedPrep.map((r) =>
    r.empId === req.params.empId ? { ...r, status: status || 'Sent to Accounts' } : r
  );
  res.json({ success: true, empId: req.params.empId, status });
});

router.use(authenticate);

router.get('/salary', (_req, res) => {
  res.json({ gross: 125000, deductions: 12550, netTakeHome: 112450, currency: 'INR' });
});

router.get('/payslips', (_req, res) => {
  res.json({ payslips: [] });
});

router.post('/expenses', (req, res) => {
  res.status(201).json({ message: 'Expense claim submitted', claim: req.body });
});

export default router;
