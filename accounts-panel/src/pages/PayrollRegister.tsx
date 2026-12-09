import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const fmt = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function PayrollRegister() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    fetch(`${baseUrl}/payroll/runs`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json())
      .then((data) => {
        const runs: any[] = data?.runs || [];
        const flat: any[] = [];
        runs.forEach((run) => {
          (run.items || []).forEach((item: any, idx: number) => {
            flat.push({
              registerId: `REG-${run.id}-${idx + 1}`,
              payrollId: run.id,
              month: run.month,
              financialYear: run.financialYear,
              payrollDate: run.payrollDate,
              payrollStatus: run.status,
              ...item,
            });
          });
        });
        setRecords(flat);
      })
      .catch(() => toast.error('Unable to load payroll register'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return records.filter((r) => {
      const matchSearch =
        !q ||
        (r.fullName || '').toLowerCase().includes(q) ||
        (r.employeeCode || '').toLowerCase().includes(q) ||
        (r.department || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || r.paymentStatus === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [records, search, statusFilter]);

  const totalGross = records.reduce((s, r) => s + Number(r.grossSalary || 0), 0);
  const totalNet = records.reduce((s, r) => s + Number(r.netSalary || 0), 0);
  const totalDeductions = records.reduce((s, r) => s + Number(r.deductions || 0), 0);
  const salaryPaid = records
    .filter((r) => r.paymentStatus === 'Paid')
    .reduce((s, r) => s + Number(r.netSalary || 0), 0);
  const pendingSalary = totalNet - salaryPaid;
  const failedCount = records.filter((r) => r.paymentStatus === 'Failed').length;

  const exportCsv = () => {
    const header = 'Register ID,Payroll ID,Employee Code,Name,Department,Month,Gross,Deductions,Net,Status\n';
    const rows = filtered
      .map((r) =>
        [
          r.registerId,
          r.payrollId,
          r.employeeCode,
          `"${r.fullName || ''}"`,
          `"${r.department || ''}"`,
          `"${r.month || ''}"`,
          r.grossSalary,
          r.deductions,
          r.netSalary,
          r.paymentStatus,
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payroll-register-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 ">
      <div className="bg-slate-950 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            Permanent Salary Ledger
          </span>
          <h1 className="text-2xl font-bold mt-1">Payroll Register</h1>
          <p className="text-sm text-slate-400 mt-1">
            Employee-wise salary records, deductions &amp; payment audit trail
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold cursor-pointer"
        >
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', val: records.length },
          { label: 'Total Gross Salary', val: fmt(totalGross) },
          { label: 'Total Net Salary', val: fmt(totalNet) },
          { label: 'Total Deductions', val: fmt(totalDeductions) },
          { label: 'Salary Paid', val: fmt(salaryPaid) },
          { label: 'Pending Salary', val: fmt(pendingSalary) },
          { label: 'Failed Payments', val: failedCount },
          { label: 'Filtered Rows', val: filtered.length },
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
          <option value="Failed">Failed</option>
        </select>
      </div>

      {/* Register Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3">Register ID</th>
              <th className="p-3">Employee</th>
              <th className="p-3">Department</th>
              <th className="p-3">Month</th>
              <th className="p-3">Gross</th>
              <th className="p-3">Deductions</th>
              <th className="p-3">Net Salary</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="p-6 text-center text-slate-500">
                  Loading payroll register...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-6 text-center text-slate-500">
                  No payroll register records found.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.registerId} className="border-b border-slate-100">
                  <td className="p-3 font-mono text-xs text-slate-500">{r.registerId}</td>
                  <td className="p-3 font-semibold text-slate-900">
                    {r.fullName} ({r.employeeCode})
                  </td>
                  <td className="p-3">{r.department}</td>
                  <td className="p-3">{r.month}</td>
                  <td className="p-3">{fmt(r.grossSalary)}</td>
                  <td className="p-3 text-rose-600">{fmt(r.deductions)}</td>
                  <td className="p-3 font-bold text-emerald-700">{fmt(r.netSalary)}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.paymentStatus === 'Paid'
                        ? 'bg-emerald-50 text-emerald-700'
                        : r.paymentStatus === 'Failed'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                        }`}
                    >
                      {r.paymentStatus}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => setSelected(r)}
                      className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900">
                {selected.fullName} ({selected.employeeCode})
              </h3>
              <button
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>Payroll ID: <span className="font-semibold">{selected.payrollId}</span></div>
              <div>Month: <span className="font-semibold">{selected.month}</span></div>
              <div>Department: <span className="font-semibold">{selected.department}</span></div>
              <div>Pay Date: <span className="font-semibold">{selected.payrollDate}</span></div>
              <div>Gross Salary: <span className="font-semibold">{fmt(selected.grossSalary)}</span></div>
              <div>Deductions: <span className="font-semibold text-rose-600">{fmt(selected.deductions)}</span></div>
              <div>Net Salary: <span className="font-bold text-emerald-700">{fmt(selected.netSalary)}</span></div>
              <div>Payment Status: <span className="font-semibold">{selected.paymentStatus}</span></div>
              <div>Bank Account: <span className="font-semibold">{selected.bankAccount}</span></div>
              <div>IFSC: <span className="font-semibold">{selected.ifsc}</span></div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold cursor-pointer"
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
