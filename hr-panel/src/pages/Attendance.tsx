import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Download, Pencil, CheckCircle2, XCircle, Trash2, AlertTriangle, Clock4, UserX } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface AttendanceRow {
  id: string;
  employee_id: string;
  employee_name: string;
  department: string;
  attendance_date: string;
  check_in: string;
  check_out: string;
  selfie?: string;
  selfie_url?: string;
  selfieUrl?: string;
  attendance_type: string;
  work_mode: string;
  total_hours: string;
  approval_status: string;
}

const statuses = ['All', 'Pending', 'Approved', 'Rejected'];

export default function Attendance() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/attendance/records`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.records)) setRows(d.records);
      })
      .catch(() => {
        toast.error('Unable to load attendance records');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleStatus = async (row: AttendanceRow, nextStatus: string) => {
    try {
      const res = await fetch(`${baseUrl}/attendance/records/${row.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, approval_status: nextStatus } : r))
      );
      toast.success(`${row.employee_name} attendance ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (row: AttendanceRow) => {
    if (!window.confirm(`Delete attendance ${row.id}?`)) return;
    try {
      const res = await fetch(`${baseUrl}/attendance/records/${row.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Attendance ${row.id} deleted`);
    } catch {
      toast.error('Failed to delete attendance');
    }
  };

  const handleExport = () => {
    const headers = ['ID', 'Employee ID', 'Name', 'Department', 'Date', 'Check In', 'Check Out', 'Hours', 'Type', 'Mode', 'Status'];
    const csvRows = [
      headers.join(','),
      ...filtered.map((r) =>
        [
          r.id,
          r.employee_id,
          r.employee_name,
          r.department,
          String(r.attendance_date).slice(0, 10),
          r.check_in,
          r.check_out,
          r.total_hours,
          r.attendance_type,
          r.work_mode,
          r.approval_status,
        ].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'attendance_report.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Attendance report exported');
  };

  const alerts = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const todayRows = rows.filter((r) => String(r.attendance_date || '').slice(0, 10) === today);
    const absentToday = todayRows.filter((r) =>
      String(r.attendance_type || '').toLowerCase().includes('absent')
    );
    const lateToday = todayRows.filter((r) => {
      const type = String(r.attendance_type || '').toLowerCase();
      if (type.includes('late')) return true;
      const cin = String(r.check_in || '').trim();
      return /^\d{2}:\d{2}/.test(cin) && cin.slice(0, 5) > '09:30';
    });

    const byEmp: Record<string, AttendanceRow[]> = {};
    rows.forEach((r) => {
      const key = r.employee_id || r.employee_name;
      if (!key) return;
      if (!byEmp[key]) byEmp[key] = [];
      byEmp[key].push(r);
    });

    const consecutiveAlerts: { employeeId: string; name: string; department: string; days: number }[] = [];
    Object.entries(byEmp).forEach(([empId, empRows]) => {
      const sorted = [...empRows].sort((a, b) =>
        String(b.attendance_date || '').localeCompare(String(a.attendance_date || ''))
      );
      let streak = 0;
      for (const r of sorted) {
        if (String(r.attendance_type || '').toLowerCase().includes('absent')) streak++;
        else break;
      }
      if (streak >= 3) {
        consecutiveAlerts.push({
          employeeId: empId,
          name: sorted[0].employee_name || empId,
          department: sorted[0].department || '—',
          days: streak,
        });
      }
    });

    return { absentToday, lateToday, consecutiveAlerts };
  }, [rows]);

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.approval_status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  if (loading) {
    return <PageLoader text="Loading attendance records..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>
          <p className="text-sm text-slate-500 mt-1">Daily check-ins, working hours, and manual attendance approvals.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition cursor-pointer"
          >
            <Download size={16} />
            Export
          </button>
          <button
            onClick={() => navigate('/mark-attendance')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            <Plus size={16} />
            Mark Manual Attendance
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600"><UserX size={18} /></div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Absent Today</p>
            <p className="text-xl font-bold text-slate-900">{alerts.absentToday.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600"><Clock4 size={18} /></div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Late-Comers Today</p>
            <p className="text-xl font-bold text-slate-900">{alerts.lateToday.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-50 text-red-600"><AlertTriangle size={18} /></div>
          <div>
            <p className="text-xs font-semibold text-slate-500">3+ Days Absent Alerts</p>
            <p className="text-xl font-bold text-slate-900">{alerts.consecutiveAlerts.length}</p>
          </div>
        </div>
      </div>

      {alerts.consecutiveAlerts.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
            <AlertTriangle size={16} />
            Auto-Absent Alert: Employees absent for 3+ consecutive days
          </div>
          <div className="flex flex-wrap gap-2">
            {alerts.consecutiveAlerts.map((a) => (
              <span
                key={a.employeeId}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-rose-200 text-xs font-semibold text-rose-700"
              >
                {a.name} ({a.employeeId}) — {a.days} days
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${statusFilter === s ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search attendance..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Att ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">In / Out</th>
                <th className="py-3 px-4">Hours</th>
                <th className="py-3 px-4">Type &amp; Mode</th>
                <th className="py-3 px-4">Approval</th>
                <th className="py-3 px-4">Selfie</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No attendance records found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {row.employee_name} {row.employee_id ? `(${row.employee_id})` : ''}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.attendance_date ? String(row.attendance_date).slice(0, 10) : '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.check_in || '—'} / {row.check_out || '—'}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.total_hours || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.attendance_type} ({row.work_mode || 'Office'})
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.approval_status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : row.approval_status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {row.approval_status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {(() => {
                        const img = row.selfie || row.selfie_url || row.selfieUrl;
                        return img ? (
                          <button
                            type="button"
                            onClick={() => window.open(img, '_blank')}
                            title="View Check-In Selfie"
                            className="cursor-pointer"
                          >
                            <img
                              src={img}
                              alt={row.employee_name}
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200 hover:scale-105 transition-transform"
                            />
                          </button>
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/mark-attendance?edit=${row.id}`)} title="Edit" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleStatus(row, 'Approved')} title="Approve" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer">
                          <CheckCircle2 size={15} />
                        </button>
                        <button onClick={() => handleStatus(row, 'Rejected')} title="Reject" className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer">
                          <XCircle size={15} />
                        </button>
                        <button onClick={() => handleDelete(row)} title="Delete" className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
