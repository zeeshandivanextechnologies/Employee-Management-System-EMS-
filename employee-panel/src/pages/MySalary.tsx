import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Wallet, Download, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

export default function MySalary() {
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeId = stored.employeeCode || '';
  const employeeName = stored.fullName || '';

  const [salary, setSalary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/accounts/salary-structures`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.structures || d?.data || [];
        if (Array.isArray(list)) {
          const mine = list.find(
            (s: any) =>
              s.employee_code === employeeId ||
              (employeeName && s.employee_name?.toLowerCase() === employeeName.toLowerCase())
          );
          if (mine) setSalary(mine);
        }
      })
      .catch(() => toast.error('Failed to load salary structure'))
      .finally(() => setLoading(false));
  }, [employeeId, employeeName, baseUrl]);

  const basic = Number(salary?.basic_salary || 0);
  const hra = Number(salary?.hra || 0);
  const allowances = Number(salary?.allowances || 0);
  const deductions = Number(salary?.deductions || 0);
  const net = Number(salary?.net_salary || basic + hra + allowances - deductions);
  const gross = basic + hra + allowances;

  const handleDownload = () => {
    if (!salary) {
      toast.error('No salary structure available to download');
      return;
    }
    const rows = [
      ['Component', 'Amount (INR)'],
      ['Basic Salary', basic],
      ['HRA', hra],
      ['Allowances', allowances],
      ['Gross Earnings', gross],
      ['Deductions', deductions],
      ['Net Monthly Salary', net],
      ['Annual CTC', net * 12],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Salary_Breakdown_${employeeId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Salary breakdown downloaded');
  };

  if (loading) {
    return <PageLoader text="Loading salary details..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Salary</h1>
          <p className="text-sm text-slate-500 mt-1">Monthly salary structure, earnings, and deductions.</p>
        </div>
        <button
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Download size={16} />
          Download Breakdown
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="inline-flex items-center gap-2 text-sm text-slate-500">
            <Loader2 size={18} className="animate-spin text-sky-600" /> Loading salary details...
          </div>
        </div>
      ) : !salary ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-400">
          Salary structure not configured yet for {employeeId}.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="text-xs font-semibold text-slate-400 uppercase">Net Monthly Salary</div>
              <div className="mt-2 text-2xl font-bold text-emerald-700">₹{net.toLocaleString()}</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="text-xs font-semibold text-slate-400 uppercase">Annual CTC (Est.)</div>
              <div className="mt-2 text-2xl font-bold text-slate-900">₹{(net * 12).toLocaleString()}</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="text-xs font-semibold text-slate-400 uppercase">Gross Earnings</div>
              <div className="mt-2 text-2xl font-bold text-sky-700">₹{gross.toLocaleString()}</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
              <div className="text-xs font-semibold text-slate-400 uppercase">Total Deductions</div>
              <div className="mt-2 text-2xl font-bold text-rose-600">₹{deductions.toLocaleString()}</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center gap-2">
              <Wallet size={16} className="text-sky-600" />
              <h2 className="text-sm font-bold text-slate-900">Salary Components</h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Component</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                <tr><td className="py-3 px-4 text-slate-500">1</td><td className="py-3 px-4 font-medium">Basic Salary</td><td className="py-3 px-4 text-emerald-700">Earning</td><td className="py-3 px-4 text-right font-semibold">₹{basic.toLocaleString()}</td></tr>
                <tr><td className="py-3 px-4 text-slate-500">2</td><td className="py-3 px-4 font-medium">House Rent Allowance (HRA)</td><td className="py-3 px-4 text-emerald-700">Earning</td><td className="py-3 px-4 text-right font-semibold">₹{hra.toLocaleString()}</td></tr>
                <tr><td className="py-3 px-4 text-slate-500">3</td><td className="py-3 px-4 font-medium">Special Allowances</td><td className="py-3 px-4 text-emerald-700">Earning</td><td className="py-3 px-4 text-right font-semibold">₹{allowances.toLocaleString()}</td></tr>
                <tr><td className="py-3 px-4 text-slate-500">4</td><td className="py-3 px-4 font-medium">PF / Tax / Deductions</td><td className="py-3 px-4 text-rose-600">Deduction</td><td className="py-3 px-4 text-right font-semibold text-rose-600">-₹{deductions.toLocaleString()}</td></tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
