import { Router, Request, Response } from 'express';
import { pool } from '../config/db';

const router = Router();
const query = (text: string, params?: any[]) => pool.query(text, params);

let walletTablesReady = false;

async function ensureWalletTables() {
  if (walletTablesReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS employee_wallets (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) UNIQUE NOT NULL,
      available_balance NUMERIC(12,2) NOT NULL DEFAULT 0,
      total_credits NUMERIC(12,2) NOT NULL DEFAULT 0,
      total_debits NUMERIC(12,2) NOT NULL DEFAULT 0,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS wallet_transactions (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      transaction_type VARCHAR(64) NOT NULL,
      description TEXT NOT NULL,
      credit_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      debit_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      closing_balance NUMERIC(12,2) NOT NULL DEFAULT 0,
      reference_id VARCHAR(64),
      status VARCHAR(32) DEFAULT 'Completed',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS employee_allowances (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      allowance_name VARCHAR(120) NOT NULL,
      allocated_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      used_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      validity_period VARCHAR(64) DEFAULT 'Monthly',
      status VARCHAR(32) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS expense_claims (
      id SERIAL PRIMARY KEY,
      claim_code VARCHAR(32) NOT NULL,
      employee_id VARCHAR(64) NOT NULL,
      category VARCHAR(64) NOT NULL,
      expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
      amount NUMERIC(12,2) NOT NULL,
      description TEXT NOT NULL,
      payment_mode VARCHAR(32) DEFAULT 'UPI',
      remarks TEXT,
      status VARCHAR(32) DEFAULT 'Submitted',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS employee_incentives (
      id SERIAL PRIMARY KEY,
      employee_id VARCHAR(64) NOT NULL,
      title VARCHAR(120) NOT NULL,
      amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      reason TEXT,
      status VARCHAR(32) DEFAULT 'Credited',
      awarded_date DATE DEFAULT CURRENT_DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  walletTablesReady = true;
}

router.get('/overview', async (req: Request, res: Response) => {
  try {
    await ensureWalletTables();
    const employeeId = String(req.query.employeeId || '').trim();
    if (!employeeId) {
      return res.status(400).json({ success: false, message: 'employeeId is required' });
    }

    await query(
      `INSERT INTO employee_wallets (employee_id) VALUES ($1) ON CONFLICT (employee_id) DO NOTHING`,
      [employeeId]
    );

    const [walletRes, allowancesRes, claimsRes, txRes, incentivesRes] = await Promise.all([
      query(`SELECT * FROM employee_wallets WHERE employee_id = $1`, [employeeId]),
      query(`SELECT * FROM employee_allowances WHERE employee_id = $1 ORDER BY id DESC`, [employeeId]),
      query(`SELECT * FROM expense_claims WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 30`, [employeeId]),
      query(`SELECT * FROM wallet_transactions WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 30`, [employeeId]),
      query(`SELECT * FROM employee_incentives WHERE employee_id = $1 ORDER BY created_at DESC LIMIT 20`, [employeeId]),
    ]);

    const claims = claimsRes.rows || [];
    const pendingClaims = claims.filter((c: any) => ['Submitted', 'Under Review', 'Pending'].includes(c.status)).length;
    const approvedClaims = claims.filter((c: any) => ['Approved', 'Paid'].includes(c.status)).length;
    const rejectedClaims = claims.filter((c: any) => c.status === 'Rejected').length;

    res.json({
      success: true,
      data: {
        wallet: {
          ...(walletRes.rows[0] || {}),
          pendingClaims,
          approvedClaims,
          rejectedClaims,
          lastTransactionDate: txRes.rows[0]?.created_at || null,
        },
        allowances: allowancesRes.rows || [],
        claims,
        transactions: txRes.rows || [],
        incentives: incentivesRes.rows || [],
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load wallet overview' });
  }
});

router.post('/claims', async (req: Request, res: Response) => {
  try {
    await ensureWalletTables();
    const { employeeId, category, expenseDate, amount, description, paymentMode, remarks, status } = req.body || {};
    if (!employeeId || !category || !amount || !String(description || '').trim()) {
      return res.status(400).json({ success: false, message: 'employeeId, category, amount, and description are required' });
    }
    const claimCode = `CLM-${Date.now().toString().slice(-6)}`;
    const result = await query(
      `INSERT INTO expense_claims (claim_code, employee_id, category, expense_date, amount, description, payment_mode, remarks, status)
       VALUES ($1, $2, $3, COALESCE($4::date, CURRENT_DATE), $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        claimCode,
        String(employeeId),
        String(category),
        expenseDate || null,
        Number(amount),
        String(description).trim(),
        String(paymentMode || 'UPI'),
        remarks ? String(remarks).trim() : null,
        status === 'Draft' ? 'Draft' : 'Submitted',
      ]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to submit expense claim' });
  }
});

router.patch('/claims/:id/cancel', async (req: Request, res: Response) => {
  try {
    await ensureWalletTables();
    const id = Number(req.params.id);
    const r = await query(
      `UPDATE expense_claims SET status = 'Cancelled' WHERE id = $1 AND status IN ('Submitted', 'Pending', 'Draft') RETURNING *`,
      [id]
    );
    if (!r.rows.length) {
      return res.status(400).json({ success: false, message: 'Claim cannot be cancelled' });
    }
    res.json({ success: true, data: r.rows[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to cancel claim' });
  }
});

export default router;
