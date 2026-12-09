import { useEffect, useMemo, useState } from 'react';
import {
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

interface AttendanceRecord {
  id: string;
  employee_id?: string;
  employee_name?: string;
  department?: string;
  designation?: string;
  branch?: string;
  attendance_date?: string;
  date?: string;
  check_in?: string;
  check_out?: string;
  total_hours?: string;
  working_hours?: string;
  attendance_type?: string;
  approval_status?: string;
  status?: string;
  is_late?: boolean;
}

interface CorrectionRecord {
  id: string;
  employee_name?: string;
  employeeName?: string;
  department?: string;
  attendance_date?: string;
  date?: string;
  reason?: string;
  approval_status?: string;
  status?: string;
}

type TabKey = 'all' | 'corrections' | 'late_missing' | 'departments' | 'reports';

export default function Attendance() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [corrections, setCorrections] = useState<CorrectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<AttendanceRecord | null>(null);

  const loadData = async () => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const [rRes, cRes] = await Promise.all([
        fetch(`${baseUrl}/attendance/records`, { headers }),
        fetch(`${baseUrl}/attendance/corrections`, { headers }),
      ]);
      if (rRes.ok) {
        const rd = await rRes.json();
        setRecords(rd.records || rd.data || []);
      }
      if (cRes.ok) {
        const cd = await cRes.json();
        setCorrections(cd.corrections || cd.data || []);
      }
    } catch {
      toast.error('Failed to load attendance data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getDate = (r: AttendanceRecord) => (r.attendance_date || r.date || '').slice(0, 10);
  const getStatus = (r: AttendanceRecord) => (r.attendance_type || r.status || r.approval_status || 'Present').trim();

  const stats = useMemo(() => {
    const present = records.filter((r) => getStatus(r).toLowerCase() === 'present').length;
    const absent = records.filter((r) => getStatus(r).toLowerCase() === 'absent').length;
    const late = records.filter((r) => r.is_late || getStatus(r).toLowerCase() === 'late').length;
    const onLeave = records.filter((r) => getStatus(r).toLowerCase().includes('leave')).length;
    return { present, absent, late, onLeave };
  }, [records]);

  const departments = useMemo(
    () => Array.from(new Set(['All', ...records.map((r) => r.department || '').filter(Boolean)])),
    [records]
  );

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (tab === 'late_missing' && !r.is_late && r.check_in && r.check_out) return false;
      if (deptFilter !== 'All' && (r.department || '') !== deptFilter) return false;
      if (statusFilter !== 'All' && getStatus(r).toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (search && !(r.employee_name || '').toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [records, tab, deptFilter, statusFilter, search]);

  const deptBreakdown = useMemo(() => {
    const map: Record<string, { total: number; present: number }> = {};
    records.forEach((r) => {
      const d = r.department || 'General';
      if (!map[d]) map[d] = { total: 0, present: 0 };
      map[d].total += 1;
      if ((r.status || '').toLowerCase() === 'present') map[d].present += 1;
    });
    return Object.entries(map);
  }, [records]);

  const handleCorrectionAction = async (id: string, status: 'Approved' | 'Rejected') => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/attendance/corrections/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        toast.success(`Correction ${status}`);
        loadData();
      }
    } catch {
      toast.error('Failed to update correction');
    }
  };

  const handleExportCsv = () => {
    const headers = ['Employee ID', 'Employee Name', 'Department', 'Date', 'Check-In', 'Check-Out', 'Status'];
    const rows = filtered.map((r) => [
      r.employee_id || '',
      r.employee_name || '',
      r.department || '',
      r.date ? r.date.slice(0, 10) : '',
      r.check_in || '',
      r.check_out || '',
      r.status || '',
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-attendance-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Attendance report exported (CSV)');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance Management</h1>
          <p className="text-sm text-slate-500 mt-1">Monitor company-wide attendance, late arrivals, correction requests, and export reports.</p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Present', value: stats.present, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Absent', value: stats.absent, icon: <XCircle size={20} />, color: 'text-rose-600 bg-rose-50' },
          { label: 'Late Arrivals', value: stats.late, icon: <AlertTriangle size={20} />, color: 'text-amber-600 bg-amber-50' },
          { label: 'On Leave', value: stats.onLeave, icon: <Clock size={20} />, color: 'text-blue-600 bg-blue-50' },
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
          { id: 'all', label: 'All Attendance' },
          { id: 'corrections', label: `Correction Requests (${corrections.length})` },
          { id: 'late_missing', label: 'Late & Missing Punches' },
          { id: 'departments', label: 'Department-wise' },
          { id: 'reports', label: 'Attendance Reports' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(tab === 'all' || tab === 'late_missing') && (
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
            <div className="flex gap-2">
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
                {departments.map((d) => <option key={d} value={d}>{d === 'All' ? 'Dept: All' : d}</option>)}
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option value="All">Status: All</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Half Day">Half Day</option>
                <option value="Late">Late</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Check-In / Out</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading attendance...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No attendance records found.</td></tr>
                ) : (
                  filtered.map((r, idx) => (
                    <tr key={r.id || idx} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{r.employee_name || r.employee_id || 'Employee'}</div>
                        <div className="text-xs text-slate-400">{r.employee_id || ''}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{r.department || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{getDate(r) || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{r.check_in || '—'} / {r.check_out || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          getStatus(r).toLowerCase() === 'present' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {getStatus(r)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => setSelected(r)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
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
      )}

      {tab === 'corrections' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold w-12">#</th>
                <th className="px-4 py-3 font-semibold">Employee</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Reason</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {corrections.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No correction requests.</td></tr>
              ) : (
                corrections.map((c, idx) => (
                  <tr key={c.id || idx}>
                    <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{c.employee_name || c.employeeName || 'Employee'}</td>
                    <td className="px-4 py-3 text-slate-600">{(c.attendance_date || c.date || '').slice(0, 10) || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{c.reason || '—'}</td>
                    <td className="px-4 py-3"><span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700">{c.approval_status || c.status || 'Pending'}</span></td>
                    <td className="px-4 py-3 text-right space-x-1.5">
                      <button onClick={() => handleCorrectionAction(c.id, 'Approved')} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer">Approve</button>
                      <button onClick={() => handleCorrectionAction(c.id, 'Rejected')} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold cursor-pointer">Reject</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'departments' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {deptBreakdown.map(([dept, info]) => (
            <div key={dept} className="p-4 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-900">{dept}</div>
              <div className="text-xs text-slate-500 mt-1">{info.present} Present / {info.total} Total Records</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Company-wide Attendance Report</h2>
            <p className="text-xs text-slate-500 mt-1">{records.length} total attendance records.</p>
          </div>
          <button onClick={handleExportCsv} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">
            <Download size={14} /> Download CSV
          </button>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selected.employee_name || 'Employee'}</h3>
                <p className="text-slate-500">{selected.employee_id} · {selected.department || 'General'}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-50"><span className="text-slate-400 block">Date</span><strong>{getDate(selected) || '—'}</strong></div>
              <div className="p-3 rounded-xl bg-slate-50"><span className="text-slate-400 block">Status</span><strong>{getStatus(selected)}</strong></div>
              <div className="p-3 rounded-xl bg-slate-50"><span className="text-slate-400 block">Check-In</span><strong>{selected.check_in || '—'}</strong></div>
              <div className="p-3 rounded-xl bg-slate-50"><span className="text-slate-400 block">Check-Out</span><strong>{selected.check_out || '—'}</strong></div>
            </div>
            <div className="flex justify-end pt-2">
              <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl bg-violet-600 text-white font-semibold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
