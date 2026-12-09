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

const bonusRecords: any[] = [];
let accountsSettings: any = {
  financialYear: '2026-2027',
  payDay: '1st of every month',
  defaultBank: '',
  ifscCode: '',
  tdsEnabled: true,
  pfRate: 12,
  esiRate: 0.75,
  paymentMethods: ['Bank Transfer (NEFT/RTGS)', 'IMPS', 'UPI'],
  salaryComponents: ['Basic', 'HRA', 'Special Allowance', 'PF', 'Professional Tax'],
};

const payrollRuns: any[] = [];

router.get('/runs', async (_req, res) => {
  try {
    const empRes = await pool.query(`SELECT COUNT(*)::int AS cnt FROM employees`);
    const totalEmployees = empRes.rows[0]?.cnt || 0;
    const totalGross = payrollRuns.reduce((s, r) => s + Number(r.grossSalary || 0), 0);
    const totalNet = payrollRuns.reduce((s, r) => s + Number(r.netSalary || 0), 0);
    const totalDeductions = payrollRuns.reduce((s, r) => s + Number(r.totalDeductions || 0), 0);
    const salaryPaid = payrollRuns
      .filter((r) => r.status === 'Paid')
      .reduce((s, r) => s + Number(r.netSalary || 0), 0);
    const pendingPayroll = payrollRuns.filter((r) => r.status !== 'Paid' && r.status !== 'Cancelled').length;
    const failedPayments = payrollRuns.filter((r) => r.status === 'Failed').length;

    res.json({
      success: true,
      runs: payrollRuns,
      summary: {
        totalEmployees,
        payrollGenerated: payrollRuns.length,
        totalGross,
        totalNet,
        totalDeductions,
        pendingPayroll,
        salaryPaid,
        failedPayments,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load payroll runs' });
  }
});

router.post('/runs', async (req, res) => {
  try {
    const { month, financialYear, department, payDate } = req.body;
    const empRes = await pool.query(
      `SELECT employee_code, full_name, department, designation, profile_data FROM employees`
    );
    const emps = empRes.rows.filter(
      (e: any) => !department || department === 'All' || e.department === department
    );

    const items = emps.map((e: any) => {
      const ctc = Number(e.profile_data?.ctc || e.profile_data?.monthlySalary || 0);
      const gross = ctc > 100000 ? Math.round(ctc / 12) : ctc;
      const deductions = Math.round(gross * 0.12);
      const net = Math.max(0, gross - deductions);
      return {
        employeeCode: e.employee_code,
        fullName: e.full_name,
        department: e.department || 'General',
        bankAccount: e.profile_data?.accountNumber || '—',
        ifsc: e.profile_data?.ifscCode || '—',
        grossSalary: gross,
        deductions,
        netSalary: net,
        paymentStatus: 'Pending',
      };
    });

    const grossSalary = items.reduce((s, i) => s + i.grossSalary, 0);
    const totalDeductions = items.reduce((s, i) => s + i.deductions, 0);
    const netSalary = items.reduce((s, i) => s + i.netSalary, 0);

    const run = {
      id: `PAY-${Date.now()}`,
      month: month || 'December 2026',
      financialYear: financialYear || accountsSettings.financialYear,
      department: department || 'All',
      totalEmployees: items.length,
      grossSalary,
      totalDeductions,
      netSalary,
      payrollDate: payDate || new Date().toISOString().slice(0, 10),
      status: 'Draft',
      items,
      createdAt: new Date().toISOString(),
    };
    payrollRuns.unshift(run);
    res.status(201).json({ success: true, run });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to generate payroll' });
  }
});

router.patch('/runs/:id/status', (req, res) => {
  const run = payrollRuns.find((r) => r.id === req.params.id);
  if (!run) return res.status(404).json({ success: false, message: 'Payroll run not found' });
  run.status = req.body.status || run.status;
  if (req.body.remarks) run.remarks = req.body.remarks;
  if (run.status === 'Paid' && Array.isArray(run.items)) {
    run.items = run.items.map((i: any) => ({ ...i, paymentStatus: 'Paid' }));
  }
  res.json({ success: true, run });
});

async function ensureSalaryTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS salary_structures (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS salary_revisions (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS employee_advances (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS bonus_incentives (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

router.get('/advances', async (_req, res) => {
  try {
    await ensureSalaryTables();
    const result = await pool.query(`SELECT data FROM employee_advances ORDER BY created_at DESC`);
    const advances = result.rows.map((r: any) => r.data);
    res.json({ success: true, advances });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/advances', async (req, res) => {
  try {
    await ensureSalaryTables();
    const requestedAmount = Number(req.body.requestedAmount || 0);
    const installments = Math.max(1, Number(req.body.installments || 1));
    const monthlyRecovery = Math.round(requestedAmount / installments);
    const item = {
      id: `ADV-${Date.now()}`,
      status: 'Pending',
      requestedAmount,
      approvedAmount: requestedAmount,
      installments,
      monthlyRecovery,
      recoveredAmount: 0,
      outstandingBalance: requestedAmount,
      requestDate: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      ...req.body,
    };
    await pool.query(`INSERT INTO employee_advances (id, data) VALUES ($1, $2)`, [
      item.id,
      JSON.stringify(item),
    ]);
    res.status(201).json({ success: true, advance: item });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/advances/:id', async (req, res) => {
  try {
    await ensureSalaryTables();
    const existing = await pool.query(`SELECT data FROM employee_advances WHERE id = $1`, [req.params.id]);
    if (!existing.rows.length) return res.status(404).json({ success: false, message: 'Advance not found' });
    const curr = existing.rows[0].data;
    const updated = { ...curr, ...req.body };
    if (req.body.recordRecovery) {
      const rec = Number(curr.monthlyRecovery || 0);
      updated.recoveredAmount = Number(curr.recoveredAmount || 0) + rec;
      updated.outstandingBalance = Math.max(0, Number(curr.outstandingBalance || 0) - rec);
      if (updated.outstandingBalance === 0) updated.status = 'Closed';
    }
    await pool.query(`UPDATE employee_advances SET data = $1 WHERE id = $2`, [
      JSON.stringify(updated),
      req.params.id,
    ]);
    res.json({ success: true, advance: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/salary-structures', async (_req, res) => {
  try {
    await ensureSalaryTables();
    const result = await pool.query(`SELECT data FROM salary_structures ORDER BY created_at DESC`);
    res.json({ success: true, structures: result.rows.map((r: any) => r.data) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/salary-structures', async (req, res) => {
  try {
    await ensureSalaryTables();
    const item = {
      id: `STR-${Date.now()}`,
      status: 'Active',
      createdAt: new Date().toISOString(),
      ...req.body,
    };
    await pool.query(`INSERT INTO salary_structures (id, data) VALUES ($1, $2)`, [
      item.id,
      JSON.stringify(item),
    ]);
    res.status(201).json({ success: true, structure: item });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/salary-structures/:id', async (req, res) => {
  try {
    await ensureSalaryTables();
    const existing = await pool.query(`SELECT data FROM salary_structures WHERE id = $1`, [req.params.id]);
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'Structure not found' });
    }
    const updated = { ...existing.rows[0].data, ...req.body };
    await pool.query(`UPDATE salary_structures SET data = $1 WHERE id = $2`, [
      JSON.stringify(updated),
      req.params.id,
    ]);
    res.json({ success: true, structure: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/salary-structures/:id', async (req, res) => {
  try {
    await ensureSalaryTables();
    await pool.query(`DELETE FROM salary_structures WHERE id = $1`, [req.params.id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/salary-structures/assign', async (req, res) => {
  try {
    await ensureSalaryTables();
    const { employeeCode, employeeName, structureId, structureName, revisedCtc, reason, effectiveFrom } = req.body;
    const prevRes = await pool.query(`SELECT profile_data FROM employees WHERE employee_code = $1 LIMIT 1`, [employeeCode]);
    const prevCtc = Number(prevRes.rows[0]?.profile_data?.ctc || 0);
    const nextCtc = Number(revisedCtc || 0);
    const incrementAmount = nextCtc - prevCtc;
    const incrementPct = prevCtc > 0 ? Number(((incrementAmount / prevCtc) * 100).toFixed(2)) : 0;

    if (prevRes.rows.length) {
      const nextProfile = {
        ...(prevRes.rows[0].profile_data || {}),
        ctc: nextCtc,
        salaryStructureId: structureId,
        salaryStructureName: structureName,
      };
      await pool.query(`UPDATE employees SET profile_data = $1 WHERE employee_code = $2`, [
        JSON.stringify(nextProfile),
        employeeCode,
      ]);
    }

    const rev = {
      id: `REV-${Date.now()}`,
      employeeCode,
      employeeName,
      structureName,
      previousSalary: prevCtc,
      revisedSalary: nextCtc,
      incrementAmount,
      incrementPct,
      reason: reason || 'Structure Assignment',
      effectiveFrom: effectiveFrom || new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };
    await pool.query(`INSERT INTO salary_revisions (id, data) VALUES ($1, $2)`, [
      rev.id,
      JSON.stringify(rev),
    ]);
    res.json({ success: true, revision: rev });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Assignment failed' });
  }
});

router.get('/salary-revisions', async (_req, res) => {
  try {
    await ensureSalaryTables();
    const result = await pool.query(`SELECT data FROM salary_revisions ORDER BY created_at DESC`);
    res.json({ success: true, revisions: result.rows.map((r: any) => r.data) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/accounts-dashboard', async (_req, res) => {
  try {
    const empRes = await pool.query(
      `SELECT employee_code, full_name, department, profile_data FROM employees`
    );
    const emps = empRes.rows;
    const totalEmployees = emps.length;

    let monthlyPayroll = 0;
    let missingSalaryDetails = 0;
    let bankVerification = 0;
    const deptMap: Record<string, { employeeCount: number; totalExpense: number }> = {};

    emps.forEach((e: any) => {
      const ctc = Number(e.profile_data?.ctc || e.profile_data?.monthlySalary || 0);
      const monthly = ctc > 100000 ? Math.round(ctc / 12) : ctc;
      monthlyPayroll += monthly;
      if (!monthly) missingSalaryDetails += 1;
      if (!e.profile_data?.accountNumber) bankVerification += 1;

      const dept = e.department || 'General';
      if (!deptMap[dept]) deptMap[dept] = { employeeCount: 0, totalExpense: 0 };
      deptMap[dept].employeeCount += 1;
      deptMap[dept].totalExpense += monthly;
    });

    const totalBonuses = bonusRecords.reduce((s, b) => s + Number(b.amount || 0), 0);
    const totalDeductions = Math.round(monthlyPayroll * 0.12);
    const netSalary = Math.max(0, monthlyPayroll - totalDeductions + totalBonuses);

    const departmentPayroll = Object.entries(deptMap).map(([department, v]) => ({
      department,
      employeeCount: v.employeeCount,
      totalExpense: v.totalExpense,
    }));

    const recentTransactions = emps.slice(0, 6).map((e: any) => {
      const ctc = Number(e.profile_data?.ctc || e.profile_data?.monthlySalary || 0);
      const amt = ctc > 100000 ? Math.round(ctc / 12) : ctc;
      return {
        employee: e.full_name,
        type: 'Salary',
        amount: amt,
        status: amt > 0 ? 'Pending' : 'Missing',
      };
    });

    res.json({
      success: true,
      summary: {
        totalEmployees,
        monthlyPayroll,
        salaryPaid: 0,
        pendingSalary: netSalary,
        totalDeductions,
        reimbursements: 0,
      },
      payrollOverview: {
        grossSalary: monthlyPayroll,
        netSalary,
        allowances: Math.round(monthlyPayroll * 0.2),
        bonuses: totalBonuses,
        taxDeduction: Math.round(monthlyPayroll * 0.05),
        employerContributions: Math.round(monthlyPayroll * 0.12),
        status: totalEmployees > 0 ? 'Ready' : 'No Data',
      },
      payrollStatus: {
        draft: totalEmployees > 0 ? 1 : 0,
        processing: 0,
        pendingApproval: 0,
        approved: 0,
        paid: 0,
        failed: 0,
      },
      monthlyChart: [
        { month: 'Current', paid: 0, pending: netSalary },
      ],
      paymentOverview: {
        totalPayments: totalEmployees,
        successfulPayments: 0,
        pendingPayments: totalEmployees,
        failedTransactions: 0,
        upcomingSalaryDate: accountsSettings.payDay,
        lastPaymentDate: '—',
      },
      pendingActions: {
        awaitingApproval: 0,
        missingSalaryDetails,
        bankVerification,
        pendingReimbursements: 0,
        pendingPayments: totalEmployees,
        failedTransactions: 0,
        pendingExpenses: 0,
      },
      departmentPayroll,
      recentTransactions,
      upcomingActivities: {
        upcomingSalaryDate: accountsSettings.payDay,
        processingDate: '28th of every month',
        taxDueDate: '7th of next month',
        pfEsiDueDate: '15th of next month',
        loanEmiCount: 0,
        reimbursementSchedule: 'Weekly (Friday)',
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load dashboard' });
  }
});

router.get('/bonuses', async (_req, res) => {
  try {
    await ensureSalaryTables();
    const result = await pool.query(`SELECT data FROM bonus_incentives ORDER BY created_at DESC`);
    res.json({ success: true, bonuses: result.rows.map((r: any) => r.data) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/bonuses', async (req, res) => {
  try {
    await ensureSalaryTables();
    const amount = Number(req.body.amount || 0);
    const taxDeduction = Number(req.body.taxDeduction || 0);
    const netPayable = Math.max(0, amount - taxDeduction);
    const item = {
      id: `BON-${Date.now()}`,
      status: 'Pending',
      amount,
      taxDeduction,
      netPayable,
      createdAt: new Date().toISOString(),
      ...req.body,
    };
    await pool.query(`INSERT INTO bonus_incentives (id, data) VALUES ($1, $2)`, [
      item.id,
      JSON.stringify(item),
    ]);
    res.status(201).json({ success: true, bonus: item });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/bonuses/:id', async (req, res) => {
  try {
    await ensureSalaryTables();
    const existing = await pool.query(`SELECT data FROM bonus_incentives WHERE id = $1`, [req.params.id]);
    if (!existing.rows.length) return res.status(404).json({ success: false, message: 'Bonus not found' });
    const updated = {
      ...existing.rows[0].data,
      ...req.body,
      ...(req.body.status === 'Paid' ? { paymentDate: new Date().toISOString().slice(0, 10) } : {}),
    };
    await pool.query(`UPDATE bonus_incentives SET data = $1 WHERE id = $2`, [
      JSON.stringify(updated),
      req.params.id,
    ]);
    res.json({ success: true, bonus: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/financial-records', async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT employee_code, full_name, department, designation, profile_data
       FROM employees ORDER BY full_name ASC`
    );
    const records = result.rows.map((e: any) => ({
      employeeCode: e.employee_code,
      fullName: e.full_name,
      department: e.department || '',
      designation: e.designation || '',
      bankName: e.profile_data?.bankName || '—',
      accountNumber: e.profile_data?.accountNumber || '—',
      ifsc: e.profile_data?.ifscCode || '—',
      ctc: e.profile_data?.ctc || 0,
      lastIncrement: e.profile_data?.lastIncrement || '—',
    }));
    res.json({ success: true, records });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message || 'Failed to load financial records' });
  }
});

router.get('/accounts-settings', (_req, res) => {
  res.json({ success: true, settings: accountsSettings });
});

router.put('/accounts-settings', (req, res) => {
  accountsSettings = { ...accountsSettings, ...(req.body || {}) };
  res.json({ success: true, settings: accountsSettings });
});

export default router;
