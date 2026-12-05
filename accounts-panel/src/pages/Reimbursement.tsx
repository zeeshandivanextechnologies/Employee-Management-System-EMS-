import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function Reimbursement() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${baseUrl}/operations/expenses`)
      .then((r) => r.json())
      .then((data) => setExpenses(data.data || []))
      .catch(() => toast.error('Unable to load reimbursements'))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/operations/expenses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      toast.success(`Marked ${status}`);
    } catch {
      toast.error('Failed to update');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reimbursement &amp; Expense Verification</h1>
        <p className="text-sm text-slate-500 mt-1">Verify bills and process employee reimbursements.</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading...</div>
        ) : expenses.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No reimbursement claims found.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {expenses.map((ex) => (
              <div key={ex.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{ex.title}</p>
                  <p className="text-xs text-slate-500">{ex.employee_name || ex.employee_code} • {ex.category} • ₹{ex.amount}</p>
                </div>
                <select
                  value={ex.status}
                  onChange={(e) => updateStatus(ex.id, e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                >
                  <option value="Pending">Pending</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Paid">Paid</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
