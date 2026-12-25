import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Users, Pencil, Power, Trash2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface JobRow {
  jobId: string;
  title: string;
  dept: string;
  vacancies: string;
  type: string;
  status: string;
}

export default function Recruitment() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<JobRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/recruitment/jobs`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.jobs)) {
          setRows(
            data.jobs.map((j: {
              id: string;
              title: string;
              department: string;
              vacancies: number;
              employment_type?: string;
              work_mode?: string;
              status: string;
            }) => ({
              jobId: j.id,
              title: j.title,
              dept: j.department,
              vacancies: String(j.vacancies),
              type: `${j.employment_type || 'Full Time'} (${j.work_mode || 'On-site'})`,
              status: j.status,
            }))
          );
        }
      })
      .catch(() => {
        toast.error('Unable to load job openings');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleToggleStatus = async (job: JobRow) => {
    const nextStatus = job.status === 'Open' ? 'Closed' : 'Open';
    try {
      const res = await fetch(`${baseUrl}/recruitment/jobs/${job.jobId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) =>
        prev.map((r) => (r.jobId === job.jobId ? { ...r, status: nextStatus } : r))
      );
      toast.success(`${job.title} marked ${nextStatus}`);
    } catch {
      toast.error('Failed to update job status');
    }
  };

  const handleDelete = async (job: JobRow) => {
    if (!window.confirm(`Delete job opening ${job.title} (${job.jobId})?`)) return;
    try {
      const res = await fetch(`${baseUrl}/recruitment/jobs/${job.jobId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.jobId !== job.jobId));
      toast.success(`${job.title} deleted`);
    } catch {
      toast.error('Failed to delete job opening');
    }
  };

  const filtered = rows.filter((r) =>
    Object.values(r).some((v) => v.toLowerCase().includes(query.toLowerCase()))
  );

  if (loading) {
    return <PageLoader text="Loading job openings..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Recruitment</h1>
          <p className="text-sm text-slate-500 mt-1">Manage active job openings and hiring pipeline.</p>
        </div>
        <button
          onClick={() => navigate('/create-job')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Create Job Opening
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search job openings..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Job ID</th>
                <th className="py-3 px-4">Job Title</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Vacancies</th>
                <th className="py-3 px-4">Type &amp; Mode</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    No job openings found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.jobId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.jobId}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.title}</td>
                    <td className="py-3 px-4 text-slate-600">{row.dept}</td>
                    <td className="py-3 px-4 text-slate-600">{row.vacancies}</td>
                    <td className="py-3 px-4 text-slate-600">{row.type}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.status === 'Open'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                          }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate('/candidates')}
                          title="View Candidates"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                        >
                          <Users size={15} />
                        </button>
                        <button
                          onClick={() => navigate(`/create-job?edit=${row.jobId}`)}
                          title="Edit Job"
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(row)}
                          title={row.status === 'Open' ? 'Close Job' : 'Reopen Job'}
                          className={`p-1.5 rounded-lg cursor-pointer ${row.status === 'Open'
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-amber-600 hover:bg-amber-50'
                            }`}
                        >
                          <Power size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          title="Delete Job"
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
