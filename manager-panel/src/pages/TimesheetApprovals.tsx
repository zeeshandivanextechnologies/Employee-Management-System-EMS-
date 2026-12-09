import { useEffect, useMemo, useState } from 'react';
import {
  Timer,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Eye,
  Download,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface TimesheetItem {
  id: string | number;
  timesheetCode?: string;
  employeeId?: string;
  employeeName?: string;
  employee_name?: string;
  projectName?: string;
  project_name?: string;
  taskName?: string;
  weekRange?: string;
  date?: string;
  totalHours?: number;
  total_hours?: number;
  overtimeHours?: number;
  submittedDate?: string;
  created_at?: string;
  remarks?: string;
  status?: string;
  details?: Record<string, any>;
}

type TabKey = 'all' | 'pending' | 'approved' | 'rejected' | 'correction' | 'report';

export default function TimesheetApprovals() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [items, setItems] = useState<TimesheetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<TimesheetItem | null>(null);
  const [remarks, setRemarks] = useState('');

  const loadTimesheets = async () => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/timesheets`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const d = await res.json();
        setItems(d.data || d.timesheets || []);
      }
    } catch {
      toast.error('Failed to load timesheets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTimesheets();
  }, []);

  const getEmp = (t: TimesheetItem) => t.employeeName || t.employee_name || 'Employee';
  const getProj = (t: TimesheetItem) => t.projectName || t.project_name || 'General';
  const getHours = (t: TimesheetItem) => Number(t.totalHours ?? t.total_hours ?? 0);
  const getStatus = (t: TimesheetItem) => (t.status || 'Pending').trim();

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter((t) => getStatus(t).toLowerCase().includes('pending')).length;
    const approved = items.filter((t) => getStatus(t).toLowerCase().includes('approv')).length;
    const rejected = items.filter((t) => getStatus(t).toLowerCase().includes('reject')).length;
    const correction = items.filter((t) => getStatus(t).toLowerCase().includes('correct')).length;
    const totalHours = items.reduce((sum, t) => sum + getHours(t), 0);
    return { total, pending, approved, rejected, correction, totalHours };
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((t) => {
      const st = getStatus(t).toLowerCase();
      if (tab === 'pending' && !st.includes('pending')) return false;
      if (tab === 'approved' && !st.includes('approv')) return false;
      if (tab === 'rejected' && !st.includes('reject')) return false;
      if (tab === 'correction' && !st.includes('correct')) return false;
      if (search && !getEmp(t).toLowerCase().includes(search.toLowerCase()) && !getProj(t).toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [items, tab, search]);

  const handleAction = async (id: string | number, status: 'Approved' | 'Rejected' | 'Correction Required') => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/timesheets/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status, remarks }),
      });
      if (!res.ok) {
        toast.error('Failed to update timesheet status');
        return;
      }
      toast.success(`Timesheet marked ${status}`);
      setSelected(null);
      setRemarks('');
      loadTimesheets();
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ stats, timesheets: items }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-timesheets-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Team hours report exported');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Timesheet Approvals</h1>
          <p className="text-sm text-slate-500 mt-1">Review weekly team timesheets, approve hours, or request corrections.</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
        >
          <Download size={16} /> Team Hours Report
        </button>
      </div>

      {/* 6 Dashboard Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Submitted', value: stats.total, icon: <Timer size={18} />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Pending Approval', value: stats.pending, icon: <Clock size={18} />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Approved', value: stats.approved, icon: <CheckCircle2 size={18} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Rejected', value: stats.rejected, icon: <XCircle size={18} />, color: 'text-rose-600 bg-rose-50' },
          { label: 'Correction Req.', value: stats.correction, icon: <AlertTriangle size={18} />, color: 'text-orange-600 bg-orange-50' },
          { label: 'Total Team Hrs', value: `${stats.totalHours}h`, icon: <Timer size={18} />, color: 'text-violet-600 bg-violet-50' },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase">{c.label}</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{c.value}</p>
            </div>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.color}`}>{c.icon}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'all', label: 'All Timesheets' },
          { id: 'pending', label: 'Pending Approvals' },
          { id: 'approved', label: 'Approved Timesheets' },
          { id: 'rejected', label: 'Rejected Timesheets' },
          { id: 'correction', label: 'Correction Requests' },
          { id: 'report', label: 'Team Hours Report' },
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

      {tab === 'report' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-900">Team Hours Summary Report</h2>
            <p className="text-xs text-slate-500 mt-1">{stats.total} timesheets · {stats.totalHours} total logged hours.</p>
          </div>
          <button onClick={handleExport} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer">
            <Download size={14} /> Export JSON Report
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <div className="relative max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee or project..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Project</th>
                  <th className="px-4 py-3 font-semibold">Week / Date</th>
                  <th className="px-4 py-3 font-semibold">Total Hours</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading timesheets...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No timesheets found.</td></tr>
                ) : (
                  filtered.map((t, idx) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{getEmp(t)}</div>
                        <div className="text-xs text-slate-400">{t.timesheetCode || t.id}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{getProj(t)}</td>
                      <td className="px-4 py-3 text-slate-600">{t.weekRange || t.date || '-'}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{getHours(t)} Hrs</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          getStatus(t).toLowerCase().includes('approv')
                            ? 'bg-emerald-50 text-emerald-700'
                            : getStatus(t).toLowerCase().includes('reject')
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}>
                          {getStatus(t)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => { setSelected(t); setRemarks(''); }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye size={14} /> Review
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Review Timesheet Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold">{getEmp(selected)}</h3>
                <p className="text-xs text-indigo-100 mt-1">{selected.timesheetCode || selected.id} · {getProj(selected)} · {getStatus(selected)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs bg-slate-50/50">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Week / Date</span><strong className="text-slate-900">{selected.weekRange || selected.date || '—'}</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Total Hours</span><strong className="text-indigo-600">{getHours(selected)} Hrs</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Overtime</span><strong className="text-slate-900">{selected.overtimeHours || 0} Hrs</strong></div>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-1">
                <h4 className="font-bold text-slate-900 text-sm">Task &amp; Employee Remarks</h4>
                <p className="text-slate-600">{selected.taskName || selected.details?.taskName || 'General Project Work'}</p>
                <p className="text-slate-500 pt-1">{selected.remarks || selected.details?.remarks || 'No remarks provided.'}</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Manager Remarks (Optional)</label>
                <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Add review comments..." className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white" />
              </div>
            </div>
            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex flex-wrap justify-end gap-2">
              <button onClick={() => handleAction(selected.id, 'Rejected')} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold cursor-pointer">Reject</button>
              <button onClick={() => handleAction(selected.id, 'Correction Required')} className="px-3.5 py-2 rounded-xl bg-amber-50 text-amber-700 text-xs font-semibold cursor-pointer">Request Correction</button>
              <button onClick={() => handleAction(selected.id, 'Approved')} className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
