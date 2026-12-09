import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const fmt = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    fetch(`${API_BASE}/payroll/accounts-dashboard`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json())
      .then((json) => {
        if (json?.success) setData(json);
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center text-slate-500 font-medium">
        Loading Accounts Dashboard...
      </div>
    );
  }

  const s = data?.summary || {};
  const po = data?.payrollOverview || {};
  const ps = data?.payrollStatus || {};
  const pay = data?.paymentOverview || {};
  const pa = data?.pendingActions || {};
  const depts: any[] = data?.departmentPayroll || [];
  const txns: any[] = data?.recentTransactions || [];
  const chart: any[] = data?.monthlyChart || [];
  const up = data?.upcomingActivities || {};

  const summaryCards = [
    {
      label: 'Total Employees',
      val: s.totalEmployees ?? 0,
      sub: 'Company employees',
      border: 'border-l-4 border-l-blue-600',
      valColor: 'text-blue-700',
    },
    {
      label: 'Monthly Payroll',
      val: fmt(s.monthlyPayroll),
      sub: 'Current month',
      border: 'border-l-4 border-l-indigo-600',
      valColor: 'text-indigo-700',
    },
    {
      label: 'Salary Paid',
      val: fmt(s.salaryPaid),
      sub: 'Successfully paid',
      border: 'border-l-4 border-l-emerald-600',
      valColor: 'text-emerald-700',
    },
    {
      label: 'Pending Salary',
      val: fmt(s.pendingSalary),
      sub: 'Payment pending',
      border: 'border-l-4 border-l-amber-500',
      valColor: 'text-amber-600',
    },
    {
      label: 'Total Deductions',
      val: fmt(s.totalDeductions),
      sub: 'Current payroll',
      border: 'border-l-4 border-l-rose-500',
      valColor: 'text-rose-600',
    },
    {
      label: 'Reimbursements',
      val: fmt(s.reimbursements),
      sub: 'Pending claims',
      border: 'border-l-4 border-l-violet-600',
      valColor: 'text-violet-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-slate-950 rounded-2xl p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            Accounts &amp; Finance Control
          </span>
          <h1 className="text-2xl font-bold mt-1">Accounts Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Live payroll, disbursements &amp; compliance overview
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/payroll-processing')}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold shadow-sm transition-colors cursor-pointer"
          >
            + Generate Payroll
          </button>
          <button
            onClick={() => navigate('/accounts-settings')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-colors cursor-pointer"
          >
            Settings
          </button>
        </div>
      </div>

      {/* 1. Top Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {summaryCards.map((c) => (
          <div
            key={c.label}
            className={`bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow ${c.border}`}
          >
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className={`text-xl font-bold mt-1 ${c.valColor}`}>{c.val}</div>
            <div className="text-xs text-slate-400 mt-1">{c.sub}</div>
          </div>
        ))}
      </div>

      {/* 2. Payroll Overview & 3. Payroll Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Payroll Overview</h2>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
              {po.status || '—'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-slate-50">
              <div className="text-xs text-slate-500">Gross Salary</div>
              <div className="font-bold text-slate-900 mt-0.5">{fmt(po.grossSalary)}</div>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50">
              <div className="text-xs text-emerald-700">Net Salary</div>
              <div className="font-bold text-emerald-800 mt-0.5">{fmt(po.netSalary)}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50">
              <div className="text-xs text-slate-500">Allowances</div>
              <div className="font-bold text-slate-900 mt-0.5">{fmt(po.allowances)}</div>
            </div>
            <div className="p-3 rounded-lg bg-indigo-50">
              <div className="text-xs text-indigo-700">Bonus &amp; Incentives</div>
              <div className="font-bold text-indigo-800 mt-0.5">{fmt(po.bonuses)}</div>
            </div>
            <div className="p-3 rounded-lg bg-rose-50">
              <div className="text-xs text-rose-700">Tax Deduction</div>
              <div className="font-bold text-rose-800 mt-0.5">{fmt(po.taxDeduction)}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50">
              <div className="text-xs text-slate-500">Employer Contrib.</div>
              <div className="font-bold text-slate-900 mt-0.5">{fmt(po.employerContributions)}</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Payroll Status</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: 'Draft', val: ps.draft ?? 0, cls: 'bg-slate-100 text-slate-800' },
              { label: 'Processing', val: ps.processing ?? 0, cls: 'bg-blue-50 text-blue-700' },
              { label: 'Pending Approval', val: ps.pendingApproval ?? 0, cls: 'bg-amber-50 text-amber-700' },
              { label: 'Approved', val: ps.approved ?? 0, cls: 'bg-indigo-50 text-indigo-700' },
              { label: 'Paid', val: ps.paid ?? 0, cls: 'bg-emerald-50 text-emerald-700' },
              { label: 'Failed', val: ps.failed ?? 0, cls: 'bg-rose-50 text-rose-700' },
            ].map((item) => (
              <div key={item.label} className={`rounded-xl p-3 ${item.cls}`}>
                <div className="text-xl font-bold">{item.val}</div>
                <div className="text-xs font-medium mt-0.5">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Monthly Payroll Expense Chart & 5. Payment Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Monthly Payroll Expense</h2>
          <div className="space-y-4">
            {chart.map((m) => (
              <div key={m.month} className="space-y-1.5 text-xs">
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>{m.month}</span>
                  <span>
                    <span className="text-emerald-600">Paid: {fmt(m.paid)}</span>
                    {' • '}
                    <span className="text-amber-600">Pending: {fmt(m.pending)}</span>
                  </span>
                </div>
                <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden flex">
                  <div className="bg-emerald-500 h-full" style={{ width: m.paid > 0 ? '50%' : '0%' }} />
                  <div className="bg-amber-400 h-full" style={{ width: m.pending > 0 ? '100%' : '0%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Payment Overview</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg bg-slate-50">
              <div className="text-xs text-slate-500">Total Payments</div>
              <div className="font-bold text-slate-900">{pay.totalPayments ?? 0}</div>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50">
              <div className="text-xs text-emerald-700">Successful</div>
              <div className="font-bold text-emerald-800">{pay.successfulPayments ?? 0}</div>
            </div>
            <div className="p-3 rounded-lg bg-amber-50">
              <div className="text-xs text-amber-700">Pending</div>
              <div className="font-bold text-amber-800">{pay.pendingPayments ?? 0}</div>
            </div>
            <div className="p-3 rounded-lg bg-rose-50">
              <div className="text-xs text-rose-700">Failed</div>
              <div className="font-bold text-rose-800">{pay.failedTransactions ?? 0}</div>
            </div>
            <div className="p-3 rounded-lg bg-blue-50">
              <div className="text-xs text-blue-700">Upcoming Date</div>
              <div className="font-bold text-blue-900">{pay.upcomingSalaryDate || '—'}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50">
              <div className="text-xs text-slate-500">Last Payment</div>
              <div className="font-bold text-slate-900">{pay.lastPaymentDate || '—'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Pending Actions & 7. Department-wise Payroll */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Pending Actions</h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {[
              { label: 'Payroll Awaiting Approval', val: pa.awaitingApproval ?? 0 },
              { label: 'Missing Salary Details', val: pa.missingSalaryDetails ?? 0 },
              { label: 'Bank Details Verification', val: pa.bankVerification ?? 0 },
              { label: 'Pending Reimbursements', val: pa.pendingReimbursements ?? 0 },
              { label: 'Pending Salary Payments', val: pa.pendingPayments ?? 0 },
              { label: 'Failed Bank Transactions', val: pa.failedTransactions ?? 0 },
            ].map((item) => (
              <li
                key={item.label}
                className="flex justify-between items-center py-1.5 border-b border-slate-100 last:border-0"
              >
                <span>{item.label}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${item.val > 0 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                    }`}
                >
                  {item.val}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Department-wise Payroll</h2>
          {depts.length === 0 ? (
            <p className="text-sm text-slate-500">No department data available.</p>
          ) : (
            <div className="space-y-2.5 text-sm">
              {depts.map((d) => (
                <div
                  key={d.department}
                  className="flex justify-between items-center p-2.5 rounded-lg bg-slate-50"
                >
                  <span className="font-semibold text-slate-800">
                    {d.department}{' '}
                    <span className="text-xs text-slate-500 font-normal">
                      ({d.employeeCount} emp)
                    </span>
                  </span>
                  <span className="font-bold text-blue-700">{fmt(d.totalExpense)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 8. Recent Transactions & 9. Upcoming Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Recent Transactions</h2>
          {txns.length === 0 ? (
            <p className="text-sm text-slate-500">No transactions found.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="pb-2">Employee</th>
                  <th className="pb-2">Type</th>
                  <th className="pb-2">Amount</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {txns.map((t, i) => (
                  <tr key={i} className="border-b border-slate-100 last:border-0">
                    <td className="py-2.5 font-medium text-slate-800">{t.employee}</td>
                    <td className="py-2.5 text-slate-600">{t.type}</td>
                    <td className="py-2.5 font-semibold text-slate-900">{fmt(t.amount)}</td>
                    <td className="py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${t.status === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : t.status === 'Pending'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                          }`}
                      >
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Upcoming Activities</h2>
          <ul className="space-y-2.5 text-sm text-slate-700">
            {[
              { label: 'Upcoming Salary Date', val: up.upcomingSalaryDate || '—' },
              { label: 'Payroll Processing Date', val: up.processingDate || '—' },
              { label: 'Tax Payment Due Date', val: up.taxDueDate || '—' },
              { label: 'PF / ESI Due Date', val: up.pfEsiDueDate || '—' },
              { label: 'Reimbursement Schedule', val: up.reimbursementSchedule || '—' },
            ].map((item) => (
              <li
                key={item.label}
                className="flex justify-between py-1.5 border-b border-slate-100 last:border-0"
              >
                <span className="text-slate-600">{item.label}</span>
                <span className="font-semibold text-slate-900">{item.val}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 10. Quick Actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Generate Payroll', path: '/payroll-processing', cls: 'bg-blue-600 hover:bg-blue-700 text-white' },
            { label: 'Process Salary', path: '/salary-payment', cls: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
            { label: 'Generate Payslip', path: '/payslips', cls: 'bg-indigo-600 hover:bg-indigo-700 text-white' },
            { label: 'Add Reimbursement', path: '/reimbursement', cls: 'bg-violet-600 hover:bg-violet-700 text-white' },
            { label: 'View Transactions', path: '/payroll-register', cls: 'bg-slate-800 hover:bg-slate-900 text-white' },
            { label: 'Download Payroll Report', path: '/payment-reports', cls: 'bg-amber-600 hover:bg-amber-700 text-white' },
          ].map((btn) => (
            <button
              key={btn.label}
              onClick={() => navigate(btn.path)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold shadow-sm transition-all cursor-pointer ${btn.cls}`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
