import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function LoanManagement() {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    employeeCode: '',
    employeeName: '',
    loanType: 'Salary Advance',
    amount: '',
    installments: '1',
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/operations/loans`);
      const data = await res.json();
      setLoans(data.data || []);
    } catch {
      toast.error('Unable to load loans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${baseUrl}/operations/loans`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) throw new Error();
      toast.success('Loan / Advance recorded');
      setModalOpen(false);
      setForm({ employeeCode: '', employeeName: '', loanType: 'Salary Advance', amount: '', installments: '1' });
      load();
    } catch {
      toast.error('Failed to save');
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/operations/loans/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setLoans((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      toast.success(`Loan ${status}`);
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Loans &amp; Salary Advances</h1>
          <p className="text-sm text-slate-500 mt-1">Manage employee advances, installments, and recovery.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus size={16} /> Add Loan / Advance
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading...</div>
        ) : loans.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No loan or advance records yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {loans.map((l) => (
              <div key={l.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{l.employee_name || l.employee_code} • {l.loan_type}</p>
                  <p className="text-xs text-slate-500">{l.loan_code} • ₹{l.amount} • {l.installments} EMIs</p>
                </div>
                <select
                  value={l.status}
                  onChange={(e) => updateStatus(l.id, e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Disbursed">Disbursed</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">New Loan / Advance</h2>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-sm">
              <input required placeholder="Employee Code" value={form.employeeCode} onChange={(e) => setForm({ ...form, employeeCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              <input placeholder="Employee Name" value={form.employeeName} onChange={(e) => setForm({ ...form, employeeName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              <select value={form.loanType} onChange={(e) => setForm({ ...form, loanType: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option value="Salary Advance">Salary Advance</option>
                <option value="Personal Loan">Personal Loan</option>
                <option value="Emergency Loan">Emergency Loan</option>
              </select>
              <input required type="number" placeholder="Amount (₹)" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              <input required type="number" placeholder="Installments (Months)" value={form.installments} onChange={(e) => setForm({ ...form, installments: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-semibold cursor-pointer">Save</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
