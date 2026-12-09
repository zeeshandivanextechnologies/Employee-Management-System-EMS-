import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const fmt = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function BonusIncentives() {
  const [tab, setTab] = useState<'list' | 'add'>('list');
  const [bonuses, setBonuses] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [employeeCode, setEmployeeCode] = useState('');
  const [bonusType, setBonusType] = useState('Performance Bonus');
  const [bonusPeriod, setBonusPeriod] = useState('Monthly');
  const [amount, setAmount] = useState('');
  const [taxDeduction, setTaxDeduction] = useState('0');
  const [reason, setReason] = useState('');

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [bonRes, empRes] = await Promise.all([
        fetch(`${API_BASE}/payroll/bonuses`, { headers: getHeaders() }),
        fetch(`${API_BASE}/payroll/financial-records`, { headers: getHeaders() }),
      ]);
      const bonJson = await bonRes.json().catch(() => ({}));
      const empJson = await empRes.json().catch(() => ({}));
      setBonuses(bonJson.bonuses || []);
      setEmployees(empJson.records || []);
    } catch {
      toast.error('Unable to load bonus records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.employeeCode === employeeCode);
    if (!emp || !amount) return;
    try {
      const res = await fetch(`${API_BASE}/payroll/bonuses`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          employeeCode: emp.employeeCode,
          employeeName: emp.fullName,
          department: emp.department || 'General',
          bonusType,
          bonusPeriod,
          amount: Number(amount),
          taxDeduction: Number(taxDeduction || 0),
          reason: reason.trim(),
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Bonus record created');
      setAmount('');
      setTaxDeduction('0');
      setReason('');
      await loadAll();
      setTab('list');
    } catch {
      toast.error('Failed to create bonus');
    }
  };

  const handleStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`${API_BASE}/payroll/bonuses/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Bonus marked as ${status}`);
      await loadAll();
    } catch {
      toast.error('Failed to update bonus status');
    }
  };

  const pendingCount = bonuses.filter((b) => b.status === 'Pending').length;
  const approvedCount = bonuses.filter((b) => b.status === 'Approved').length;
  const rejectedCount = bonuses.filter((b) => b.status === 'Rejected').length;
  const totalBonusAmt = bonuses
    .filter((b) => !String(b.bonusType || '').includes('Incentive'))
    .reduce((s, b) => s + Number(b.amount || 0), 0);
  const totalIncentiveAmt = bonuses
    .filter((b) => String(b.bonusType || '').includes('Incentive'))
    .reduce((s, b) => s + Number(b.amount || 0), 0);
  const pendingPayAmt = bonuses
    .filter((b) => b.status === 'Approved')
    .reduce((s, b) => s + Number(b.netPayable ?? b.amount ?? 0), 0);
  const paidAmt = bonuses
    .filter((b) => b.status === 'Paid')
    .reduce((s, b) => s + Number(b.netPayable ?? b.amount ?? 0), 0);

  return (
    <div className="p-6 space-y-6 bg-slate-50 min-h-screen">
      <div className="bg-slate-950 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            Rewards &amp; Variable Pay
          </span>
          <h1 className="text-2xl font-bold mt-1">Bonus &amp; Incentives</h1>
          <p className="text-sm text-slate-400 mt-1">
            Performance, Project, Festival &amp; Referral bonus verification &amp; payout
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('list')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === 'list' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-200'
            }`}
          >
            Bonus List
          </button>
          <button
            onClick={() => setTab('add')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === 'add' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-200'
            }`}
          >
            + Add Bonus
          </button>
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', val: bonuses.length },
          { label: 'Pending Requests', val: pendingCount },
          { label: 'Approved Bonuses', val: approvedCount },
          { label: 'Rejected Bonuses', val: rejectedCount },
          { label: 'Total Bonus Amount', val: fmt(totalBonusAmt) },
          { label: 'Total Incentive Amount', val: fmt(totalIncentiveAmt) },
          { label: 'Pending Payments', val: fmt(pendingPayAmt) },
          { label: 'Total Paid', val: fmt(paidAmt) },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {tab === 'list' ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3">Bonus ID</th>
                <th className="p-3">Employee</th>
                <th className="p-3">Type / Period</th>
                <th className="p-3">Gross</th>
                <th className="p-3">Tax</th>
                <th className="p-3">Net Payable</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    Loading bonus records...
                  </td>
                </tr>
              ) : bonuses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    No bonus or incentive records found.
                  </td>
                </tr>
              ) : (
                bonuses.map((b) => (
                  <tr key={b.id} className="border-b border-slate-100">
                    <td className="p-3 font-mono text-xs text-slate-500">{b.id}</td>
                    <td className="p-3 font-semibold text-slate-900">
                      {b.employeeName} ({b.employeeCode})
                    </td>
                    <td className="p-3">
                      {b.bonusType} • {b.bonusPeriod || 'Monthly'}
                    </td>
                    <td className="p-3">{fmt(b.amount)}</td>
                    <td className="p-3 text-rose-600">{fmt(b.taxDeduction || 0)}</td>
                    <td className="p-3 font-bold text-emerald-700">
                      {fmt(b.netPayable ?? b.amount)}
                    </td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3 flex flex-wrap gap-1.5">
                      {b.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleStatus(b.id, 'Approved')}
                            className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleStatus(b.id, 'Rejected')}
                            className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {b.status === 'Approved' && (
                        <button
                          onClick={() => handleStatus(b.id, 'Paid')}
                          className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-semibold cursor-pointer"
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
      ) : (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900">Add Bonus / Incentive</h2>
          <select
            value={employeeCode}
            onChange={(e) => setEmployeeCode(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Select Employee...</option>
            {employees.map((emp) => (
              <option key={emp.employeeCode} value={emp.employeeCode}>
                {emp.fullName} ({emp.employeeCode})
              </option>
            ))}
          </select>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <select
              value={bonusType}
              onChange={(e) => setBonusType(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option>Performance Bonus</option>
              <option>Project Completion Bonus</option>
              <option>Festival Bonus</option>
              <option>Referral Bonus</option>
              <option>Target Achievement Incentive</option>
              <option>Sales Incentive</option>
            </select>
            <select
              value={bonusPeriod}
              onChange={(e) => setBonusPeriod(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option>Monthly</option>
              <option>Quarterly</option>
              <option>Annual</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="number"
              placeholder="Bonus Amount (INR) *"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Tax Deduction (INR)"
              value={taxDeduction}
              onChange={(e) => setTaxDeduction(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Reason / Project Reference..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-slate-300 rounded-lg p-3 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer"
          >
            Save Bonus Record
          </button>
        </form>
      )}
    </div>
  );
}
