import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { UserMinus, Plus, X, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const REASONS = [
  'Better Opportunity',
  'Higher Studies',
  'Relocation',
  'Personal / Health',
  'Role / Compensation',
  'Other',
];

export default function MyResignation() {
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeId = stored.employeeCode || '';
  const employeeName = stored.fullName || '';
  const department = stored.department || '';
  const designation = stored.designation || '';

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [noticePeriodDays, setNoticePeriodDays] = useState(60);
  const [lastWorkingDay, setLastWorkingDay] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 60);
    return d.toISOString().slice(0, 10);
  });
  const [reason, setReason] = useState('');
  const [handoverTo, setHandoverTo] = useState('');
  const [exitNotes, setExitNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadResignations = () => {
    setLoading(true);
    fetch(`${baseUrl}/resignations`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.data || [];
        if (Array.isArray(list)) {
          setRows(list.filter((r: any) => r.employeeId === employeeId));
        }
      })
      .catch(() => toast.error('Failed to load resignation requests'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadResignations();
  }, [employeeId]);

  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lastWorkingDay || !reason) {
      toast.error('Last Working Day and Reason are required');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/resignations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId,
          employeeName,
          department,
          designation,
          resignationDate: new Date().toISOString().slice(0, 10),
          lastWorkingDay,
          noticePeriodDays: Number(noticePeriodDays),
          reason,
          handoverTo: handoverTo.trim(),
          status: 'Pending Approval',
          details: { exitNotes: exitNotes.trim() },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed to submit resignation');
      toast.success('Resignation request submitted to HR');
      setModalOpen(false);
      setHandoverTo('');
      setExitNotes('');
      loadResignations();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit resignation');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading resignation details..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Resignation</h1>
          <p className="text-sm text-slate-500 mt-1">Submit a resignation request and track your notice period &amp; exit status.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Submit Resignation
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <UserMinus size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Resignation History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Resignation ID</th>
                <th className="py-3 px-4">Resignation Date</th>
                <th className="py-3 px-4">Last Working Day</th>
                <th className="py-3 px-4">Notice Period</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading resignations...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No resignation requests submitted.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.resignationCode}</td>
                    <td className="py-3 px-4 text-slate-600">{r.resignationDate}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{r.lastWorkingDay}</td>
                    <td className="py-3 px-4 text-slate-600">{r.noticePeriodDays} Days</td>
                    <td className="py-3 px-4 text-slate-600">{r.reason}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : r.status === 'Exit In Progress'
                            ? 'bg-blue-50 text-blue-700'
                            : r.status === 'Withdrawn'
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Submit Resignation</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Notice Period (Days)</label>
                  <input type="number" min={0} value={noticePeriodDays} onChange={(e) => setNoticePeriodDays(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Last Working Day *</label>
                  <input type="date" required value={lastWorkingDay} onChange={(e) => setLastWorkingDay(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Reason *</label>
                <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                  {REASONS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">KT / Handover To</label>
                <input type="text" value={handoverTo} onChange={(e) => setHandoverTo(e.target.value)} placeholder="Colleague / Lead Name" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Notes</label>
                <textarea rows={2} value={exitNotes} onChange={(e) => setExitNotes(e.target.value)} placeholder="Optional handover notes..." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit Resignation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
