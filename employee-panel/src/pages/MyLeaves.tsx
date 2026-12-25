import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, X, CalendarDays, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface LeaveRow {
  id: string;
  leave_code?: string;
  employee_id?: string;
  employee_name?: string;
  leave_type: string;
  from_date: string;
  to_date: string;
  days?: number;
  total_days?: number;
  reason?: string;
  status: string;
}

const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Work From Home', 'Compensatory Off'];

export default function MyLeaves() {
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
  const department = stored.department || '—';
  const designation = stored.designation || '—';

  const [rows, setRows] = useState<LeaveRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [leaveType, setLeaveType] = useState('');
  const [fromDate, setFromDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [leaveDuration, setLeaveDuration] = useState<'Full Day' | 'Half Day'>('Full Day');
  const [halfDaySession, setHalfDaySession] = useState<'First Half' | 'Second Half'>('First Half');
  const [contactNumber, setContactNumber] = useState(stored.phone || '');
  const [supportingDoc, setSupportingDoc] = useState('');
  const [docName, setDocName] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadLeaves = () => {
    setLoading(true);
    fetch(`${baseUrl}/leaves`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.leaves || d?.data || [];
        if (Array.isArray(list)) {
          const mine = list.filter(
            (l: any) => !l.employee_id || l.employee_id === employeeId || l.employee_name === employeeName
          );
          setRows(mine);
        }
      })
      .catch(() => toast.error('Failed to load leaves'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLeaves();
  }, [employeeId]);

  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const calcDays = () => {
    if (leaveDuration === 'Half Day') return 0.5;
    const start = new Date(fromDate);
    const end = new Date(toDate);
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 1;
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromDate || !toDate) {
      toast.error('From Date and To Date are required');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/leaves`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId,
          employeeName,
          department,
          designation,
          leaveType,
          fromDate,
          toDate,
          leaveDuration,
          halfDaySession: leaveDuration === 'Half Day' ? halfDaySession : '',
          days: calcDays(),
          contactNumber: contactNumber.trim(),
          supportingDoc,
          reason: reason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || data?.error || 'Failed to apply leave');
      toast.success('Leave request submitted to HR');
      setModalOpen(false);
      setReason('');
      setSupportingDoc('');
      setDocName('');
      loadLeaves();
    } catch (err: any) {
      toast.error(err.message || 'Failed to apply leave');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading leaves..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Leaves</h1>
          <p className="text-sm text-slate-500 mt-1">Track your leave history and apply for new leaves.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Apply Leave
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <CalendarDays size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Leave History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Req ID</th>
                <th className="py-3 px-4">Leave Type</th>
                <th className="py-3 px-4">Dates</th>
                <th className="py-3 px-4">Days</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading leaves...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No leave requests found. Click &quot;Apply Leave&quot; to submit one.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.id || idx} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.leave_code || r.id}</td>
                    <td className="py-3 px-4 text-slate-700">{r.leave_type}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {String(r.from_date || '').slice(0, 10)} to {String(r.to_date || '').slice(0, 10)}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{r.total_days ?? r.days ?? '—'}</td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{r.reason || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : r.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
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
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Apply Leave</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleApply} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                <div><span className="text-slate-400 block">Employee ID</span><span className="font-semibold text-slate-800">{employeeId}</span></div>
                <div><span className="text-slate-400 block">Employee Name</span><span className="font-semibold text-slate-800">{employeeName}</span></div>
                <div><span className="text-slate-400 block">Department</span><span className="font-semibold text-slate-800">{department}</span></div>
                <div><span className="text-slate-400 block">Designation</span><span className="font-semibold text-slate-800">{designation}</span></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Leave Type</label>
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {LEAVE_TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Leave Duration</label>
                  <select
                    value={leaveDuration}
                    onChange={(e) => setLeaveDuration(e.target.value as 'Full Day' | 'Half Day')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="Full Day">Full Day</option>
                    <option value="Half Day">Half Day</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">From Date *</label>
                  <input type="date" required value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">To Date *</label>
                  <input type="date" required value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                {leaveDuration === 'Half Day' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Half Day Session</label>
                    <select
                      value={halfDaySession}
                      onChange={(e) => setHalfDaySession(e.target.value as 'First Half' | 'Second Half')}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="First Half">First Half</option>
                      <option value="Second Half">Second Half</option>
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Total Leave Days</label>
                  <input type="text" readOnly value={`${calcDays()} Day(s)`} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-slate-50 text-slate-700 font-semibold" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Contact Number During Leave</label>
                <input
                  type="text"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Reason for Leave</label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason for leave..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Supporting Document (Optional)</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setDocName(file.name);
                    const reader = new FileReader();
                    reader.onload = () => setSupportingDoc(String(reader.result || ''));
                    reader.readAsDataURL(file);
                  }}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700"
                />
                {docName && <div className="text-[11px] text-emerald-600 mt-1">Selected: {docName}</div>}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit Leave Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
