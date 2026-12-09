import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const fmt = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function PayrollProcessing() {
  const [tab, setTab] = useState<'list' | 'generate' | 'review'>('list');
  const [runs, setRuns] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [selectedRun, setSelectedRun] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [month, setMonth] = useState(() =>
    new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })
  );
  const [financialYear, setFinancialYear] = useState('');
  const [department, setDepartment] = useState('');
  const [payDate, setPayDate] = useState(() => new Date().toISOString().slice(0, 10));

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/payroll/runs`, { headers: getHeaders() });
      const data = await res.json();
      setRuns(data.runs || []);
      setSummary(data.summary || {});
    } catch {
      toast.error('Unable to load payrolls');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    fetch(`${baseUrl}/payroll/accounts-settings`, { headers: getHeaders() })
      .then((r) => r.json())
      .then((data) => {
        if (data?.settings?.financialYear) setFinancialYear(data.settings.financialYear);
      })
      .catch(() => { });
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${baseUrl}/payroll/runs`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ month, financialYear, department, payDate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message);
      toast.success('Payroll generated');
      await load();
      setTab('list');
    } catch {
      toast.error('Failed to generate payroll');
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/payroll/runs/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Payroll marked as ${status}`);
      await load();
      if (selectedRun?.id === id) {
        setSelectedRun((prev: any) => (prev ? { ...prev, status } : null));
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-950 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            Monthly Payroll Cycle
          </span>
          <h1 className="text-2xl font-bold mt-1">Payroll Processing</h1>
          <p className="text-sm text-slate-400 mt-1">
            Calculate, verify, approve &amp; disburse employee salaries
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'list', label: 'Payroll List' },
            { id: 'generate', label: '+ Generate Payroll' },
            ...(selectedRun ? [{ id: 'review', label: `Review (${selectedRun.id})` }] : []),
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${tab === t.id
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Employees', val: summary.totalEmployees ?? 0 },
          { label: 'Payrolls Generated', val: summary.payrollGenerated ?? 0 },
          { label: 'Total Gross Salary', val: fmt(summary.totalGross) },
          { label: 'Total Net Payable', val: fmt(summary.totalNet) },
          { label: 'Total Deductions', val: fmt(summary.totalDeductions) },
          { label: 'Pending Payrolls', val: summary.pendingPayroll ?? 0 },
          { label: 'Salary Paid', val: fmt(summary.salaryPaid) },
          { label: 'Failed Payments', val: summary.failedPayments ?? 0 },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {tab === 'list' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3">Payroll ID</th>
                <th className="p-3">Month / FY</th>
                <th className="p-3">Employees</th>
                <th className="p-3">Gross</th>
                <th className="p-3">Deductions</th>
                <th className="p-3">Net Salary</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    Loading payroll runs...
                  </td>
                </tr>
              ) : runs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    No payroll runs yet. Click &quot;+ Generate Payroll&quot; to start.
                  </td>
                </tr>
              ) : (
                runs.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="p-3 font-mono text-xs text-slate-500">{r.id}</td>
                    <td className="p-3 font-semibold text-slate-900">
                      {r.month} ({r.financialYear})
                    </td>
                    <td className="p-3">{r.totalEmployees}</td>
                    <td className="p-3">{fmt(r.grossSalary)}</td>
                    <td className="p-3 text-rose-600">{fmt(r.totalDeductions)}</td>
                    <td className="p-3 font-bold text-emerald-700">{fmt(r.netSalary)}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                        {r.status}
                      </span>
                    </td>
                    <td className="p-3 flex flex-wrap gap-1.5">
                      <button
                        onClick={() => {
                          setSelectedRun(r);
                          setTab('review');
                        }}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
                      >
                        Review
                      </button>
                      {r.status === 'Draft' && (
                        <button
                          onClick={() => updateStatus(r.id, 'Approved')}
                          className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {r.status === 'Approved' && (
                        <button
                          onClick={() => updateStatus(r.id, 'Paid')}
                          className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold cursor-pointer"
                        >
                          Process Pay
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'generate' && (
        <form
          onSubmit={handleGenerate}
          className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900">Generate Monthly Payroll</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Payroll Month
              </label>
              <input
                type="text"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Financial Year
              </label>
              <input
                type="text"
                value={financialYear}
                onChange={(e) => setFinancialYear(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="All"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Payroll / Payment Date
              </label>
              <input
                type="date"
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer"
          >
            Calculate &amp; Generate Payroll
          </button>
        </form>
      )}

      {tab === 'review' && selectedRun && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div>
              <h2 className="font-bold text-slate-900">
                {selectedRun.id} — {selectedRun.month}
              </h2>
              <p className="text-xs text-slate-500">
                Status: {selectedRun.status} • Net Payable: {fmt(selectedRun.netSalary)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => updateStatus(selectedRun.id, 'Approved')}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
              >
                Approve
              </button>
              <button
                onClick={() => updateStatus(selectedRun.id, 'On Hold')}
                className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold cursor-pointer"
              >
                Hold
              </button>
              <button
                onClick={() => updateStatus(selectedRun.id, 'Paid')}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                Process Salary Payment
              </button>
              <button
                onClick={() => updateStatus(selectedRun.id, 'Cancelled')}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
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
                  <th className="p-3">Net Salary</th>
                  <th className="p-3">Payment</th>
                </tr>
              </thead>
              <tbody>
                {(selectedRun.items || []).map((item: any) => (
                  <tr key={item.employeeCode} className="border-b border-slate-100">
                    <td className="p-3 font-semibold">
                      {item.fullName} ({item.employeeCode})
                    </td>
                    <td className="p-3">{item.department}</td>
                    <td className="p-3 text-xs text-slate-600">
                      {item.bankAccount} • {item.ifsc}
                    </td>
                    <td className="p-3">{fmt(item.grossSalary)}</td>
                    <td className="p-3 text-rose-600">{fmt(item.deductions)}</td>
                    <td className="p-3 font-bold text-emerald-700">{fmt(item.netSalary)}</td>
                    <td className="p-3">{item.paymentStatus}</td>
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
