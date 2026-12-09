import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const fmt = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function EmployeeAdvance() {
  const [tab, setTab] = useState<'list' | 'add'>('list');
  const [advances, setAdvances] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [employeeCode, setEmployeeCode] = useState('');
  const [advanceType, setAdvanceType] = useState('Salary Advance');
  const [requestedAmount, setRequestedAmount] = useState('');
  const [installments, setInstallments] = useState('3');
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
      const [advRes, empRes] = await Promise.all([
        fetch(`${baseUrl}/payroll/advances`, { headers: getHeaders() }),
        fetch(`${baseUrl}/payroll/financial-records`, { headers: getHeaders() }),
      ]);
      const advJson = await advRes.json().catch(() => ({}));
      const empJson = await empRes.json().catch(() => ({}));
      setAdvances(advJson.advances || []);
      setEmployees(empJson.records || []);
    } catch {
      toast.error('Unable to load advances');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.employeeCode === employeeCode);
    if (!emp || !requestedAmount) return;
    try {
      const res = await fetch(`${baseUrl}/payroll/advances`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          employeeCode: emp.employeeCode,
          employeeName: emp.fullName,
          department: emp.department || 'General',
          advanceType,
          requestedAmount: Number(requestedAmount),
          installments: Number(installments || 1),
          reason: reason.trim(),
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Advance request created');
      setRequestedAmount('');
      setReason('');
      await loadAll();
      setTab('list');
    } catch {
      toast.error('Failed to create advance request');
    }
  };

  const handleUpdate = async (id: string, payload: any) => {
    try {
      const res = await fetch(`${baseUrl}/payroll/advances/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error();
      toast.success('Advance updated');
      await loadAll();
    } catch {
      toast.error('Failed to update advance');
    }
  };

  const pendingCount = advances.filter((a) => a.status === 'Pending').length;
  const approvedCount = advances.filter((a) => a.status === 'Approved').length;
  const rejectedCount = advances.filter((a) => a.status === 'Rejected').length;
  const totalAmount = advances.reduce((s, a) => s + Number(a.requestedAmount || 0), 0);
  const disbursedAmt = advances
    .filter((a) => a.status === 'Paid' || a.status === 'Closed')
    .reduce((s, a) => s + Number(a.approvedAmount || 0), 0);
  const outstandingAmt = advances.reduce((s, a) => s + Number(a.outstandingBalance || 0), 0);
  const recoveredAmt = advances.reduce((s, a) => s + Number(a.recoveredAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="bg-slate-950 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            Advance &amp; Recovery
          </span>
          <h1 className="text-2xl font-bold mt-1">Employee Advance</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage advance requests, disbursements &amp; monthly salary recovery
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('list')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${tab === 'list' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-200'
              }`}
          >
            Advance List
          </button>
          <button
            onClick={() => setTab('add')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${tab === 'add' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-200'
              }`}
          >
            + New Request
          </button>
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', val: advances.length },
          { label: 'Pending Requests', val: pendingCount },
          { label: 'Approved Requests', val: approvedCount },
          { label: 'Rejected Requests', val: rejectedCount },
          { label: 'Total Advance Amount', val: fmt(totalAmount) },
          { label: 'Amount Disbursed', val: fmt(disbursedAmt) },
          { label: 'Outstanding Balance', val: fmt(outstandingAmt) },
          { label: 'Total Recovered', val: fmt(recoveredAmt) },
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
                <th className="p-3">Advance ID</th>
                <th className="p-3">Employee</th>
                <th className="p-3">Type</th>
                <th className="p-3">Requested</th>
                <th className="p-3">Monthly Recovery</th>
                <th className="p-3">Outstanding</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    Loading advances...
                  </td>
                </tr>
              ) : advances.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    No employee advance requests found.
                  </td>
                </tr>
              ) : (
                advances.map((a) => (
                  <tr key={a.id} className="border-b border-slate-100">
                    <td className="p-3 font-mono text-xs text-slate-500">{a.id}</td>
                    <td className="p-3 font-semibold text-slate-900">
                      {a.employeeName} ({a.employeeCode})
                    </td>
                    <td className="p-3">{a.advanceType}</td>
                    <td className="p-3 font-semibold">{fmt(a.requestedAmount)}</td>
                    <td className="p-3">{fmt(a.monthlyRecovery)}</td>
                    <td className="p-3 font-bold text-amber-700">{fmt(a.outstandingBalance)}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                        {a.status}
                      </span>
                    </td>
                    <td className="p-3 flex flex-wrap gap-1.5">
                      {a.status === 'Pending' && (
                        <>
                          <button
                            onClick={() => handleUpdate(a.id, { status: 'Approved' })}
                            className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleUpdate(a.id, { status: 'Rejected' })}
                            className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {a.status === 'Approved' && (
                        <button
                          onClick={() => handleUpdate(a.id, { status: 'Paid' })}
                          className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-semibold cursor-pointer"
                        >
                          Disburse
                        </button>
                      )}
                      {a.status === 'Paid' && a.outstandingBalance > 0 && (
                        <button
                          onClick={() => handleUpdate(a.id, { recordRecovery: true })}
                          className="px-2.5 py-1 rounded bg-amber-50 text-amber-700 text-xs font-semibold cursor-pointer"
                        >
                          Record Recovery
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
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900">New Employee Advance Request</h2>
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
          <select
            value={advanceType}
            onChange={(e) => setAdvanceType(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option>Salary Advance</option>
            <option>Emergency Advance</option>
            <option>Medical Advance</option>
            <option>Travel Advance</option>
          </select>
          <input
            type="number"
            placeholder="Requested Amount (INR) *"
            value={requestedAmount}
            onChange={(e) => setRequestedAmount(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="number"
            min="1"
            placeholder="Recovery Installments (Months)"
            value={installments}
            onChange={(e) => setInstallments(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Reason for advance..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-slate-300 rounded-lg p-3 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer"
          >
            Submit Advance Request
          </button>
        </form>
      )}
    </div>
  );
}
