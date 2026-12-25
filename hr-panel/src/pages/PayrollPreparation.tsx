import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, RefreshCw, Download, Send, PauseCircle, Eye } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface PrepRow {
  empId: string;
  name: string;
  department: string;
  workingDays: number;
  presentDays: number;
  paidLeaveDays: number;
  lopDays: number;
  payableDays: number;
  status: string;
}

const statuses = ['All', 'Ready', 'Pending Review', 'Sent to Accounts', 'On Hold'];

export default function PayrollPreparation() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<PrepRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [syncing, setSyncing] = useState(false);

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/payroll/preparation`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.records)) setRows(d.records);
      })
      .catch(() => {
        toast.error('Unable to load payroll preparation');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleSyncAttendance = async () => {
    setSyncing(true);
    try {
      const res = await fetch(`${baseUrl}/payroll/preparation/sync`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error();
      if (Array.isArray(data?.records)) setRows(data.records);
      toast.success('Attendance & approved leaves synced from PostgreSQL!');
    } catch {
      toast.error('Failed to sync attendance');
    } finally {
      setSyncing(false);
    }
  };

  const handleStatus = async (row: PrepRow, nextStatus: string) => {
    try {
      const res = await fetch(`${baseUrl}/payroll/preparation/${row.empId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) =>
        prev.map((r) => (r.empId === row.empId ? { ...r, status: nextStatus } : r))
      );
      toast.success(`${row.name} marked ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleExport = () => {
    const headers = ['Emp ID', 'Name', 'Department', 'Working Days', 'Present', 'Paid Leave', 'LOP', 'Payable Days', 'Status'];
    const csvRows = [
      headers.join(','),
      ...filtered.map((r) =>
        [r.empId, r.name, r.department, r.workingDays, r.presentDays, r.paidLeaveDays, r.lopDays, r.payableDays, r.status].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payroll_preparation.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Payroll preparation exported');
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  if (loading) {
    return <PageLoader text="Loading payroll preparation..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payroll Preparation</h1>
          <p className="text-sm text-slate-500 mt-1">
            Sync attendance, approved leaves, and LOP days before sending to Accounts.
          </p>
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
            onClick={handleSyncAttendance}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
          >
            <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Syncing...' : 'Sync Attendance'}
          </button>
        </div>
      </div>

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
              placeholder="Search employees..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Emp ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Present</th>
                <th className="py-3 px-4">Paid Leave</th>
                <th className="py-3 px-4">LOP</th>
                <th className="py-3 px-4">Payable Days</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-400">
                    No payroll records found. Click Sync Attendance.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.empId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.empId}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.name}</td>
                    <td className="py-3 px-4 text-slate-600">{row.department}</td>
                    <td className="py-3 px-4 text-slate-600">{row.presentDays}</td>
                    <td className="py-3 px-4 text-slate-600">{row.paidLeaveDays}</td>
                    <td className="py-3 px-4 text-rose-600 font-semibold">{row.lopDays}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{row.payableDays} / {row.workingDays}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.status === 'Ready' || row.status === 'Sent to Accounts'
                          ? 'bg-emerald-50 text-emerald-700'
                          : row.status === 'On Hold'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/employee-profile/${row.empId}`)} title="View Profile" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer">
                          <Eye size={15} />
                        </button>
                        <button onClick={() => handleStatus(row, 'Sent to Accounts')} title="Send to Accounts" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer">
                          <Send size={15} />
                        </button>
                        <button onClick={() => handleStatus(row, 'On Hold')} title="Hold Payroll" className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer">
                          <PauseCircle size={15} />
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
