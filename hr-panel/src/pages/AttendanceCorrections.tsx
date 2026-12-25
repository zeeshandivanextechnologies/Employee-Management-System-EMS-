import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, CheckCircle2, XCircle, Pencil, Trash2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface CorrectionRow {
  id: string;
  employee_id: string;
  employee_name: string;
  attendance_date: string;
  original_check_in: string;
  corrected_check_in: string;
  correction_type: string;
  reason: string;
  approval_status: string;
}

const statuses = ['All', 'Pending', 'Approved', 'Rejected', 'Resubmitted', 'Cancelled'];

export default function AttendanceCorrections() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<CorrectionRow[]>([]);
  const [empCorrections, setEmpCorrections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/attendance/my-corrections`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.success && Array.isArray(d.data)) setEmpCorrections(d.data);
        })
        .catch(() => { }),
      fetch(`${baseUrl}/attendance/corrections`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.corrections)) setRows(d.corrections);
        })
        .catch(() => {
          toast.error('Unable to load attendance corrections');
        }),
    ]).finally(() => setLoading(false));
  }, [baseUrl]);

  const handleRowStatus = async (row: CorrectionRow, status: 'Approved' | 'Rejected') => {
    try {
      const res = await fetch(`${baseUrl}/attendance/corrections/${row.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, approval_status: status } : r))
      );
      toast.success(`${row.employee_name} correction ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (row: CorrectionRow) => {
    if (!window.confirm(`Delete correction ${row.id}?`)) return;
    try {
      const res = await fetch(`${baseUrl}/attendance/corrections/${row.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Correction ${row.id} deleted`);
    } catch {
      toast.error('Failed to delete correction');
    }
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.approval_status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  if (loading) {
    return <PageLoader text="Loading attendance corrections..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance Corrections</h1>
          <p className="text-sm text-slate-500 mt-1">Review and approve missed punch or shift correction requests.</p>
        </div>
        <button
          onClick={() => navigate('/attendance-correction')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus size={16} />
          New Correction
        </button>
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
              placeholder="Search corrections..."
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
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Orig → Corr In</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No correction requests found.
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
                    <td className="py-3 px-4 text-slate-600">{row.correction_type}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.original_check_in || '—'} → {row.corrected_check_in || '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{row.reason || '—'}</td>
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
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/attendance-correction?edit=${row.id}`)} title="View / Edit" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleRowStatus(row, 'Approved')} title="Approve" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer">
                          <CheckCircle2 size={15} />
                        </button>
                        <button onClick={() => handleRowStatus(row, 'Rejected')} title="Reject" className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer">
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

      {/* Employee Portal Correction Requests */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Employee Portal Correction Requests</h2>
            <p className="text-xs text-slate-500">Requests submitted by employees from Employee Portal</p>
          </div>
          <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
            {empCorrections.length} Requests
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Correct In / Out</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {empCorrections.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No employee portal correction requests found.
                  </td>
                </tr>
              ) : (
                empCorrections.map((c, idx) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{c.requestCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {c.employeeName} <span className="text-xs text-slate-400">({c.employeeId})</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{c.attendanceDate}</td>
                    <td className="py-3 px-4 text-slate-600">{c.correctionType}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {c.correctCheckIn || '—'} / {c.correctCheckOut || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : c.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {c.status === 'Approved' || c.status === 'Rejected' ? (
                        <span className="text-xs font-medium text-slate-400">Processed</span>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={async () => {
                              const r = await fetch(`${baseUrl}/attendance/my-corrections/${c.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Approved', hrRemarks: 'Approved by HR' }),
                              });
                              if (r.ok) {
                                setEmpCorrections((prev) =>
                                  prev.map((x) => (x.id === c.id ? { ...x, status: 'Approved' } : x))
                                );
                                toast.success('Correction approved');
                              }
                            }}
                            title="Approve"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                          >
                            <CheckCircle2 size={15} />
                          </button>
                          <button
                            onClick={async () => {
                              const r = await fetch(`${baseUrl}/attendance/my-corrections/${c.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Rejected', hrRemarks: 'Rejected by HR' }),
                              });
                              if (r.ok) {
                                setEmpCorrections((prev) =>
                                  prev.map((x) => (x.id === c.id ? { ...x, status: 'Rejected' } : x))
                                );
                                toast.success('Correction rejected');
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
