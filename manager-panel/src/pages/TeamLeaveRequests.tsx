import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  Eye,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface LeaveItem {
  id: string;
  request_code?: string;
  employee_id?: string;
  employee_name?: string;
  employeeName?: string;
  leave_type?: string;
  leaveType?: string;
  from_date?: string;
  fromDate?: string;
  to_date?: string;
  toDate?: string;
  days?: number;
  reason?: string;
  status?: string;
  applied_date?: string;
  created_at?: string;
  details?: Record<string, any>;
}

type TabKey = 'all' | 'pending' | 'approved' | 'rejected' | 'calendar';

export default function TeamLeaveRequests() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [leaves, setLeaves] = useState<LeaveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selected, setSelected] = useState<LeaveItem | null>(null);
  const [remarks, setRemarks] = useState('');

  const loadLeaves = async () => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/leaves`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const d = await res.json();
        setLeaves(d.leaves || d.data || d.requests || []);
      }
    } catch {
      toast.error('Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const getName = (l: LeaveItem) => l.employee_name || l.employeeName || 'Employee';
  const getType = (l: LeaveItem) => l.leave_type || l.leaveType || 'Casual';
  const getFrom = (l: LeaveItem) => (l.from_date || l.fromDate || '').slice(0, 10);
  const getTo = (l: LeaveItem) => (l.to_date || l.toDate || '').slice(0, 10);
  const getStatus = (l: LeaveItem) => (l.status || 'Pending').trim();

  const stats = useMemo(() => {
    const total = leaves.length;
    const pending = leaves.filter((l) => getStatus(l).toLowerCase().includes('pending')).length;
    const approved = leaves.filter((l) => getStatus(l).toLowerCase().includes('approv')).length;
    const rejected = leaves.filter((l) => getStatus(l).toLowerCase().includes('reject')).length;
    return { total, pending, approved, rejected };
  }, [leaves]);

  const filtered = useMemo(() => {
    return leaves.filter((l) => {
      const st = getStatus(l).toLowerCase();
      if (tab === 'pending' && !st.includes('pending')) return false;
      if (tab === 'approved' && !st.includes('approv')) return false;
      if (tab === 'rejected' && !st.includes('reject')) return false;
      if (typeFilter !== 'All' && getType(l) !== typeFilter) return false;
      if (search && !getName(l).toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [leaves, tab, typeFilter, search]);

  const handleAction = async (id: string, status: 'Approved' | 'Rejected' | 'Forwarded to HR') => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/leaves/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status, remarks }),
      });
      if (!res.ok) {
        toast.error('Failed to update leave status');
        return;
      }
      toast.success(`Leave ${status}`);
      setSelected(null);
      setRemarks('');
      loadLeaves();
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Leave Requests</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review team leave requests, approve/reject or forward to HR, and log authorized leaves.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/team-leaves/log')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer shadow-sm"
        >
          <Plus size={16} /> Log Leave
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Requests', value: stats.total, icon: <CalendarDays size={20} />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Pending Requests', value: stats.pending, icon: <Clock size={20} />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Approved Requests', value: stats.approved, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Rejected Requests', value: stats.rejected, icon: <XCircle size={20} />, color: 'text-rose-600 bg-rose-50' },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">{c.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{String(c.value).padStart(2, '0')}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>{c.icon}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'all', label: 'All Requests' },
          { id: 'pending', label: 'Pending Requests' },
          { id: 'approved', label: 'Approved Requests' },
          { id: 'rejected', label: 'Rejected Requests' },
          { id: 'calendar', label: 'Team Leave Calendar' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab !== 'calendar' ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee name..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
              <option value="All">Leave Type: All</option>
              <option value="Casual Leave">Casual Leave</option>
              <option value="Sick Leave">Sick Leave</option>
              <option value="Earned Leave">Earned Leave</option>
              <option value="Unpaid Leave">Unpaid Leave</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Leave Type</th>
                  <th className="px-4 py-3 font-semibold">From - To</th>
                  <th className="px-4 py-3 font-semibold">Days</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading leave requests...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No leave requests found.</td></tr>
                ) : (
                  filtered.map((l, idx) => (
                    <tr key={l.id || idx} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{getName(l)}</div>
                        <div className="text-xs text-slate-400">{l.request_code || l.id}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{getType(l)}</td>
                      <td className="px-4 py-3 text-slate-600">{getFrom(l)} → {getTo(l)}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{l.days || 1}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          getStatus(l).toLowerCase().includes('approv')
                            ? 'bg-emerald-50 text-emerald-700'
                            : getStatus(l).toLowerCase().includes('reject')
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {getStatus(l)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => { setSelected(l); setRemarks(''); }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-slate-900">Team Leave Calendar</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            {leaves.map((l) => (
              <div key={l.id} className="p-3.5 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-900">{getName(l)}</div>
                <div className="text-slate-500 mt-0.5">{getType(l)} · {getFrom(l)} → {getTo(l)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Leave Details & Action Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold">{getName(selected)}</h3>
                <p className="text-xs text-indigo-100 mt-1">{selected.request_code || selected.id} · {getType(selected)} · {getStatus(selected)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs bg-slate-50/50">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Request ID</span><strong className="text-slate-900 mt-0.5 block">{selected.request_code || selected.id}</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">From Date</span><strong className="text-slate-900 mt-0.5 block">{getFrom(selected) || '—'}</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">To Date</span><strong className="text-slate-900 mt-0.5 block">{getTo(selected) || '—'}</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Total Days</span><strong className="text-indigo-600 mt-0.5 block">{selected.days || selected.details?.totalDays || 1} Days</strong></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Employee &amp; Leave Info</h4>
                  {[
                    ['Employee Name', getName(selected)],
                    ['Employee ID', selected.employee_id || selected.details?.employeeId],
                    ['Department', selected.details?.department],
                    ['Leave Type', getType(selected)],
                    ['Applied Date', selected.applied_date || (selected.created_at ? selected.created_at.slice(0, 10) : '—')],
                    ['Attachment', selected.details?.attachment || 'None'],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="flex justify-between gap-3 py-1 border-b border-slate-50 last:border-0">
                      <span className="text-slate-400 shrink-0">{k}</span>
                      <span className="text-slate-800 font-semibold text-right">{v || '—'}</span>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-3">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2 mb-2">Leave Reason</h4>
                    <p className="text-slate-600 leading-relaxed">{selected.reason || 'No reason provided.'}</p>
                  </div>
                  {selected.details?.remarks && (
                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-slate-400 block mb-0.5">Existing Remarks</span>
                      <p className="text-slate-700 font-medium">{selected.details.remarks}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Manager Remarks (Optional)</label>
                <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Add remarks..." className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
              </div>
            </div>
            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex flex-wrap justify-end gap-2">
              <button onClick={() => handleAction(selected.id, 'Rejected')} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold cursor-pointer">Reject</button>
              <button onClick={() => handleAction(selected.id, 'Forwarded to HR')} className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer">Forward to HR</button>
              <button onClick={() => handleAction(selected.id, 'Approved')} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
