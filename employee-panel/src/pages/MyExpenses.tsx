import { useEffect, useMemo, useState } from 'react';
import { Eye, Plus, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const CATEGORIES = [
  'Travel Expense',
  'Food & Meals',
  'Hotel / Accommodation',
  'Fuel / Petrol',
  'Office Supplies',
  'Internet / Mobile',
  'Client Meeting',
  'Transportation',
  'Other Expenses',
];

export default function MyExpenses() {
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const empCode = stored.employeeCode || '';
  const empName = stored.fullName || '';

  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [form, setForm] = useState({
    title: '',
    category: '',
    expenseDate: new Date().toISOString().slice(0, 10),
    amount: '',
    paymentMethod: '',
    description: '',
    receiptName: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/operations/expenses?employeeCode=${encodeURIComponent(empCode)}`);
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
    const sum = (fn: (e: any) => boolean) =>
      expenses.filter(fn).reduce((s, e) => s + Number(e.amount || 0), 0);
    return {
      total: sum(() => true),
      pending: sum((e) => e.status === 'Pending'),
      approved: sum((e) => e.status === 'Approved' || e.status === 'Paid'),
      rejected: sum((e) => e.status === 'Rejected'),
    };
  }, [expenses]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return expenses.filter((e) => {
      if (catFilter !== 'All' && e.category !== catFilter) return false;
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (e.title || '').toLowerCase().includes(q) ||
        (e.claim_code || '').toLowerCase().includes(q)
      );
    });
  }, [expenses, search, catFilter, statusFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${baseUrl}/operations/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode: empCode,
          employeeName: empName,
          title: form.title,
          category: form.category,
          amount: form.amount,
          expenseDate: form.expenseDate,
          description: `${form.description}${form.paymentMethod ? ` • Paid via ${form.paymentMethod}` : ''}${form.receiptName ? ` • Receipt: ${form.receiptName}` : ''}`,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      toast.success('Expense claim submitted');
      setModalOpen(false);
      setForm({
        title: '',
        category: 'Travel Expense',
        expenseDate: new Date().toISOString().slice(0, 10),
        amount: '',
        paymentMethod: 'UPI',
        description: '',
        receiptName: '',
      });
      load();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit claim');
    }
  };

  const handleCancel = async (id: number) => {
    try {
      const res = await fetch(`${baseUrl}/operations/expenses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      if (!res.ok) throw new Error();
      setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'Cancelled' } : e)));
      setSelected(null);
      toast.success('Expense claim cancelled');
    } catch {
      toast.error('Failed to cancel');
    }
  };

  if (loading) {
    return <PageLoader text="Loading expenses..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Expenses</h1>
          <p className="text-sm text-slate-500 mt-1">Submit expense claims and track reimbursement status.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus size={16} /> Submit Expense
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Total Expenses</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">₹{stats.total.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Pending</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">₹{stats.pending.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Approved / Paid</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">₹{stats.approved.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Rejected</p>
          <p className="text-2xl font-bold text-rose-600 mt-1">₹{stats.rejected.toLocaleString()}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, title..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
          {['All', 'Pending', 'Approved', 'Paid', 'Rejected', 'Cancelled'].map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
          ))}
        </select>
      </div>

      {/* Table */}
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
                  <th className="py-3.5 px-4">Expense ID &amp; Title</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((ex) => (
                  <tr key={ex.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{ex.title}</div>
                      <div className="text-xs text-slate-500">{ex.claim_code}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{ex.category}</td>
                    <td className="py-3.5 px-4 text-slate-600">{ex.expense_date}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">₹{ex.amount}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700">{ex.status}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button onClick={() => setSelected(ex)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                        <Eye size={13} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Submit New Expense</h2>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
              <input required placeholder="Expense Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="date" required value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200" />
                <input required type="number" placeholder="Amount (₹) *" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200" />
                <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200">
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <textarea rows={2} placeholder="Description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
              <input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setForm({ ...form, receiptName: file.name });
                }}
                className="text-xs text-slate-600"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-slate-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-sky-600 text-white font-semibold cursor-pointer">Submit Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-6 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selected.title}</h3>
                <p className="text-xs text-slate-500">{selected.claim_code} • {selected.category}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <p className="text-slate-600">{selected.description || '—'}</p>
            <p className="text-xs text-slate-500">Date: {selected.expense_date} • Amount: <strong>₹{selected.amount}</strong> • Status: <strong>{selected.status}</strong></p>
            {selected.status === 'Pending' && (
              <button onClick={() => handleCancel(selected.id)} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer">
                Cancel Pending Expense
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
