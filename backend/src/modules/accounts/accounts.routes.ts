import { Router } from 'express';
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

export default router;
