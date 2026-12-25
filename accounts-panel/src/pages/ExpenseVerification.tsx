import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquareWarning,
  Search,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

interface ExpenseClaim {
  id: number;
  claim_code: string;
  employee_code: string;
  employee_name: string;
  title: string;
  category: string;
  amount: string | number;
  approved_amount: string | number | null;
  expense_date: string;
  description: string;
  receipt_url?: string;
  accounts_remark?: string;
  verified_by?: string;
  verified_at?: string | null;
  status: string;
  created_at?: string;
}

interface ExpenseSummary {
  pending_count: number;
  pending_amount: string | number;
  verified_today_count: number;
  flagged_count: number;
  ready_for_payout_amount: string | number;
}

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'Under Review': 'bg-blue-50 text-blue-700 border-blue-200',
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Clarification Required': 'bg-orange-50 text-orange-700 border-orange-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Paid: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function ExpenseVerification() {
  const [expenses, setExpenses] = useState<ExpenseClaim[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary>({
    pending_count: 0,
    pending_amount: 0,
    verified_today_count: 0,
    flagged_count: 0,
    ready_for_payout_amount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [selected, setSelected] = useState<ExpenseClaim | null>(null);
  const [approvedAmount, setApprovedAmount] = useState('');
  const [remark, setRemark] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [listRes, sumRes] = await Promise.all([
        fetch(`${baseUrl}/operations/expenses`),
        fetch(`${baseUrl}/operations/expenses/summary`),
      ]);
      const listData = await listRes.json();
      const sumData = await sumRes.json();
      if (Array.isArray(listData?.data)) setExpenses(listData.data);
      if (sumData?.data) setSummary(sumData.data);
    } catch {
      toast.error('Unable to load expense claims');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    expenses.forEach((e) => {
      if (e.category) set.add(e.category);
    });
    return ['All', ...Array.from(set)];
  }, [expenses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((ex) => {
      if (statusFilter !== 'All' && ex.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && ex.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        ex.claim_code?.toLowerCase().includes(q) ||
        ex.employee_name?.toLowerCase().includes(q) ||
        ex.employee_code?.toLowerCase().includes(q) ||
        ex.title?.toLowerCase().includes(q)
      );
    });
  }, [expenses, search, statusFilter, categoryFilter]);

  const openVerifyModal = (claim: ExpenseClaim) => {
    setSelected(claim);
    setApprovedAmount(String(claim.approved_amount ?? claim.amount ?? ''));
    setRemark(claim.accounts_remark || '');
  };

  const hasDuplicate = (claim: ExpenseClaim) =>
    expenses.some(
      (e) =>
        e.id !== claim.id &&
        e.employee_code === claim.employee_code &&
        Number(e.amount) === Number(claim.amount) &&
        e.expense_date === claim.expense_date
    );

  const handleAction = async (status: string) => {
    if (!selected) return;
    if ((status === 'Rejected' || status === 'Clarification Required') && !remark.trim()) {
      toast.error('Please enter a remark / reason');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/operations/expenses/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          approvedAmount: status === 'Rejected' ? 0 : Number(approvedAmount || selected.amount),
          accountsRemark: remark.trim(),
          verifiedBy: 'Accounts Team',
        }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Claim ${selected.claim_code} marked as ${status}`);
      setSelected(null);
      await loadData();
    } catch {
      toast.error('Failed to update expense claim');
    } finally {
      setSubmitting(false);
    }
  };

  const fmt = (n: string | number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Expense Verification</h1>
        <p className="text-sm text-slate-500 mt-1">
          Verify employee expense bills, approve amounts, and forward claims for payout.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Pending Verification</p>
            <p className="text-xl font-bold text-slate-900">{summary.pending_count}</p>
            <p className="text-xs text-slate-500">{fmt(summary.pending_amount)}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Verified Today</p>
            <p className="text-xl font-bold text-slate-900">{summary.verified_today_count}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Rejected / Clarification</p>
            <p className="text-xl font-bold text-slate-900">{summary.flagged_count}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <Wallet size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Ready for Payout</p>
            <p className="text-xl font-bold text-slate-900">{fmt(summary.ready_for_payout_amount)}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search claim ID, employee, or title..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white cursor-pointer"
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Under Review">Under Review</option>
          <option value="Verified">Verified</option>
          <option value="Approved">Approved</option>
          <option value="Clarification Required">Clarification Required</option>
          <option value="Rejected">Rejected</option>
          <option value="Paid">Paid</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white cursor-pointer"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Categories' : c}
            </option>
          ))}
        </select>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading expense claims...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No expense claims found.</div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase border-b border-slate-200/80">
              <tr>
                <th className="px-4 py-3">Claim ID</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Title &amp; Category</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Claimed</th>
                <th className="px-4 py-3 text-right">Approved</th>
                <th className="px-4 py-3">Receipt</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((ex) => (
                <tr key={ex.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                    {ex.claim_code}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{ex.employee_name || '—'}</div>
                    <div className="text-xs text-slate-500">{ex.employee_code}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{ex.title}</div>
                    <div className="text-xs text-slate-500">{ex.category}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{ex.expense_date || '—'}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 whitespace-nowrap">
                    {fmt(ex.amount)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700 whitespace-nowrap">
                    {ex.approved_amount !== null && ex.approved_amount !== undefined
                      ? fmt(ex.approved_amount)
                      : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {ex.receipt_url ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <FileText size={13} /> Attached
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Missing</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full border text-xs font-semibold ${
                        STATUS_STYLES[ex.status] || 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {ex.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openVerifyModal(ex)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      Verify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Verification Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Verify Claim {selected.claim_code}
                </h3>
                <p className="text-xs text-slate-500">
                  {selected.employee_name || selected.employee_code} ({selected.employee_code})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {hasDuplicate(selected) && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                <AlertTriangle size={15} className="shrink-0" />
                Possible duplicate claim detected (same employee, amount, and date).
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 rounded-xl p-4 border border-slate-200/70">
              <div>
                <p className="text-xs text-slate-500">Title</p>
                <p className="font-semibold text-slate-900">{selected.title}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Category</p>
                <p className="font-semibold text-slate-900">{selected.category}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Expense Date</p>
                <p className="font-medium text-slate-800">{selected.expense_date || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Claimed Amount</p>
                <p className="font-bold text-slate-900">{fmt(selected.amount)}</p>
              </div>
              {selected.description && (
                <div className="col-span-2">
                  <p className="text-xs text-slate-500">Description</p>
                  <p className="text-slate-700">{selected.description}</p>
                </div>
              )}
              {selected.receipt_url && (
                <div className="col-span-2">
                  <p className="text-xs text-slate-500 mb-1">Receipt</p>
                  <a
                    href={selected.receipt_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    <FileText size={14} /> Open attached receipt
                  </a>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Approved Amount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={approvedAmount}
                  onChange={(e) => setApprovedAmount(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Accounts Remark / Reason (required for Reject / Clarification)
                </label>
                <textarea
                  rows={3}
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="Enter verification note or rejection reason..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleAction('Rejected')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold cursor-pointer"
              >
                <XCircle size={14} /> Reject
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleAction('Clarification Required')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold cursor-pointer"
              >
                <MessageSquareWarning size={14} /> Need Info
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleAction('Verified')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 size={14} /> Approve &amp; Verify
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
