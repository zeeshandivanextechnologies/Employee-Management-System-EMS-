import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  FileText,
  Receipt,
  Users,
  Wallet,
} from 'lucide-react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function Dashboard() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<any[]>([]);
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetch(`${baseUrl}/employees`).then((r) => r.json()),
      fetch(`${baseUrl}/payroll`).then((r) => r.json()),
      fetch(`${baseUrl}/operations/expenses`).then((r) => r.json()),
    ])
      .then(([eRes, pRes, exRes]) => {
        if (!active) return;
        if (eRes.status === 'fulfilled') setEmployees(eRes.value?.data || eRes.value?.employees || []);
        if (pRes.status === 'fulfilled') setPayrolls(pRes.value?.data || pRes.value?.payrolls || []);
        if (exRes.status === 'fulfilled') setExpenses(exRes.value?.data || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const activeEmps = employees.filter((e) => (e.status || 'Active') === 'Active').length;
    const totalGross = payrolls.reduce((s, p) => s + Number(p.grossSalary ?? p.grossPay ?? p.netSalary ?? 0), 0);
    const totalNet = payrolls.reduce((s, p) => s + Number(p.netSalary ?? p.netPay ?? 0), 0);
    const totalDeductions = Math.max(0, totalGross - totalNet);
    const pendingPayroll = payrolls.filter((p) => p.status === 'Pending' || p.status === 'Draft').length;
    const pendingReimbursements = expenses.filter((e) => e.status === 'Pending' || e.status === 'Approved').length;
    return {
      totalEmps: employees.length,
      activeEmps,
      totalGross,
      totalNet,
      totalDeductions,
      pendingPayroll,
      pendingReimbursements,
    };
  }, [employees, payrolls, expenses]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Accounts &amp; Payroll Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Live payroll summary, reimbursements, statutory liabilities, and salary disbursements.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/payroll-processing')}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
          >
            Process Payroll
          </button>
          <button
            onClick={() => navigate('/salary-structure')}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            Salary Structures
          </button>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Employees</span>
            <Users size={18} className="text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{stats.totalEmps}</p>
          <p className="text-xs text-emerald-600 mt-1">{stats.activeEmps} active</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Monthly Net Payroll</span>
            <Wallet size={18} className="text-sky-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">₹{stats.totalNet.toLocaleString()}</p>
          <p className="text-xs text-slate-500 mt-1">Gross: ₹{stats.totalGross.toLocaleString()}</p>
        </div>

        <div
          onClick={() => navigate('/payroll-register')}
          className="bg-white rounded-2xl border border-slate-200/80 p-5 cursor-pointer hover:border-emerald-300 transition"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Pending Payroll</span>
            <FileText size={18} className="text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">{stats.pendingPayroll}</p>
          <p className="text-xs text-slate-500 mt-1">Deductions: ₹{stats.totalDeductions.toLocaleString()}</p>
        </div>

        <div
          onClick={() => navigate('/reimbursement')}
          className="bg-white rounded-2xl border border-slate-200/80 p-5 cursor-pointer hover:border-emerald-300 transition"
        >
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Pending Reimbursements</span>
            <Receipt size={18} className="text-rose-600" />
          </div>
          <p className="text-2xl font-bold text-rose-600 mt-2">{stats.pendingReimbursements}</p>
          <p className="text-xs text-slate-500 mt-1">Expense claims awaiting payout</p>
        </div>
      </div>

      {/* Payroll Lifecycle & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CreditCard size={17} className="text-emerald-600" /> Recent Payroll Register
            </h2>
            <button
              onClick={() => navigate('/payroll-register')}
              className="text-xs font-semibold text-emerald-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowUpRight size={13} />
            </button>
          </div>
          {loading ? (
            <p className="text-xs text-slate-500">Loading payrolls...</p>
          ) : payrolls.length === 0 ? (
            <p className="text-xs text-slate-500">No payroll records yet.</p>
          ) : (
            payrolls.slice(0, 5).map((p, idx) => (
              <div key={p.id || idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{p.employeeName || p.employeeId || 'Employee'}</p>
                  <p className="text-xs text-slate-500">{p.salaryMonth || 'Monthly'} • {p.status || 'Processed'}</p>
                </div>
                <span className="font-bold text-slate-900 text-sm">₹{Number(p.netSalary ?? p.netPay ?? 0).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calendar size={17} className="text-emerald-600" /> Compliance &amp; Alerts
          </h2>
          <div className="space-y-2.5 text-sm">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center gap-3">
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
              <div>
                <p className="font-semibold text-emerald-900">PF &amp; ESI Challan Due</p>
                <p className="text-xs text-emerald-700">15th of every month • Auto-calculated from Gross</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 flex items-center gap-3">
              <AlertCircle size={18} className="text-amber-600 shrink-0" />
              <div>
                <p className="font-semibold text-amber-900">TDS Deposit &amp; Form 16</p>
                <p className="text-xs text-amber-700">7th of next month • Review TDS deduction register</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
