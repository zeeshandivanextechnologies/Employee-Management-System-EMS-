import { Router } from 'express';
import { pool } from '../config/db';

const router = Router();

let initialized = false;
async function ensureTables() {
  if (initialized) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS employee_assets (
      id SERIAL PRIMARY KEY,
      asset_code VARCHAR(50) UNIQUE NOT NULL,
      employee_code VARCHAR(50) NOT NULL,
      employee_name VARCHAR(150) DEFAULT '',
      asset_name VARCHAR(200) NOT NULL,
      category VARCHAR(80) DEFAULT 'Laptop',
      serial_number VARCHAR(120) DEFAULT '',
      assigned_date VARCHAR(30) DEFAULT '',
      status VARCHAR(40) DEFAULT 'Assigned',
      notes TEXT DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS employee_expenses (
      id SERIAL PRIMARY KEY,
      claim_code VARCHAR(50) UNIQUE NOT NULL,
      employee_code VARCHAR(50) NOT NULL,
      employee_name VARCHAR(150) DEFAULT '',
      title VARCHAR(200) NOT NULL,
      category VARCHAR(80) DEFAULT 'Travel',
      amount NUMERIC(12,2) DEFAULT 0,
      expense_date VARCHAR(30) DEFAULT '',
      description TEXT DEFAULT '',
      status VARCHAR(40) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    ALTER TABLE employee_expenses ADD COLUMN IF NOT EXISTS receipt_url TEXT DEFAULT '';
    ALTER TABLE employee_expenses ADD COLUMN IF NOT EXISTS approved_amount NUMERIC(12,2) DEFAULT NULL;
    ALTER TABLE employee_expenses ADD COLUMN IF NOT EXISTS accounts_remark TEXT DEFAULT '';
    ALTER TABLE employee_expenses ADD COLUMN IF NOT EXISTS verified_by VARCHAR(150) DEFAULT '';
    ALTER TABLE employee_expenses ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP DEFAULT NULL;
    CREATE TABLE IF NOT EXISTS fnf_settlements (
      id SERIAL PRIMARY KEY,
      settlement_code VARCHAR(50) UNIQUE NOT NULL,
      resignation_code VARCHAR(50) UNIQUE NOT NULL,
      employee_code VARCHAR(50) NOT NULL,
      employee_name VARCHAR(150) DEFAULT '',
      department VARCHAR(120) DEFAULT '',
      designation VARCHAR(120) DEFAULT '',
      last_working_day VARCHAR(30) DEFAULT '',
      pending_salary NUMERIC(12,2) DEFAULT 0,
      leave_encashment NUMERIC(12,2) DEFAULT 0,
      bonus_incentives NUMERIC(12,2) DEFAULT 0,
      reimbursements NUMERIC(12,2) DEFAULT 0,
      gratuity NUMERIC(12,2) DEFAULT 0,
      notice_recovery NUMERIC(12,2) DEFAULT 0,
      loan_advance_recovery NUMERIC(12,2) DEFAULT 0,
      asset_recovery NUMERIC(12,2) DEFAULT 0,
      tax_deductions NUMERIC(12,2) DEFAULT 0,
      net_payable NUMERIC(12,2) DEFAULT 0,
      clearance_status VARCHAR(40) DEFAULT 'Pending',
      status VARCHAR(40) DEFAULT 'Pending',
      payment_mode VARCHAR(60) DEFAULT '',
      payment_date VARCHAR(30) DEFAULT '',
      utr_number VARCHAR(120) DEFAULT '',
      remarks TEXT DEFAULT '',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS employee_travel_requests (
      id SERIAL PRIMARY KEY,
      request_code VARCHAR(50) UNIQUE NOT NULL,
      employee_code VARCHAR(50) NOT NULL,
      employee_name VARCHAR(150) DEFAULT '',
      destination VARCHAR(200) NOT NULL,
      purpose TEXT DEFAULT '',
      from_date VARCHAR(30) NOT NULL,
      to_date VARCHAR(30) NOT NULL,
      estimated_cost NUMERIC(12,2) DEFAULT 0,
      status VARCHAR(40) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS helpdesk_tickets (
      id SERIAL PRIMARY KEY,
      ticket_code VARCHAR(50) UNIQUE NOT NULL,
      employee_code VARCHAR(50) NOT NULL,
      employee_name VARCHAR(150) DEFAULT '',
      employee_email VARCHAR(200) DEFAULT '',
      employee_department VARCHAR(120) DEFAULT '',
      employee_designation VARCHAR(120) DEFAULT '',
      subject VARCHAR(200) NOT NULL,
      category VARCHAR(80) DEFAULT 'IT Support',
      subcategory VARCHAR(100) DEFAULT '',
      priority VARCHAR(40) DEFAULT 'Medium',
      description TEXT DEFAULT '',
      attachment TEXT DEFAULT '',
      assigned_dept VARCHAR(100) DEFAULT '',
      assigned_to VARCHAR(150) DEFAULT '',
      due_date VARCHAR(30) DEFAULT '',
      sla_hours INTEGER DEFAULT 0,
      internal_notes TEXT DEFAULT '',
      resolution_notes TEXT DEFAULT '',
      comments JSONB DEFAULT '[]'::jsonb,
      rating INTEGER DEFAULT 0,
      feedback TEXT DEFAULT '',
      satisfaction VARCHAR(40) DEFAULT '',
      feedback_date TIMESTAMP NULL,
      status VARCHAR(40) DEFAULT 'New',
      escalated_to VARCHAR(150) DEFAULT '',
      escalation_level INTEGER DEFAULT 0,
      escalation_reason TEXT DEFAULT '',
      escalated_at TIMESTAMP NULL,
      resolved_at TIMESTAMP NULL,
      closed_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS employee_email VARCHAR(200) DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS employee_department VARCHAR(120) DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS employee_designation VARCHAR(120) DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS due_date VARCHAR(30) DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS sla_hours INTEGER DEFAULT 0;
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS satisfaction VARCHAR(40) DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS feedback_date TIMESTAMP NULL;
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS escalated_to VARCHAR(150) DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS escalation_level INTEGER DEFAULT 0;
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS escalation_reason TEXT DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS escalated_at TIMESTAMP NULL;
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS resolved_at TIMESTAMP NULL;
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS closed_at TIMESTAMP NULL;
    CREATE TABLE IF NOT EXISTS employee_loans (
      id SERIAL PRIMARY KEY,
      loan_code VARCHAR(50) UNIQUE NOT NULL,
      employee_code VARCHAR(50) NOT NULL,
      employee_name VARCHAR(150) DEFAULT '',
      loan_type VARCHAR(80) DEFAULT 'Salary Advance',
      amount NUMERIC(12,2) DEFAULT 0,
      installments INTEGER DEFAULT 1,
      status VARCHAR(40) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS helpdesk_agents (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(200) DEFAULT '',
      department VARCHAR(120) DEFAULT '',
      designation VARCHAR(120) DEFAULT 'Support Agent',
      availability VARCHAR(40) DEFAULT 'Available',
      status VARCHAR(30) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS helpdesk_sla_policies (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      priority VARCHAR(40) NOT NULL,
      response_minutes INTEGER DEFAULT 60,
      resolution_hours INTEGER DEFAULT 24,
      working_hours VARCHAR(100) DEFAULT '09:30 - 18:30',
      holiday_config VARCHAR(200) DEFAULT 'Company Holidays',
      escalation_enabled BOOLEAN DEFAULT true,
      status VARCHAR(30) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS helpdesk_escalations (
      id SERIAL PRIMARY KEY,
      ticket_id INTEGER,
      ticket_code VARCHAR(50) DEFAULT '',
      level INTEGER DEFAULT 1,
      escalated_to VARCHAR(150) DEFAULT '',
      reason TEXT DEFAULT '',
      status VARCHAR(40) DEFAULT 'Escalated',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS helpdesk_settings (
      key VARCHAR(100) PRIMARY KEY,
      value JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  initialized = true;
}

const DEFAULT_SLA = [
  { name: 'Urgent SLA', priority: 'Urgent', response_minutes: 15, resolution_hours: 2, working_hours: '09:30 - 18:30', holiday_config: 'Company Holidays', escalation_enabled: true, status: 'Active' },
  { name: 'High SLA', priority: 'High', response_minutes: 30, resolution_hours: 4, working_hours: '09:30 - 18:30', holiday_config: 'Company Holidays', escalation_enabled: true, status: 'Active' },
  { name: 'Medium SLA', priority: 'Medium', response_minutes: 120, resolution_hours: 24, working_hours: '09:30 - 18:30', holiday_config: 'Company Holidays', escalation_enabled: true, status: 'Active' },
  { name: 'Low SLA', priority: 'Low', response_minutes: 240, resolution_hours: 72, working_hours: '09:30 - 18:30', holiday_config: 'Company Holidays', escalation_enabled: false, status: 'Active' },
];

const DEFAULT_SETTINGS = {
  ticketPrefix: 'HD',
  categories: ['IT Support', 'HR Support', 'Payroll Support', 'Attendance', 'Leave Support', 'Software / Development', 'Network Support', 'Access Request', 'Hardware Request', 'General Support'],
  priorities: ['Low', 'Medium', 'High', 'Urgent'],
  statuses: ['New', 'Open', 'Assigned', 'In Progress', 'On Hold', 'Resolved', 'Closed', 'Reopened'],
  autoAssignmentRules: 'Assign by category to mapped department owner',
  emailNotifications: true,
  pushNotifications: true,
  escalationSettings: 'Escalate to manager on SLA breach',
  workingDays: 'Mon-Sat',
  holidays: 'Company holiday calendar',
};

async function ensureDefaults() {
  const sla = await pool.query(`SELECT COUNT(*)::int AS c FROM helpdesk_sla_policies`);
  if ((sla.rows[0]?.c || 0) === 0) {
    for (const p of DEFAULT_SLA) {
      await pool.query(
        `INSERT INTO helpdesk_sla_policies (name, priority, response_minutes, resolution_hours, working_hours, holiday_config, escalation_enabled, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [p.name, p.priority, p.response_minutes, p.resolution_hours, p.working_hours, p.holiday_config, p.escalation_enabled, p.status]
      );
    }
  }
  const st = await pool.query(`SELECT value FROM helpdesk_settings WHERE key='helpdesk'`);
  if (!st.rows.length) {
    await pool.query(`INSERT INTO helpdesk_settings (key, value) VALUES ('helpdesk', $1::jsonb)`, [JSON.stringify(DEFAULT_SETTINGS)]);
  }
}

function computeSlaHours(priority: string) {
  const p = (priority || '').toLowerCase();
  if (p === 'urgent') return 2;
  if (p === 'high') return 4;
  if (p === 'medium') return 24;
  return 72;
}

async function getSettings() {
  const r = await pool.query(`SELECT value FROM helpdesk_settings WHERE key='helpdesk'`);
  return (r.rows[0]?.value as any) || DEFAULT_SETTINGS;
}

// --- ASSETS ---
router.get('/assets', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode } = req.query;
    const result = employeeCode
      ? await pool.query(`SELECT * FROM employee_assets WHERE employee_code = $1 ORDER BY created_at DESC`, [employeeCode])
      : await pool.query(`SELECT * FROM employee_assets ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/assets', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode, employeeName, assetName, category, serialNumber, assignedDate, status, notes } = req.body;
    if (!employeeCode || !assetName) return res.status(400).json({ success: false, message: 'Employee Code and Asset Name are required' });
    const code = `AST-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO employee_assets (asset_code, employee_code, employee_name, asset_name, category, serial_number, assigned_date, status, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [code, employeeCode, employeeName || '', assetName, category || 'Laptop', serialNumber || '', assignedDate || new Date().toISOString().slice(0, 10), status || 'Assigned', notes || '']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/assets/:id', async (req, res) => {
  try {
    await ensureTables();
    const { status } = req.body;
    const result = await pool.query(`UPDATE employee_assets SET status = $1 WHERE id = $2 RETURNING *`, [status, req.params.id]);
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

// --- EXPENSES ---
router.get('/expenses/summary', async (_req, res) => {
  try {
    await ensureTables();
    const result = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE status IN ('Pending', 'Under Review'))::int AS pending_count,
        COALESCE(SUM(amount) FILTER (WHERE status IN ('Pending', 'Under Review')), 0)::numeric AS pending_amount,
        COUNT(*) FILTER (WHERE status IN ('Verified', 'Approved') AND verified_at::date = CURRENT_DATE)::int AS verified_today_count,
        COUNT(*) FILTER (WHERE status IN ('Rejected', 'Clarification Required'))::int AS flagged_count,
        COALESCE(SUM(COALESCE(approved_amount, amount)) FILTER (WHERE status IN ('Verified', 'Approved')), 0)::numeric AS ready_for_payout_amount
      FROM employee_expenses
    `);
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/expenses', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode } = req.query;
    const result = employeeCode
      ? await pool.query(`SELECT * FROM employee_expenses WHERE employee_code = $1 ORDER BY created_at DESC`, [employeeCode])
      : await pool.query(`SELECT * FROM employee_expenses ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/expenses', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode, employeeName, title, category, amount, expenseDate, description } = req.body;
    if (!employeeCode || !title) return res.status(400).json({ success: false, message: 'Employee Code and Title are required' });
    const code = `EXP-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO employee_expenses (claim_code, employee_code, employee_name, title, category, amount, expense_date, description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [code, employeeCode, employeeName || '', title, category || 'Travel', Number(amount || 0), expenseDate || new Date().toISOString().slice(0, 10), description || '']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/expenses/:id', async (req, res) => {
  try {
    await ensureTables();
    const { status, approvedAmount, accountsRemark, verifiedBy } = req.body;
    const result = await pool.query(
      `UPDATE employee_expenses
       SET status = COALESCE($1, status),
           approved_amount = COALESCE($2, approved_amount),
           accounts_remark = COALESCE($3, accounts_remark),
           verified_by = COALESCE($4, verified_by),
           verified_at = CASE WHEN $1 IN ('Verified', 'Approved', 'Rejected', 'Clarification Required', 'Paid') THEN NOW() ELSE verified_at END
       WHERE id = $5
       RETURNING *`,
      [
        status ?? null,
        approvedAmount !== undefined && approvedAmount !== '' ? Number(approvedAmount) : null,
        accountsRemark ?? null,
        verifiedBy ?? null,
        req.params.id,
      ]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

// --- TRAVEL REQUESTS ---
router.get('/fnf', async (_req, res) => {
  try {
    await ensureTables();
    const listRes = await pool.query(`SELECT * FROM fnf_settlements ORDER BY updated_at DESC`);
    const sumRes = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE status IN ('Pending', 'Clearance Pending', 'Hold'))::int AS pending_count,
        COUNT(*) FILTER (WHERE status = 'Clearance Pending')::int AS clearance_pending_count,
        COUNT(*) FILTER (WHERE status = 'Approved')::int AS ready_count,
        COALESCE(SUM(net_payable) FILTER (WHERE status = 'Approved'), 0)::numeric AS ready_amount,
        COALESCE(SUM(net_payable) FILTER (WHERE status = 'Paid / Settled'), 0)::numeric AS settled_amount
      FROM fnf_settlements
    `);
    res.json({ success: true, data: listRes.rows, summary: sumRes.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/fnf/:resignationCode', async (req, res) => {
  try {
    await ensureTables();
    const resignationCode = req.params.resignationCode;
    const {
      employeeCode, employeeName, department, designation, lastWorkingDay,
      pendingSalary = 0, leaveEncashment = 0, bonusIncentives = 0, reimbursements = 0, gratuity = 0,
      noticeRecovery = 0, loanAdvanceRecovery = 0, assetRecovery = 0, taxDeductions = 0,
      clearanceStatus = 'Pending', status = 'Pending', paymentMode = '', paymentDate = '', utrNumber = '', remarks = '',
    } = req.body;
    const gross = Number(pendingSalary) + Number(leaveEncashment) + Number(bonusIncentives) + Number(reimbursements) + Number(gratuity);
    const deductions = Number(noticeRecovery) + Number(loanAdvanceRecovery) + Number(assetRecovery) + Number(taxDeductions);
    const netPayable = gross - deductions;
    const settlementCode = `FNF-${resignationCode.replace(/[^A-Z0-9]/gi, '').slice(-6)}`;

    const result = await pool.query(
      `INSERT INTO fnf_settlements (
        settlement_code, resignation_code, employee_code, employee_name, department, designation, last_working_day,
        pending_salary, leave_encashment, bonus_incentives, reimbursements, gratuity,
        notice_recovery, loan_advance_recovery, asset_recovery, tax_deductions, net_payable,
        clearance_status, status, payment_mode, payment_date, utr_number, remarks, updated_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,NOW())
      ON CONFLICT (resignation_code) DO UPDATE SET
        employee_code = EXCLUDED.employee_code,
        employee_name = EXCLUDED.employee_name,
        department = EXCLUDED.department,
        designation = EXCLUDED.designation,
        last_working_day = EXCLUDED.last_working_day,
        pending_salary = EXCLUDED.pending_salary,
        leave_encashment = EXCLUDED.leave_encashment,
        bonus_incentives = EXCLUDED.bonus_incentives,
        reimbursements = EXCLUDED.reimbursements,
        gratuity = EXCLUDED.gratuity,
        notice_recovery = EXCLUDED.notice_recovery,
        loan_advance_recovery = EXCLUDED.loan_advance_recovery,
        asset_recovery = EXCLUDED.asset_recovery,
        tax_deductions = EXCLUDED.tax_deductions,
        net_payable = EXCLUDED.net_payable,
        clearance_status = EXCLUDED.clearance_status,
        status = EXCLUDED.status,
        payment_mode = EXCLUDED.payment_mode,
        payment_date = EXCLUDED.payment_date,
        utr_number = EXCLUDED.utr_number,
        remarks = EXCLUDED.remarks,
        updated_at = NOW()
      RETURNING *`,
      [
        settlementCode, resignationCode, employeeCode || '', employeeName || '', department || '', designation || '', lastWorkingDay || '',
        Number(pendingSalary), Number(leaveEncashment), Number(bonusIncentives), Number(reimbursements), Number(gratuity),
        Number(noticeRecovery), Number(loanAdvanceRecovery), Number(assetRecovery), Number(taxDeductions), netPayable,
        clearanceStatus, status, paymentMode, paymentDate, utrNumber, remarks,
      ]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/travel', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode } = req.query;
    const result = employeeCode
      ? await pool.query(`SELECT * FROM employee_travel_requests WHERE employee_code = $1 ORDER BY created_at DESC`, [employeeCode])
      : await pool.query(`SELECT * FROM employee_travel_requests ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/travel', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode, employeeName, destination, purpose, fromDate, toDate, estimatedCost } = req.body;
    if (!employeeCode || !destination || !fromDate || !toDate) return res.status(400).json({ success: false, message: 'Destination, From Date, and To Date are required' });
    const code = `TRV-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO employee_travel_requests (request_code, employee_code, employee_name, destination, purpose, from_date, to_date, estimated_cost)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [code, employeeCode, employeeName || '', destination, purpose || '', fromDate, toDate, Number(estimatedCost || 0)]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/travel/:id', async (req, res) => {
  try {
    await ensureTables();
    const { status } = req.body;
    const result = await pool.query(`UPDATE employee_travel_requests SET status = $1 WHERE id = $2 RETURNING *`, [status, req.params.id]);
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

// --- HELPDESK TICKETS ---
router.get('/tickets', async (req, res) => {
  try {
    await ensureTables();
    await ensureDefaults();
    const { employeeCode, status, department, priority } = req.query;
    const where: string[] = [];
    const vals: any[] = [];
    if (employeeCode) { vals.push(employeeCode); where.push(`employee_code = $${vals.length}`); }
    if (status) { vals.push(status); where.push(`status = $${vals.length}`); }
    if (department) { vals.push(department); where.push(`(assigned_dept = $${vals.length} OR employee_department = $${vals.length})`); }
    if (priority) { vals.push(priority); where.push(`priority = $${vals.length}`); }
    const sql = `SELECT * FROM helpdesk_tickets ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC`;
    const result = await pool.query(sql, vals);
    res.json({ success: true, data: result.rows });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/tickets/summary', async (_req, res) => {
  try {
    await ensureTables();
    await ensureDefaults();
    const rows = (await pool.query(`SELECT * FROM helpdesk_tickets`)).rows;
    const now = Date.now();
    const total = rows.length;
    const open = rows.filter((t: any) => ['New', 'Open', 'Assigned', 'Reopened'].includes(t.status)).length;
    const inProgress = rows.filter((t: any) => t.status === 'In Progress').length;
    const resolved = rows.filter((t: any) => ['Resolved', 'Closed'].includes(t.status)).length;
    const pending = rows.filter((t: any) => !['Resolved', 'Closed'].includes(t.status)).length;
    const overdue = rows.filter((t: any) => !['Resolved', 'Closed'].includes(t.status) && t.due_date && new Date(t.due_date).getTime() < now).length;
    const highPriority = rows.filter((t: any) => ['High', 'Urgent'].includes(t.priority) && !['Resolved', 'Closed'].includes(t.status)).length;
    const resolvedRows = rows.filter((t: any) => t.resolved_at);
    const avgHours = resolvedRows.length ? (resolvedRows.reduce((s: number, t: any) => s + Math.max(0, (new Date(t.resolved_at).getTime() - new Date(t.created_at).getTime()) / 36e5), 0) / resolvedRows.length) : 0;
    const byDept: Record<string, number> = {};
    rows.forEach((t: any) => { const d = t.assigned_dept || t.employee_department || 'Unassigned'; byDept[d] = (byDept[d] || 0) + 1; });
    const byCategory: Record<string, number> = {};
    rows.forEach((t: any) => { const c = t.category || 'Other'; byCategory[c] = (byCategory[c] || 0) + 1; });
    res.json({ success: true, data: { total, open, inProgress, resolved, pending, overdue, highPriority, avgResolutionHours: Number(avgHours.toFixed(1)), byDept, byCategory } });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/tickets', async (req, res) => {
  try {
    await ensureTables();
    await ensureDefaults();
    const settings = await getSettings();
    const { employeeCode, employeeName, employeeEmail, employeeDepartment, employeeDesignation, subject, category, subcategory, priority, description, attachment, status } = req.body;
    if (!subject) return res.status(400).json({ success: false, message: 'Subject is required' });
    const code = `${settings.ticketPrefix || 'HD'}-${Date.now().toString().slice(-6)}`;
    const p = priority || 'Medium';
    const slaHours = computeSlaHours(p);
    const due = new Date(Date.now() + slaHours * 60 * 60 * 1000).toISOString().slice(0, 10);
    const result = await pool.query(
      `INSERT INTO helpdesk_tickets (ticket_code, employee_code, employee_name, employee_email, employee_department, employee_designation, subject, category, subcategory, priority, description, attachment, status, sla_hours, due_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
      [code, employeeCode || 'EMP001', employeeName || 'Employee', employeeEmail || '', employeeDepartment || '', employeeDesignation || '', subject, category || 'IT Support', subcategory || '', p, description || '', attachment || '', status || 'New', slaHours, due]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/tickets/:id', async (req, res) => {
  try {
    await ensureTables();
    const existing = await pool.query(`SELECT * FROM helpdesk_tickets WHERE id = $1`, [req.params.id]);
    if (!existing.rows.length) return res.status(404).json({ success: false, message: 'Ticket not found' });
    const cur = existing.rows[0];
    const { status, priority, assignedDept, assignedTo, internalNotes, resolutionNotes, newComment, rating, feedback, satisfaction, dueDate, escalatedTo, escalationReason, employeeEmail, employeeDepartment, employeeDesignation, category, subject, description } = req.body;
    const comments = Array.isArray(cur.comments) ? [...cur.comments] : [];
    if (newComment && newComment.text) {
      comments.push({ sender: newComment.sender || 'User', role: newComment.role || 'Employee', text: newComment.text, createdAt: new Date().toISOString() });
    }
    const nextStatus = status ?? cur.status;
    const resolvedAt = nextStatus === 'Resolved' && !cur.resolved_at ? new Date().toISOString() : cur.resolved_at;
    const closedAt = nextStatus === 'Closed' && !cur.closed_at ? new Date().toISOString() : cur.closed_at;
    const escalatedAt = escalatedTo && escalatedTo !== cur.escalated_to ? new Date().toISOString() : cur.escalated_at;
    const escalationLevel = escalatedTo && escalatedTo !== cur.escalated_to ? Number(cur.escalation_level || 0) + 1 : cur.escalation_level;
    const feedbackDate = (rating || feedback) ? new Date().toISOString() : cur.feedback_date;
    const result = await pool.query(
      `UPDATE helpdesk_tickets SET
        status=$1, priority=$2, assigned_dept=$3, assigned_to=$4, internal_notes=$5, resolution_notes=$6, comments=$7::jsonb,
        rating=$8, feedback=$9, satisfaction=$10, due_date=$11, escalated_to=$12, escalation_reason=$13, escalated_at=$14,
        escalation_level=$15, resolved_at=$16, closed_at=$17, feedback_date=$18, employee_email=$19, employee_department=$20,
        employee_designation=$21, category=$22, subject=$23, description=$24, updated_at=CURRENT_TIMESTAMP
       WHERE id=$25 RETURNING *`,
      [nextStatus, priority ?? cur.priority, assignedDept ?? cur.assigned_dept, assignedTo ?? cur.assigned_to, internalNotes ?? cur.internal_notes, resolutionNotes ?? cur.resolution_notes, JSON.stringify(comments), rating ?? cur.rating, feedback ?? cur.feedback, satisfaction ?? cur.satisfaction, dueDate ?? cur.due_date, escalatedTo ?? cur.escalated_to, escalationReason ?? cur.escalation_reason, escalatedAt, escalationLevel, resolvedAt, closedAt, feedbackDate, employeeEmail ?? cur.employee_email, employeeDepartment ?? cur.employee_department, employeeDesignation ?? cur.employee_designation, category ?? cur.category, subject ?? cur.subject, description ?? cur.description, req.params.id]
    );
    if (escalatedTo && escalatedTo !== cur.escalated_to) {
      await pool.query(`INSERT INTO helpdesk_escalations (ticket_id, ticket_code, level, escalated_to, reason, status) VALUES ($1,$2,$3,$4,$5,'Escalated')`,
        [cur.id, cur.ticket_code, escalationLevel, escalatedTo, escalationReason || 'SLA / manual escalation']);
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

// --- SUPPORT TEAM / AGENTS ---
router.get('/helpdesk/agents', async (_req, res) => {
  try {
    await ensureTables();
    const agents = (await pool.query(`SELECT * FROM helpdesk_agents ORDER BY created_at DESC`)).rows;
    const tickets = (await pool.query(`SELECT assigned_to, status FROM helpdesk_tickets`)).rows;
    const enriched = agents.map((a: any) => {
      const mine = tickets.filter((t: any) => t.assigned_to === a.name);
      return { ...a, assignedCount: mine.length, resolvedCount: mine.filter((t: any) => ['Resolved', 'Closed'].includes(t.status)).length, pendingCount: mine.filter((t: any) => !['Resolved', 'Closed'].includes(t.status)).length };
    });
    res.json({ success: true, data: enriched });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/helpdesk/agents', async (req, res) => {
  try {
    await ensureTables();
    const { name, email, department, designation, availability, status } = req.body;
    if (!name || !department) return res.status(400).json({ success: false, message: 'Name and department are required' });
    const r = await pool.query(`INSERT INTO helpdesk_agents (name,email,department,designation,availability,status) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [name, email || '', department, designation || 'Support Agent', availability || 'Available', status || 'Active']);
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/helpdesk/agents/:id', async (req, res) => {
  try {
    await ensureTables();
    const cur = (await pool.query(`SELECT * FROM helpdesk_agents WHERE id=$1`, [req.params.id])).rows[0];
    if (!cur) return res.status(404).json({ success: false, message: 'Agent not found' });
    const { name, email, department, designation, availability, status } = req.body;
    const r = await pool.query(`UPDATE helpdesk_agents SET name=$1,email=$2,department=$3,designation=$4,availability=$5,status=$6 WHERE id=$7 RETURNING *`,
      [name ?? cur.name, email ?? cur.email, department ?? cur.department, designation ?? cur.designation, availability ?? cur.availability, status ?? cur.status, req.params.id]);
    res.json({ success: true, data: r.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/helpdesk/agents/:id', async (req, res) => {
  try { await ensureTables(); await pool.query(`DELETE FROM helpdesk_agents WHERE id=$1`, [req.params.id]); res.json({ success: true }); }
  catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

// --- SLA ---
router.get('/helpdesk/sla', async (_req, res) => {
  try { await ensureTables(); await ensureDefaults(); const r = await pool.query(`SELECT * FROM helpdesk_sla_policies ORDER BY id ASC`); res.json({ success: true, data: r.rows }); }
  catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/helpdesk/sla', async (req, res) => {
  try {
    await ensureTables();
    const { name, priority, responseMinutes, resolutionHours, workingHours, holidayConfig, escalationEnabled, status } = req.body;
    if (!name || !priority) return res.status(400).json({ success: false, message: 'Name and priority required' });
    const r = await pool.query(`INSERT INTO helpdesk_sla_policies (name,priority,response_minutes,resolution_hours,working_hours,holiday_config,escalation_enabled,status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [name, priority, Number(responseMinutes || 60), Number(resolutionHours || 24), workingHours || '09:30 - 18:30', holidayConfig || 'Company Holidays', !!escalationEnabled, status || 'Active']);
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/helpdesk/sla/:id', async (req, res) => {
  try {
    await ensureTables();
    const cur = (await pool.query(`SELECT * FROM helpdesk_sla_policies WHERE id=$1`, [req.params.id])).rows[0];
    if (!cur) return res.status(404).json({ success: false, message: 'SLA not found' });
    const { name, priority, responseMinutes, resolutionHours, workingHours, holidayConfig, escalationEnabled, status } = req.body;
    const r = await pool.query(`UPDATE helpdesk_sla_policies SET name=$1,priority=$2,response_minutes=$3,resolution_hours=$4,working_hours=$5,holiday_config=$6,escalation_enabled=$7,status=$8 WHERE id=$9 RETURNING *`,
      [name ?? cur.name, priority ?? cur.priority, responseMinutes ?? cur.response_minutes, resolutionHours ?? cur.resolution_hours, workingHours ?? cur.working_hours, holidayConfig ?? cur.holiday_config, escalationEnabled ?? cur.escalation_enabled, status ?? cur.status, req.params.id]);
    res.json({ success: true, data: r.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/helpdesk/sla/:id', async (req, res) => {
  try { await ensureTables(); await pool.query(`DELETE FROM helpdesk_sla_policies WHERE id=$1`, [req.params.id]); res.json({ success: true }); }
  catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

// --- ESCALATIONS ---
router.get('/helpdesk/escalations', async (_req, res) => {
  try { await ensureTables(); const r = await pool.query(`SELECT * FROM helpdesk_escalations ORDER BY created_at DESC`); res.json({ success: true, data: r.rows }); }
  catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/helpdesk/escalations', async (req, res) => {
  try {
    await ensureTables();
    const { ticketId, ticketCode, level, escalatedTo, reason } = req.body;
    if (!ticketCode || !escalatedTo) return res.status(400).json({ success: false, message: 'Ticket and escalatedTo required' });
    const r = await pool.query(`INSERT INTO helpdesk_escalations (ticket_id,ticket_code,level,escalated_to,reason,status) VALUES ($1,$2,$3,$4,$5,'Escalated') RETURNING *`,
      [ticketId || null, ticketCode, Number(level || 1), escalatedTo, reason || '']);
    if (ticketId) {
      await pool.query(`UPDATE helpdesk_tickets SET escalated_to=$1, escalation_reason=$2, escalation_level=$3, escalated_at=CURRENT_TIMESTAMP, status=CASE WHEN status='New' THEN 'Open' ELSE status END, updated_at=CURRENT_TIMESTAMP WHERE id=$4`,
        [escalatedTo, reason || '', Number(level || 1), ticketId]);
    }
    res.status(201).json({ success: true, data: r.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

// --- SETTINGS ---
router.get('/helpdesk/settings', async (_req, res) => {
  try { await ensureTables(); await ensureDefaults(); res.json({ success: true, data: await getSettings() }); }
  catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/helpdesk/settings', async (req, res) => {
  try {
    await ensureTables();
    const current = await getSettings();
    const next = { ...current, ...req.body };
    await pool.query(`INSERT INTO helpdesk_settings (key,value,updated_at) VALUES ('helpdesk',$1::jsonb,CURRENT_TIMESTAMP)
      ON CONFLICT (key) DO UPDATE SET value=$1::jsonb, updated_at=CURRENT_TIMESTAMP`, [JSON.stringify(next)]);
    res.json({ success: true, data: next });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

// --- FEEDBACK / REPORTS ---
router.get('/helpdesk/feedback', async (_req, res) => {
  try { await ensureTables(); const r = await pool.query(`SELECT id,ticket_code,employee_name,employee_department,assigned_to,rating,feedback,satisfaction,feedback_date,status,created_at FROM helpdesk_tickets WHERE rating > 0 OR COALESCE(feedback,'') <> '' ORDER BY feedback_date DESC NULLS LAST, created_at DESC`); res.json({ success: true, data: r.rows }); }
  catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/helpdesk/reports', async (_req, res) => {
  try {
    await ensureTables();
    const tickets = (await pool.query(`SELECT * FROM helpdesk_tickets`)).rows;
    const agents = (await pool.query(`SELECT name FROM helpdesk_agents`)).rows;
    const byAgent: Record<string, { assigned: number; resolved: number; pending: number; avgRating: number; ratings: number }> = {};
    agents.forEach((a: any) => byAgent[a.name] = { assigned: 0, resolved: 0, pending: 0, avgRating: 0, ratings: 0 });
    tickets.forEach((t: any) => {
      const a = t.assigned_to || 'Unassigned';
      if (!byAgent[a]) byAgent[a] = { assigned: 0, resolved: 0, pending: 0, avgRating: 0, ratings: 0 };
      byAgent[a].assigned++;
      if (['Resolved', 'Closed'].includes(t.status)) byAgent[a].resolved++; else byAgent[a].pending++;
      if (Number(t.rating) > 0) { byAgent[a].avgRating += Number(t.rating); byAgent[a].ratings++; }
    });
    const agentPerf = Object.entries(byAgent).map(([name, v]) => ({ name, ...v, avgRating: v.ratings ? Number((v.avgRating / v.ratings).toFixed(1)) : 0 }));
    const resolvedVsPending = { resolved: tickets.filter((t: any) => ['Resolved', 'Closed'].includes(t.status)).length, pending: tickets.filter((t: any) => !['Resolved', 'Closed'].includes(t.status)).length };
    const byDept: Record<string, number> = {}; const byCategory: Record<string, number> = {};
    tickets.forEach((t: any) => { const d = t.assigned_dept || t.employee_department || 'Unassigned'; byDept[d] = (byDept[d] || 0) + 1; const c = t.category || 'Other'; byCategory[c] = (byCategory[c] || 0) + 1; });
    const ratings = tickets.filter((t: any) => Number(t.rating) > 0);
    const avgSatisfaction = ratings.length ? Number((ratings.reduce((s: number, t: any) => s + Number(t.rating), 0) / ratings.length).toFixed(1)) : 0;
    res.json({ success: true, data: { total: tickets.length, byDept, byCategory, agentPerf, resolvedVsPending, avgSatisfaction } });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

// --- LOANS & ADVANCES ---
router.get('/loans', async (_req, res) => {
  try { await ensureTables(); const result = await pool.query(`SELECT * FROM employee_loans ORDER BY created_at DESC`); res.json({ success: true, data: result.rows }); }
  catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/loans', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode, employeeName, loanType, amount, installments } = req.body;
    const code = `LON-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO employee_loans (loan_code, employee_code, employee_name, loan_type, amount, installments)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [code, employeeCode || 'EMP001', employeeName || 'Employee', loanType || 'Salary Advance', Number(amount || 0), Number(installments || 1)]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/loans/:id', async (req, res) => {
  try {
    await ensureTables();
    const { status } = req.body;
    const result = await pool.query(`UPDATE employee_loans SET status = $1 WHERE id = $2 RETURNING *`, [status, req.params.id]);
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) { res.status(500).json({ success: false, message: err.message }); }
});

export default router;
