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
      subject VARCHAR(200) NOT NULL,
      category VARCHAR(80) DEFAULT 'IT Support',
      subcategory VARCHAR(100) DEFAULT '',
      priority VARCHAR(40) DEFAULT 'Medium',
      description TEXT DEFAULT '',
      attachment TEXT DEFAULT '',
      assigned_dept VARCHAR(100) DEFAULT '',
      assigned_to VARCHAR(150) DEFAULT '',
      internal_notes TEXT DEFAULT '',
      resolution_notes TEXT DEFAULT '',
      comments JSONB DEFAULT '[]'::jsonb,
      rating INTEGER DEFAULT 0,
      feedback TEXT DEFAULT '',
      status VARCHAR(40) DEFAULT 'Open',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS subcategory VARCHAR(100) DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS attachment TEXT DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS assigned_dept VARCHAR(100) DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS assigned_to VARCHAR(150) DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS internal_notes TEXT DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS resolution_notes TEXT DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS comments JSONB DEFAULT '[]'::jsonb;
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS rating INTEGER DEFAULT 0;
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS feedback TEXT DEFAULT '';
    ALTER TABLE helpdesk_tickets ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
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
  `);
  initialized = true;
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
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/assets', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode, employeeName, assetName, category, serialNumber, assignedDate, status, notes } = req.body;
    if (!employeeCode || !assetName) {
      return res.status(400).json({ success: false, message: 'Employee Code and Asset Name are required' });
    }
    const code = `AST-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO employee_assets (asset_code, employee_code, employee_name, asset_name, category, serial_number, assigned_date, status, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [code, employeeCode, employeeName || '', assetName, category || 'Laptop', serialNumber || '', assignedDate || new Date().toISOString().slice(0, 10), status || 'Assigned', notes || '']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/assets/:id', async (req, res) => {
  try {
    await ensureTables();
    const { status } = req.body;
    const result = await pool.query(`UPDATE employee_assets SET status = $1 WHERE id = $2 RETURNING *`, [status, req.params.id]);
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- EXPENSES ---
router.get('/expenses', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode } = req.query;
    const result = employeeCode
      ? await pool.query(`SELECT * FROM employee_expenses WHERE employee_code = $1 ORDER BY created_at DESC`, [employeeCode])
      : await pool.query(`SELECT * FROM employee_expenses ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/expenses', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode, employeeName, title, category, amount, expenseDate, description } = req.body;
    if (!employeeCode || !title) {
      return res.status(400).json({ success: false, message: 'Employee Code and Title are required' });
    }
    const code = `EXP-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO employee_expenses (claim_code, employee_code, employee_name, title, category, amount, expense_date, description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [code, employeeCode, employeeName || '', title, category || 'Travel', Number(amount || 0), expenseDate || new Date().toISOString().slice(0, 10), description || '']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/expenses/:id', async (req, res) => {
  try {
    await ensureTables();
    const { status } = req.body;
    const result = await pool.query(`UPDATE employee_expenses SET status = $1 WHERE id = $2 RETURNING *`, [status, req.params.id]);
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- TRAVEL REQUESTS ---
router.get('/travel', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode } = req.query;
    const result = employeeCode
      ? await pool.query(`SELECT * FROM employee_travel_requests WHERE employee_code = $1 ORDER BY created_at DESC`, [employeeCode])
      : await pool.query(`SELECT * FROM employee_travel_requests ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/travel', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode, employeeName, destination, purpose, fromDate, toDate, estimatedCost } = req.body;
    if (!employeeCode || !destination || !fromDate || !toDate) {
      return res.status(400).json({ success: false, message: 'Destination, From Date, and To Date are required' });
    }
    const code = `TRV-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO employee_travel_requests (request_code, employee_code, employee_name, destination, purpose, from_date, to_date, estimated_cost)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [code, employeeCode, employeeName || '', destination, purpose || '', fromDate, toDate, Number(estimatedCost || 0)]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/travel/:id', async (req, res) => {
  try {
    await ensureTables();
    const { status } = req.body;
    const result = await pool.query(`UPDATE employee_travel_requests SET status = $1 WHERE id = $2 RETURNING *`, [status, req.params.id]);
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- HELPDESK TICKETS ---
router.get('/tickets', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode } = req.query;
    const result = employeeCode
      ? await pool.query(`SELECT * FROM helpdesk_tickets WHERE employee_code = $1 ORDER BY created_at DESC`, [employeeCode])
      : await pool.query(`SELECT * FROM helpdesk_tickets ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/tickets', async (req, res) => {
  try {
    await ensureTables();
    const { employeeCode, employeeName, subject, category, subcategory, priority, description, attachment } = req.body;
    if (!subject) {
      return res.status(400).json({ success: false, message: 'Subject is required' });
    }
    const code = `TKT-${Date.now().toString().slice(-6)}`;
    const result = await pool.query(
      `INSERT INTO helpdesk_tickets (ticket_code, employee_code, employee_name, subject, category, subcategory, priority, description, attachment)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [code, employeeCode || 'EMP001', employeeName || 'Employee', subject, category || 'IT Support', subcategory || '', priority || 'Medium', description || '', attachment || '']
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/tickets/:id', async (req, res) => {
  try {
    await ensureTables();
    const existing = await pool.query(`SELECT * FROM helpdesk_tickets WHERE id = $1`, [req.params.id]);
    if (!existing.rows.length) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    const cur = existing.rows[0];
    const { status, priority, assignedDept, assignedTo, internalNotes, resolutionNotes, newComment, rating, feedback } = req.body;
    const comments = Array.isArray(cur.comments) ? [...cur.comments] : [];
    if (newComment && newComment.text) {
      comments.push({
        sender: newComment.sender || 'User',
        role: newComment.role || 'Employee',
        text: newComment.text,
        createdAt: new Date().toISOString(),
      });
    }
    const result = await pool.query(
      `UPDATE helpdesk_tickets SET
        status = $1,
        priority = $2,
        assigned_dept = $3,
        assigned_to = $4,
        internal_notes = $5,
        resolution_notes = $6,
        comments = $7::jsonb,
        rating = $8,
        feedback = $9,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $10 RETURNING *`,
      [
        status ?? cur.status,
        priority ?? cur.priority,
        assignedDept ?? cur.assigned_dept,
        assignedTo ?? cur.assigned_to,
        internalNotes ?? cur.internal_notes,
        resolutionNotes ?? cur.resolution_notes,
        JSON.stringify(comments),
        rating ?? cur.rating,
        feedback ?? cur.feedback,
        req.params.id,
      ]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- LOANS & ADVANCES ---
router.get('/loans', async (_req, res) => {
  try {
    await ensureTables();
    const result = await pool.query(`SELECT * FROM employee_loans ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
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
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/loans/:id', async (req, res) => {
  try {
    await ensureTables();
    const { status } = req.body;
    const result = await pool.query(`UPDATE employee_loans SET status = $1 WHERE id = $2 RETURNING *`, [status, req.params.id]);
    res.json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
