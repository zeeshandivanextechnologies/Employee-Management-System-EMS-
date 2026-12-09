import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const fmt = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function PayslipPage() {
  const [payslips, setPayslips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [preview, setPreview] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    fetch(`${baseUrl}/payroll/runs`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json())
      .then((data) => {
        const runs: any[] = data?.runs || [];
        const list: any[] = [];
        runs
          .filter((r) => r.status === 'Approved' || r.status === 'Paid')
          .forEach((run) => {
            (run.items || []).forEach((item: any, idx: number) => {
              const basic = Math.round(Number(item.grossSalary || 0) * 0.6);
              const hra = Math.round(Number(item.grossSalary || 0) * 0.25);
              const special = Math.max(0, Number(item.grossSalary || 0) - basic - hra);
              list.push({
                payslipId: `PSL-${run.id}-${idx + 1}`,
                payrollId: run.id,
                month: run.month,
                financialYear: run.financialYear,
                generatedDate: run.payrollDate,
                basic,
                hra,
                special,
                ...item,
              });
            });
          });
        setPayslips(list);
      })
      .catch(() => toast.error('Unable to load payslips'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return payslips.filter((p) => {
      const matchSearch =
        !q ||
        (p.fullName || '').toLowerCase().includes(q) ||
        (p.employeeCode || '').toLowerCase().includes(q) ||
        (p.department || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || p.paymentStatus === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [payslips, search, statusFilter]);

  const paidCount = payslips.filter((p) => p.paymentStatus === 'Paid').length;
  const pendingCount = payslips.length - paidCount;

  return (
    <div className=" space-y-6">
      <div className="bg-slate-950 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            Approved Payroll Slips
          </span>
          <h1 className="text-2xl font-bold mt-1">Payslip Management</h1>
          <p className="text-sm text-slate-400 mt-1">
            View, preview &amp; download payslips generated from approved payroll runs
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Payslips', val: payslips.length },
          { label: 'Paid Slips', val: paidCount },
          { label: 'Pending Payment', val: pendingCount },
          { label: 'Filtered Slips', val: filtered.length },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 shadow-sm">
        <input
          type="text"
          placeholder="Search employee name, ID or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="All">All Payment Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Payslip Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3">Payslip ID</th>
              <th className="p-3">Employee</th>
              <th className="p-3">Department</th>
              <th className="p-3">Month</th>
              <th className="p-3">Gross</th>
              <th className="p-3">Deductions</th>
              <th className="p-3">Net Salary</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="p-6 text-center text-slate-500">
                  Loading payslips...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-6 text-center text-slate-500">
                  No payslips available. Approve a payroll run in Payroll Processing first.
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.payslipId} className="border-b border-slate-100">
                  <td className="p-3 font-mono text-xs text-slate-500">{p.payslipId}</td>
                  <td className="p-3 font-semibold text-slate-900">
                    {p.fullName} ({p.employeeCode})
                  </td>
                  <td className="p-3">{p.department}</td>
                  <td className="p-3">{p.month}</td>
                  <td className="p-3">{fmt(p.grossSalary)}</td>
                  <td className="p-3 text-rose-600">{fmt(p.deductions)}</td>
                  <td className="p-3 font-bold text-emerald-700">{fmt(p.netSalary)}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${p.paymentStatus === 'Paid'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                        }`}
                    >
                      {p.paymentStatus}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => setPreview(p)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      Preview / PDF
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Payslip Preview Modal */}
      {preview ? (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-xl">
            <div className="flex justify-between items-start border-b pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Salary Slip — {preview.month}
                </h2>
                <p className="text-xs text-slate-500">
                  {preview.payslipId} • Payroll: {preview.payrollId}
                </p>
              </div>
              <button
                onClick={() => setPreview(null)}
                className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-4 rounded-xl">
              <div>Employee: <span className="font-semibold">{preview.fullName}</span></div>
              <div>Employee ID: <span className="font-semibold">{preview.employeeCode}</span></div>
              <div>Department: <span className="font-semibold">{preview.department}</span></div>
              <div>Payment Status: <span className="font-semibold">{preview.paymentStatus}</span></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="border border-slate-200 rounded-xl p-4 space-y-2">
                <h4 className="font-bold text-slate-900 border-b pb-1">Earnings</h4>
                <div className="flex justify-between"><span>Basic Salary</span><span>{fmt(preview.basic)}</span></div>
                <div className="flex justify-between"><span>HRA</span><span>{fmt(preview.hra)}</span></div>
                <div className="flex justify-between"><span>Special Allowance</span><span>{fmt(preview.special)}</span></div>
                <div className="flex justify-between font-bold border-t pt-1">
                  <span>Gross Salary</span><span>{fmt(preview.grossSalary)}</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 space-y-2">
                <h4 className="font-bold text-slate-900 border-b pb-1">Deductions</h4>
                <div className="flex justify-between"><span>PF / Tax / Statutory</span><span>{fmt(preview.deductions)}</span></div>
                <div className="flex justify-between font-bold text-rose-600 border-t pt-1">
                  <span>Total Deductions</span><span>{fmt(preview.deductions)}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 text-white rounded-xl p-4 flex justify-between items-center">
              <span className="text-sm font-medium text-slate-300">Net Payable Salary</span>
              <span className="text-xl font-bold text-emerald-400">{fmt(preview.netSalary)}</span>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold cursor-pointer"
              >
                Print / Save PDF
              </button>
              <button
                onClick={() => setPreview(null)}
                className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
