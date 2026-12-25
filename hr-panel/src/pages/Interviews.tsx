import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Pencil, XCircle, Trash2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface InterviewRow {
  id: string;
  candidate_name: string;
  job_position: string;
  interview_round: string;
  interview_date: string;
  interview_time: string;
  interview_mode: string;
  interviewer_name: string;
  status: string;
}

const statuses = ['All', 'Scheduled', 'Rescheduled', 'Cancelled'];

export default function Interviews() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<InterviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/recruitment/interviews`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.interviews)) setRows(d.interviews);
      })
      .catch(() => {
        toast.error('Unable to load interviews');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleCancel = async (row: InterviewRow) => {
    try {
      const res = await fetch(`${baseUrl}/recruitment/interviews/${row.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: 'Cancelled' } : r)));
      toast.success(`Interview ${row.id} cancelled`);
    } catch {
      toast.error('Failed to cancel interview');
    }
  };

  const handleDelete = async (row: InterviewRow) => {
    if (!window.confirm(`Delete interview ${row.id}?`)) return;
    try {
      const res = await fetch(`${baseUrl}/recruitment/interviews/${row.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Interview ${row.id} deleted`);
    } catch {
      toast.error('Failed to delete interview');
    }
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  if (loading) {
    return <PageLoader text="Loading interviews..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Interviews</h1>
          <p className="text-sm text-slate-500 mt-1">Schedule, reschedule, and track interview rounds &amp; feedback.</p>
        </div>
        <button
          onClick={() => navigate('/schedule-interview')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Schedule Interview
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
              placeholder="Search interviews..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Interview ID</th>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Position</th>
                <th className="py-3 px-4">Round</th>
                <th className="py-3 px-4">Date &amp; Time</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Interviewer</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-slate-400">
                    No interviews scheduled.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.candidate_name}</td>
                    <td className="py-3 px-4 text-slate-600">{row.job_position || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{row.interview_round}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.interview_date ? String(row.interview_date).slice(0, 10) : '—'} {row.interview_time}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.interview_mode}</td>
                    <td className="py-3 px-4 text-slate-600">{row.interviewer_name || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.status === 'Scheduled'
                          ? 'bg-emerald-50 text-emerald-700'
                          : row.status === 'Rescheduled'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                          }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/schedule-interview?edit=${row.id}`)}
                          title="Edit / Reschedule / Feedback"
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleCancel(row)}
                          title="Cancel Interview"
                          className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer"
                        >
                          <XCircle size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          title="Delete Interview"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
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
