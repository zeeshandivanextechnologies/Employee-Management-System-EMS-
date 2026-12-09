import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileWarning,
  Plus,
  Search,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface AttendanceRecord {
  id: string;
  employee_id?: string;
  employee_name?: string;
  department?: string;
  date?: string;
  check_in?: string;
  check_out?: string;
  status?: string;
  is_late?: boolean;
  early_departure?: boolean;
}

interface CorrectionRecord {
  id: string;
  employee_name?: string;
  employeeName?: string;
  date?: string;
  reason?: string;
  status?: string;
  requested_status?: string;
}

type TabKey = 'daily' | 'monthly' | 'late' | 'early' | 'missing' | 'regularization' | 'history';

export default function TeamAttendance() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [corrections, setCorrections] = useState<CorrectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('daily');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/attendance/records`, { headers }),
      fetch(`${baseUrl}/attendance/corrections`, { headers }),
    ])
      .then(async ([rRes, cRes]) => {
        if (rRes.ok) {
          const rd = await rRes.json();
          setRecords(rd.records || rd.data || []);
        }
        if (cRes.ok) {
          const cd = await cRes.json();
          setCorrections(cd.corrections || cd.data || []);
        }
      })
      .catch(() => toast.error('Failed to load attendance data'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const todayStr = new Date().toISOString().slice(0, 10);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (tab === 'daily' && r.date && !r.date.startsWith(todayStr)) return false;
      if (tab === 'late' && !r.is_late && (r.status || '').toLowerCase() !== 'late') return false;
      if (tab === 'early' && !r.early_departure) return false;
      if (tab === 'missing' && r.check_in && r.check_out) return false;
      if (search && !(r.employee_name || '').toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [records, tab, search, todayStr]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Attendance</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor team attendance, late arrivals, missing punches, and submit correction requests to HR.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/team-attendance/request-correction')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer shadow-sm"
        >
          <Plus size={16} /> Request Correction
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', value: records.length, icon: <Clock size={20} />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Present', value: records.filter((r) => (r.status || '').toLowerCase() === 'present').length, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Late / Missing', value: records.filter((r) => r.is_late || !r.check_out).length, icon: <AlertTriangle size={20} />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Correction Requests', value: corrections.length, icon: <FileWarning size={20} />, color: 'text-rose-600 bg-rose-50' },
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

      {/* 7 Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'daily', label: 'Daily Attendance' },
          { id: 'monthly', label: 'Monthly Attendance' },
          { id: 'late', label: 'Late Arrivals' },
          { id: 'early', label: 'Early Departures' },
          { id: 'missing', label: 'Missing Punches' },
          { id: 'regularization', label: `Regularization (${corrections.length})` },
          { id: 'history', label: 'Attendance History' },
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

      {tab !== 'regularization' ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <div className="relative max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee name..."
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
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Check-In</th>
                  <th className="px-4 py-3 font-semibold">Check-Out</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading attendance...</td></tr>
                ) : filteredRecords.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No attendance records found.</td></tr>
                ) : (
                  filteredRecords.map((r, idx) => (
                    <tr key={r.id || idx} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{r.employee_name || r.employee_id || 'Employee'}</td>
                      <td className="px-4 py-3 text-slate-600">{r.date ? r.date.slice(0, 10) : '-'}</td>
                      <td className="px-4 py-3 text-slate-600">{r.check_in || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{r.check_out || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          (r.status || '').toLowerCase() === 'present' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {r.status || 'Present'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold w-12">#</th>
                <th className="px-4 py-3 font-semibold">Employee</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Reason</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {corrections.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No correction requests found.</td></tr>
              ) : (
                corrections.map((c, idx) => (
                  <tr key={c.id || idx}>
                    <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{c.employee_name || c.employeeName || 'Employee'}</td>
                    <td className="px-4 py-3 text-slate-600">{c.date ? c.date.slice(0, 10) : '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{c.reason || '-'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                        {c.status || 'Pending HR'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
