import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const fmt = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const CHECKLIST_ITEMS = [
  'Employee details verified',
  'Salary structure verified',
  'Attendance data verified',
  'Leave deductions verified',
  'Allowances verified',
  'Bonus and incentives verified',
  'Tax and PF deductions verified',
  'Bank details verified',
  'Net salary calculation verified',
];

export default function PayrollVerification() {
  const [runs, setRuns] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadRuns = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/payroll/runs`, { headers: getHeaders() });
      const data = await res.json();
      setRuns(data.runs || []);
    } catch {
      toast.error('Unable to load payrolls for verification');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRuns();
  }, []);

  const handleDecision = async (status: string) => {
    if (!selected) return;
    try {
      const res = await fetch(`${baseUrl}/payroll/runs/${encodeURIComponent(selected.id)}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status, remarks: remarks.trim() }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Payroll marked as ${status}`);
      setSelected(null);
      setRemarks('');
      setChecked({});
      await loadRuns();
    } catch {
      toast.error('Failed to update verification status');
    }
  };

  const pendingCount = runs.filter((r) => r.status === 'Draft' || r.status === 'Pending Verification').length;
  const verifiedCount = runs.filter((r) => r.status === 'Verified' || r.status === 'Approved' || r.status === 'Paid').length;
  const rejectedCount = runs.filter((r) => r.status === 'Rejected').length;
  const holdCount = runs.filter((r) => r.status === 'On Hold').length;
  const totalEmps = runs.reduce((s, r) => s + Number(r.totalEmployees || 0), 0);
  const netUnderVerification = runs
    .filter((r) => r.status === 'Draft' || r.status === 'Pending Verification')
    .reduce((s, r) => s + Number(r.netSalary || 0), 0);

  return (
    <div className="space-y-6">
      <div className="bg-slate-950 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            Accounts Audit &amp; Check
          </span>
          <h1 className="text-2xl font-bold mt-1">Payroll Verification</h1>
          <p className="text-sm text-slate-400 mt-1">
            Verify attendance, deductions, bank details &amp; net payable before final approval
          </p>
        </div>
        {selected ? (
          <button
            onClick={() => setSelected(null)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold cursor-pointer"
          >
            ← Back to List
          </button>
        ) : null}
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Pending Verification', val: pendingCount },
          { label: 'Verified Payroll', val: verifiedCount },
          { label: 'Rejected Payroll', val: rejectedCount },
          { label: 'On Hold Payroll', val: holdCount },
          { label: 'Total Employees', val: totalEmps },
          { label: 'Net Under Verification', val: fmt(netUnderVerification) },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {!selected ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3">Payroll ID</th>
                <th className="p-3">Month</th>
                <th className="p-3">Employees</th>
                <th className="p-3">Gross</th>
                <th className="p-3">Deductions</th>
                <th className="p-3">Net Payable</th>
                <th className="p-3">Date</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-slate-500">
                    Loading payrolls...
                  </td>
                </tr>
              ) : runs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-slate-500">
                    No payrolls available for verification.
                  </td>
                </tr>
              ) : (
                runs.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="p-3 font-mono text-xs text-slate-500">{r.id}</td>
                    <td className="p-3 font-semibold text-slate-900">{r.month}</td>
                    <td className="p-3">{r.totalEmployees}</td>
                    <td className="p-3">{fmt(r.grossSalary)}</td>
                    <td className="p-3 text-rose-600">{fmt(r.totalDeductions)}</td>
                    <td className="p-3 font-bold text-emerald-700">{fmt(r.netSalary)}</td>
                    <td className="p-3">{r.payrollDate}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                        {r.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => setSelected(r)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        View / Verify
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h2 className="font-bold text-slate-900">Verification Checklist</h2>
              <div className="space-y-2">
                {CHECKLIST_ITEMS.map((item) => (
                  <label key={item} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(checked[item])}
                      onChange={(e) => setChecked((p) => ({ ...p, [item]: e.target.checked }))}
                    />
                    {item}
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h2 className="font-bold text-slate-900">Verification Decision ({selected.id})</h2>
              <textarea
                rows={3}
                placeholder="Add verification remarks or rejection reason..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-3 text-sm"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleDecision('Verified')}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Verify Payroll
                </button>
                <button
                  onClick={() => handleDecision('On Hold')}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-white text-xs font-bold cursor-pointer"
                >
                  Hold
                </button>
                <button
                  onClick={() => handleDecision('Correction Required')}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                >
                  Send for Correction
                </button>
                <button
                  onClick={() => handleDecision('Rejected')}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Bank / IFSC</th>
                  <th className="p-3">Gross</th>
                  <th className="p-3">Deductions</th>
                  <th className="p-3">Net Payable</th>
                </tr>
              </thead>
              <tbody>
                {(selected.items || []).map((item: any) => (
                  <tr key={item.employeeCode} className="border-b border-slate-100">
                    <td className="p-3 font-semibold">{item.fullName} ({item.employeeCode})</td>
                    <td className="p-3">{item.department}</td>
                    <td className="p-3 text-xs text-slate-600">{item.bankAccount} • {item.ifsc}</td>
                    <td className="p-3">{fmt(item.grossSalary)}</td>
                    <td className="p-3 text-rose-600">{fmt(item.deductions)}</td>
                    <td className="p-3 font-bold text-emerald-700">{fmt(item.netSalary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
