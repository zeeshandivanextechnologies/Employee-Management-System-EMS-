import { useEffect, useMemo, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const baseUrl = API_BASE;

const STATUSES = ['All', 'Pending', 'Under Review', 'Approved', 'Paid', 'Rejected', 'Cancelled'];

export default function Expenses() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<'list' | 'reports'>('list');
  const [selected, setSelected] = useState<any | null>(null);
  const [manageStatus, setManageStatus] = useState('Pending');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/operations/expenses`);
      const data = await res.json();
      setExpenses(data.data || []);
    } catch {
      toast.error('Unable to load expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const sum = (s?: string) =>
      expenses
        .filter((e) => !s || e.status === s)
        .reduce((acc, e) => acc + Number(e.amount || 0), 0);
    return {
      total: sum(),
      pending: sum('Pending'),
      review: sum('Under Review'),
      approved: sum('Approved'),
      paid: sum('Paid'),
      rejected: sum('Rejected'),
    };
  }, [expenses]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return expenses.filter((e) => {
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (e.title || '').toLowerCase().includes(q) ||
        (e.claim_code || '').toLowerCase().includes(q) ||
        (e.employee_name || '').toLowerCase().includes(q)
      );
    });
  }, [expenses, search, statusFilter]);

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/operations/expenses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      if (selected?.id === id) setSelected({ ...selected, status });
      toast.success(`Expense ${status}`);
    } catch {
      toast.error('Failed to update');
    }
  };

  if (loading) {
    return <PageLoader text="Loading expenses..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Expense Management</h1>
          <p className="text-sm text-slate-500 mt-1">Verify bills, approve claims, and mark reimbursements paid.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${activeTab === 'list' ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
          >
            All Expenses
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${activeTab === 'reports' ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
          >
            Expense Reports
          </button>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total', val: `₹${stats.total.toLocaleString()}`, cls: 'text-slate-900' },
          { label: 'Pending', val: `₹${stats.pending.toLocaleString()}`, cls: 'text-amber-600' },
          { label: 'Under Review', val: `₹${stats.review.toLocaleString()}`, cls: 'text-sky-600' },
          { label: 'Approved', val: `₹${stats.approved.toLocaleString()}`, cls: 'text-emerald-600' },
          { label: 'Paid', val: `₹${stats.paid.toLocaleString()}`, cls: 'text-teal-600' },
          { label: 'Rejected', val: `₹${stats.rejected.toLocaleString()}`, cls: 'text-rose-600' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200/80 p-4">
            <p className="text-xs font-medium text-slate-500">{k.label}</p>
            <p className={`text-xl font-bold mt-1 ${k.cls}`}>{k.val}</p>
          </div>
        ))}
      </div>

      {activeTab === 'reports' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase">Reimbursement Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-500">Total Claims</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{expenses.length}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-500">Pending Reimbursement</p>
              <p className="text-xl font-bold text-amber-600 mt-1">₹{(stats.pending + stats.approved).toLocaleString()}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-500">Total Paid</p>
              <p className="text-xl font-bold text-emerald-600 mt-1">₹{stats.paid.toLocaleString()}</p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, title, employee..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              {STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading expenses...</div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No expense claims found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Claim</th>
                      <th className="py-3.5 px-4">Employee</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((ex) => (
                      <tr key={ex.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{ex.title}</div>
                          <div className="text-xs text-slate-500">{ex.claim_code} • {ex.expense_date}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">{ex.employee_name || ex.employee_code}</td>
                        <td className="py-3.5 px-4 text-slate-600">{ex.category}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">₹{ex.amount}</td>
                        <td className="py-3.5 px-4">
                          <select
                            value={ex.status}
                            onChange={(e) => updateStatus(ex.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                          >
                            {STATUSES.filter((s) => s !== 'All').map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => {
                              setSelected(ex);
                              setManageStatus(ex.status);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            <Eye size={13} /> Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-6 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selected.title}</h3>
                <p className="text-xs text-slate-500">{selected.claim_code} • {selected.employee_name}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <p className="text-slate-600">{selected.description || '—'}</p>
            <p className="text-xs text-slate-500">Category: {selected.category} • Date: {selected.expense_date} • Amount: <strong>₹{selected.amount}</strong></p>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Update Status</label>
              <select value={manageStatus} onChange={(e) => setManageStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
                {STATUSES.filter((s) => s !== 'All').map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl text-slate-600 cursor-pointer">Close</button>
              <button
                onClick={() => updateStatus(selected.id, manageStatus)}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold cursor-pointer"
              >
                Save Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
