import { accountsRepository } from './accounts.repository';

export const accountsService = {
  getDashboardSummary() {
    const periods = accountsRepository.getPeriods();
    const expenses = accountsRepository.getExpenses();
    const loans = accountsRepository.getLoans();
    const current = periods[0];

    return {
      currentPayrollMonth: current?.month ?? 'N/A',
      currentPayrollStatus: current?.status ?? 'Draft',
      salaryPayable: current?.totalNet ?? 0,
      pendingExpenseVerifications: expenses.filter((e) => e.status === 'Approved').length,
      pendingReimbursements: expenses.filter((e) => e.status === 'Verified').length,
      activeLoansAndAdvances: loans.filter((l) => l.status === 'Active').length,
    };
  },

  listPayrollPeriods() {
    return accountsRepository.getPeriods();
  },

  transitionPayroll(periodId: string, nextStatus: 'Verified' | 'Approved' | 'Locked') {
    const period = accountsRepository.findPeriod(periodId);
    if (!period) return { error: 'Payroll period not found', status: 404 as const };
    if (period.status === 'Locked') {
      return { error: 'Locked payroll cannot be modified', status: 409 as const };
    }
    period.status = nextStatus;
    return { data: period };
  },

  listExpenses() {
    return accountsRepository.getExpenses();
  },

  verifyOrPayExpense(id: string, nextStatus: 'Verified' | 'Paid') {
    const claim = accountsRepository.findExpense(id);
    if (!claim) return { error: 'Expense claim not found', status: 404 as const };
    if (claim.status === 'Paid') {
      return { error: 'Expense claim is already paid', status: 409 as const };
    }
    claim.status = nextStatus;
    return { data: claim };
  },

  listLoansAndAdvances() {
    return accountsRepository.getLoans();
  },

  getPayrollRegister() {
    return accountsRepository.getPayrollRegister();
  },

  calculateFnfSettlement(input: {
    pendingSalary: number;
    leaveEncashment: number;
    reimbursements: number;
    loanRecovery: number;
    deductions: number;
  }) {
    const grossPayable = input.pendingSalary + input.leaveEncashment + input.reimbursements;
    const totalRecoveries = input.loanRecovery + input.deductions;
    return {
      grossPayable,
      totalRecoveries,
      netSettlement: grossPayable - totalRecoveries,
    };
  },
};
