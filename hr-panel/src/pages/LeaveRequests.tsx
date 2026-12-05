import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Pencil, CheckCircle2, XCircle, Trash2, Loader2 } from 'lucide-react';

interface LeaveRow {
  id: string;
  employee_code: string;
  employee_name: string;
  leave_type: string;
  from_date: string;
  to_date: string;
  total_days: number;
  reason: string;
  status: string;
}

const statuses = ['All', 'Pending', 'Approved', 'Rejected'];

export default function LeaveRequests() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<LeaveRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  useEffect(() => {
    fetch(`${baseUrl}/leaves`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.leaves)) setRows(d.leaves);
      })
      .catch(() => {
        toast.error('Unable to load leave requests');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleStatus = async (row: LeaveRow, nextStatus: 'Approved' | 'Rejected') => {
    try {
      const res = await fetch(`${baseUrl}/leaves/${row.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: nextStatus } : r)));
      toast.success(`${row.employee_name} leave ${nextStatus}`);
    } catch {
      toast.error('Failed to update leave status');
    }
  };

  const handleDelete = async (row: LeaveRow) => {
    if (!window.confirm(`Delete leave request ${row.id}?`)) return;
    try {
      const res = await fetch(`${baseUrl}/leaves/${row.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Leave ${row.id} deleted`);
    } catch {
      toast.error('Failed to delete leave');
    }
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leave Requests</h1>
          <p className="text-sm text-slate-500 mt-1">Approve, reject, or review employee leave requests.</p>
        </div>
        <button
          onClick={() => navigate('/approve-leave')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Approve Leave
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              statusFilter === s ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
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
              placeholder="Search leave requests..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Req ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Leave Type</th>
                <th className="py-3 px-4">Dates</th>
                <th className="py-3 px-4">Days</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-rose-600" /> Loading leave requests...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No leave requests found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {row.employee_name} {row.employee_code ? `(${row.employee_code})` : ''}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.leave_type}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.from_date ? String(row.from_date).slice(0, 10) : '—'} → {row.to_date ? String(row.to_date).slice(0, 10) : '—'}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.total_days || 1}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{row.reason || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : row.status === 'Rejected'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/approve-leave?edit=${row.id}`)} title="View / Edit" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer">
                          <Pencil size={15} />
                        </button>
                        {row.status !== 'Approved' && row.status !== 'Rejected' && (
                          <>
                            <button onClick={() => handleStatus(row, 'Approved')} title="Approve" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer">
                              <CheckCircle2 size={15} />
                            </button>
                            <button onClick={() => handleStatus(row, 'Rejected')} title="Reject" className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer">
                              <XCircle size={15} />
                            </button>
                          </>
                        )}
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

      {/* Employee Portal Leave Requests */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Employee Portal Leave Requests</h2>
            <p className="text-xs text-slate-500">Leave requests submitted by employees from Employee Portal</p>
          </div>
          <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
            {rows.length} Requests
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Req ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Leave Type</th>
                <th className="py-3 px-4">Dates</th>
                <th className="py-3 px-4">Days</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-rose-600" /> Loading employee portal requests...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No employee portal leave requests found.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={`emp-${r.id}`} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {r.employee_name} <span className="text-xs text-slate-400">({r.employee_code})</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{r.leave_type}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {String(r.from_date || '').slice(0, 10)} to {String(r.to_date || '').slice(0, 10)}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{r.total_days}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          r.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : r.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {r.status === 'Approved' || r.status === 'Rejected' ? (
                        <span className="text-xs font-medium text-slate-400">Processed</span>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={async () => {
                              const res = await fetch(`${baseUrl}/leaves/${r.id}/status`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Approved' }),
                              });
                              if (res.ok) {
                                setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: 'Approved' } : x)));
                                toast.success('Leave approved');
                              }
                            }}
                            title="Approve"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                          >
                            <CheckCircle2 size={15} />
                          </button>
                          <button
                            onClick={async () => {
                              const res = await fetch(`${baseUrl}/leaves/${r.id}/status`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Rejected' }),
                              });
                              if (res.ok) {
                                setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: 'Rejected' } : x)));
                                toast.success('Leave rejected');
                              }
                            }}
                            title="Reject"
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <XCircle size={15} />
                          </button>
                        </div>
                      )}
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
