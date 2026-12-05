export interface PayrollPeriodRecord {
  id: string;
  month: string;
  status: 'Draft' | 'Verified' | 'Approved' | 'Locked';
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  employeeCount: number;
}

export interface ExpenseClaimRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  category: string;
  amount: number;
  status: 'Pending' | 'Approved' | 'Verified' | 'Paid' | 'Rejected';
}

export interface LoanAdvanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'Loan' | 'Advance';
  amount: number;
  remaining: number;
  status: 'Active' | 'Closed';
}

const periods: PayrollPeriodRecord[] = [
  {
    id: 'PRD-2026-12',
    month: 'December 2026',
    status: 'Draft',
    totalGross: 4250000,
    totalDeductions: 410000,
    totalNet: 3840000,
    employeeCount: 34,
  },
  {
    id: 'PRD-2026-11',
    month: 'November 2026',
    status: 'Locked',
    totalGross: 4180000,
    totalDeductions: 398000,
    totalNet: 3782000,
    employeeCount: 33,
  },
];

const expenses: ExpenseClaimRecord[] = [
  { id: 'EXP-101', employeeId: 'EMP-1042', employeeName: 'Arjun Mehta', category: 'Travel', amount: 1450, status: 'Approved' },
  { id: 'EXP-102', employeeId: 'EMP-1018', employeeName: 'Sneha Kapoor', category: 'Client Meal', amount: 3200, status: 'Verified' },
];

const loans: LoanAdvanceRecord[] = [
  { id: 'LN-201', employeeId: 'EMP-1025', employeeName: 'Rohan Verma', type: 'Advance', amount: 25000, remaining: 15000, status: 'Active' },
];

const payrollRegister = [
  { empId: 'EMP001', name: 'Rahul Sharma', dept: 'Engineering', gross: '₹35,000', pf: '₹2,000', net: '₹33,000' },
  { empId: 'EMP002', name: 'Amit Verma', dept: 'Design', gross: '₹48,000', pf: '₹2,800', net: '₹45,200' },
  { empId: 'EMP003', name: 'Priya Nair', dept: 'HR', gross: '₹52,000', pf: '₹3,100', net: '₹48,900' },
];

export const accountsRepository = {
  getPeriods: () => periods,
  findPeriod: (id: string) => periods.find((p) => p.id === id),
  getExpenses: () => expenses,
  findExpense: (id: string) => expenses.find((e) => e.id === id),
  getLoans: () => loans,
  getPayrollRegister: () => payrollRegister,
  addPayrollRegisterEntry: (entry: {
    empId: string;
    name: string;
    dept: string;
    gross: string;
    pf: string;
    net: string;
  }) => {
    payrollRegister.unshift(entry);
  },
};
