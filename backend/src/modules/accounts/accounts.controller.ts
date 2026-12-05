import { Request, Response } from 'express';
import { pool } from '../../config/db';
import { accountsService } from './accounts.service';
import { validateNonEmpty } from './accounts.validation';

export const accountsController = {
  dashboard(_req: Request, res: Response) {
    res.json({ success: true, data: accountsService.getDashboardSummary() });
  },

  payrollPeriods(_req: Request, res: Response) {
    res.json({ success: true, data: accountsService.listPayrollPeriods() });
  },

  verifyPayroll(req: Request, res: Response) {
    const result = accountsService.transitionPayroll(String(req.params.periodId), 'Verified');
    if ('error' in result) {
      res.status(result.status ?? 400).json({ success: false, message: result.error });
      return;
    }
    res.json({ success: true, message: 'Payroll verified', data: result.data });
  },

  approvePayroll(req: Request, res: Response) {
    const result = accountsService.transitionPayroll(String(req.params.periodId), 'Approved');
    if ('error' in result) {
      res.status(result.status ?? 400).json({ success: false, message: result.error });
      return;
    }
    res.json({ success: true, message: 'Payroll approved', data: result.data });
  },

  lockPayroll(req: Request, res: Response) {
    const result = accountsService.transitionPayroll(String(req.params.periodId), 'Locked');
    if ('error' in result) {
      res.status(result.status ?? 400).json({ success: false, message: result.error });
      return;
    }
    res.json({ success: true, message: 'Payroll locked', data: result.data });
  },

  expenses(_req: Request, res: Response) {
    res.json({ success: true, data: accountsService.listExpenses() });
  },

  verifyExpense(req: Request, res: Response) {
    const result = accountsService.verifyOrPayExpense(String(req.params.id), 'Verified');
    if ('error' in result) {
      res.status(result.status ?? 400).json({ success: false, message: result.error });
      return;
    }
    res.json({ success: true, message: 'Expense verified', data: result.data });
  },

  payExpense(req: Request, res: Response) {
    const result = accountsService.verifyOrPayExpense(String(req.params.id), 'Paid');
    if ('error' in result) {
      res.status(result.status ?? 400).json({ success: false, message: result.error });
      return;
    }
    res.json({ success: true, message: 'Reimbursement paid', data: result.data });
  },

  loans(_req: Request, res: Response) {
    res.json({ success: true, data: accountsService.listLoansAndAdvances() });
  },

  payrollRegister(_req: Request, res: Response) {
    res.json({ success: true, data: accountsService.getPayrollRegister() });
  },

  async saveSalaryStructure(req: Request, res: Response) {
    try {
      const { employeeId, basic, hra, conveyance, special, pf, pt, gross, deductions, net, ...rest } = req.body;
      if (!employeeId) {
        return res.status(400).json({ success: false, message: 'employeeId is required' });
      }
      const empRes = await pool.query(`SELECT full_name FROM employees WHERE employee_code = $1 LIMIT 1`, [employeeId]);
      const empName = empRes.rows[0]?.full_name || employeeId;
      const allowances = Number(conveyance || 0) + Number(special || 0);
      const result = await pool.query(
        `INSERT INTO salary_structures (employee_code, employee_name, basic_salary, hra, allowances, deductions, net_salary, details)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (employee_code) DO UPDATE SET
           employee_name = EXCLUDED.employee_name,
           basic_salary = EXCLUDED.basic_salary,
           hra = EXCLUDED.hra,
           allowances = EXCLUDED.allowances,
           deductions = EXCLUDED.deductions,
           net_salary = EXCLUDED.net_salary,
           details = EXCLUDED.details
         RETURNING *`,
        [
          employeeId,
          empName,
          Number(basic || 0),
          Number(hra || 0),
          allowances,
          Number(deductions || 0),
          Number(net || 0),
          JSON.stringify({ pf, pt, gross, ...rest }),
        ]
      );
      res.json({ success: true, message: 'Salary structure saved', data: result.rows[0] });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message || 'Failed to save salary structure' });
    }
  },

  async salaryStructures(_req: Request, res: Response) {
    try {
      const result = await pool.query(`SELECT * FROM salary_structures ORDER BY created_at DESC`);
      res.json({ success: true, data: result.rows });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message || 'Failed to load salary structures' });
    }
  },

  async deleteSalaryStructure(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await pool.query(
        `DELETE FROM salary_structures WHERE employee_code = $1 OR id::text = $1 RETURNING id`,
        [id]
      );
      if (!result.rows.length) {
        return res.status(404).json({ success: false, message: 'Salary structure not found' });
      }
      res.json({ success: true, message: 'Salary structure deleted' });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message || 'Failed to delete salary structure' });
    }
  },

  fnfPreview(req: Request, res: Response) {
    const err = validateNonEmpty(req.body?.employeeId, 'employeeId');
    if (err) {
      res.status(400).json({ success: false, message: err });
      return;
    }
    const calc = accountsService.calculateFnfSettlement({
      pendingSalary: Number(req.body?.pendingSalary ?? 0),
      leaveEncashment: Number(req.body?.leaveEncashment ?? 0),
      reimbursements: Number(req.body?.reimbursements ?? 0),
      loanRecovery: Number(req.body?.loanRecovery ?? 0),
      deductions: Number(req.body?.deductions ?? 0),
    });
    res.json({ success: true, data: { employeeId: req.body.employeeId, ...calc } });
  },
};
