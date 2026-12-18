import { Router, type Request, type Response } from 'express';
import { pool } from '../../config/db';
import { authenticate, requireRole } from '../../middleware/auth';
import { accountsController } from './accounts.controller';

const router = Router();
const accountsRoles = ['super_admin', 'admin', 'accounts_manager', 'accounts'];

router.get('/salary-structures', accountsController.salaryStructures);
router.post('/salary-structure', accountsController.saveSalaryStructure);
router.delete('/salary-structure/:id', accountsController.deleteSalaryStructure);

router.use(authenticate, requireRole(...accountsRoles));

router.get('/dashboard', accountsController.dashboard);
router.get('/payroll/periods', accountsController.payrollPeriods);
router.get('/payroll/register', accountsController.payrollRegister);
router.post('/payroll/:periodId/verify', accountsController.verifyPayroll);
router.post('/payroll/:periodId/approve', accountsController.approvePayroll);
router.post('/payroll/:periodId/lock', accountsController.lockPayroll);

router.get('/expenses', accountsController.expenses);
router.post('/expenses/:id/verify', accountsController.verifyExpense);
router.post('/expenses/:id/pay', accountsController.payExpense);

router.get('/loans', accountsController.loans);
router.post('/fnf/preview', accountsController.fnfPreview);

router.get('/payment-reports', async (req: Request, res: Response) => {
  try {
    const rows: any[] = [];
    try {
      const sal = await pool.query(
        `SELECT p.id, p.employee_id AS "employeeCode", COALESCE(e.full_name, p.employee_id) AS "employeeName",
                COALESCE(e.department, 'General') AS department, 'Salary' AS "paymentType",
                COALESCE(p.net_salary, 0) AS amount, COALESCE(p.payment_mode, 'Bank Transfer') AS "paymentMode",
                COALESCE(p.utr_number, p.reference_no, '') AS "utrNumber",
                COALESCE(p.payment_status, p.status, 'Pending') AS status,
                COALESCE(p.paid_at, p.created_at) AS "paymentDate"
         FROM payroll_records p
         LEFT JOIN employees e ON e.employee_code = p.employee_id
         ORDER BY COALESCE(p.paid_at, p.created_at) DESC LIMIT 100`
      );
      rows.push(...sal.rows);
    } catch {}

    try {
      const exp = await pool.query(
        `SELECT c.id, c.employee_id AS "employeeCode", COALESCE(e.full_name, c.employee_id) AS "employeeName",
                COALESCE(e.department, 'General') AS department, 'Expense' AS "paymentType",
                COALESCE(c.amount, 0) AS amount, 'Bank Transfer' AS "paymentMode",
                COALESCE(c.utr_number, '') AS "utrNumber",
                COALESCE(c.status, 'Pending') AS status,
                COALESCE(c.paid_at, c.created_at) AS "paymentDate"
         FROM expense_claims c
         LEFT JOIN employees e ON e.employee_code = c.employee_id
         ORDER BY COALESCE(c.paid_at, c.created_at) DESC LIMIT 100`
      );
      rows.push(...exp.rows);
    } catch {}

    const typeFilter = String(req.query.type || 'All');
    const statusFilter = String(req.query.status || 'All');
    const search = String(req.query.search || '').trim().toLowerCase();

    const filtered = rows.filter((r) => {
      if (typeFilter !== 'All' && r.paymentType !== typeFilter) return false;
      if (statusFilter !== 'All' && String(r.status).toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (search) {
        const hay = `${r.employeeCode} ${r.employeeName} ${r.department} ${r.utrNumber}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const totalDisbursed = filtered
      .filter((r) => ['paid', 'settled', 'completed'].includes(String(r.status).toLowerCase()))
      .reduce((s, r) => s + Number(r.amount || 0), 0);
    const pendingAmount = filtered
      .filter((r) => ['pending', 'processing', 'approved'].includes(String(r.status).toLowerCase()))
      .reduce((s, r) => s + Number(r.amount || 0), 0);
    const failedAmount = filtered
      .filter((r) => ['failed', 'rejected', 'on-hold'].includes(String(r.status).toLowerCase()))
      .reduce((s, r) => s + Number(r.amount || 0), 0);

    res.json({
      success: true,
      summary: {
        totalDisbursed,
        pendingAmount,
        failedAmount,
        totalTransactions: filtered.length,
      },
      data: filtered,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err?.message || 'Failed to load payment reports' });
  }
});

export default router;
