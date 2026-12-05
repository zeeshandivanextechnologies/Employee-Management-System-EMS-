import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Pencil, CheckCircle2, Trash2, Loader2, XCircle } from 'lucide-react';

interface ProjectRow {
  id: string;
  projectCode: string;
  projectName: string;
  clientName: string;
  projectManager: string;
  techStack: string;
  deadline: string;
  status: string;
}

const statuses = ['All', 'Planning', 'Active', 'On Hold', 'Completed'];

export default function Projects() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ProjectRow[]>([]);
  const [timesheets, setTimesheets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/timesheets`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && Array.isArray(d.data)) setTimesheets(d.data);
      })
      .catch(() => {});

    fetch(`${baseUrl}/projects`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && Array.isArray(d.data)) setRows(d.data);
      })
      .catch(() => toast.error('Unable to load projects'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleComplete = async (row: ProjectRow) => {
    const res = await fetch(`${baseUrl}/projects/${encodeURIComponent(row.id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Completed' }),
    });
    if (res.ok) {
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: 'Completed' } : r)));
      toast.success(`${row.projectName} marked Completed`);
    }
  };

  const handleDelete = async (row: ProjectRow) => {
    if (!window.confirm(`Delete project ${row.projectName}?`)) return;
    const res = await fetch(`${baseUrl}/projects/${encodeURIComponent(row.id)}`, { method: 'DELETE' });
    if (res.ok) {
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success('Project deleted');
    }
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.projectName.toLowerCase().includes(q) ||
      r.projectCode.toLowerCase().includes(q) ||
      r.clientName.toLowerCase().includes(q) ||
      r.techStack.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500 mt-1">Manage software projects, clients, tech stack, and team allocation.</p>
        </div>
        <button
          onClick={() => navigate('/create-project')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Create Project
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
              placeholder="Search projects..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Project ID</th>
                <th className="py-3 px-4">Project Name</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Manager</th>
                <th className="py-3 px-4">Tech Stack</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-rose-600" /> Loading projects...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No projects found. Click &quot;Create Project&quot; to add one.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.projectCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.projectName}</td>
                    <td className="py-3 px-4 text-slate-600">{row.clientName}</td>
                    <td className="py-3 px-4 text-slate-600">{row.projectManager || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{row.techStack || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{row.deadline || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : row.status === 'Active'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/create-project?edit=${encodeURIComponent(row.projectCode)}`)} title="Edit" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer">
                          <Pencil size={15} />
                        </button>
                        {row.status !== 'Completed' && (
                          <button onClick={() => handleComplete(row)} title="Mark Completed" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer">
                            <CheckCircle2 size={15} />
                          </button>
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

      {/* Employee Work Logs (Timesheets) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Employee Work Logs (Timesheets)</h2>
            <p className="text-xs text-slate-500">Daily project hours and work summaries submitted from Employee Portal</p>
          </div>
          <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
            {timesheets.length} Logs
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Log ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Task / Module</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Hours</th>
                <th className="py-3 px-4">Work Summary</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading && timesheets.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-rose-600" /> Loading work logs...
                    </div>
                  </td>
                </tr>
              ) : timesheets.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400">
                    No employee work logs submitted yet.
                  </td>
                </tr>
              ) : (
                timesheets.map((ts, idx) => (
                  <tr key={ts.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{ts.timesheetCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {ts.employeeName} <span className="text-xs text-slate-400">({ts.employeeId})</span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{ts.projectName}</td>
                    <td className="py-3 px-4 text-slate-600">{ts.taskTitle}</td>
                    <td className="py-3 px-4 text-slate-600">{ts.workDate}</td>
                    <td className="py-3 px-4 font-semibold text-rose-600">{ts.hoursWorked}h</td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{ts.workSummary || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          ts.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700'
                            : ts.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {ts.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {ts.status === 'Approved' || ts.status === 'Rejected' ? (
                        <span className="text-xs font-medium text-slate-400">Processed</span>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={async () => {
                              const r = await fetch(`${baseUrl}/timesheets/${ts.id}/status`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Approved' }),
                              });
                              if (r.ok) {
                                setTimesheets((prev) => prev.map((x) => (x.id === ts.id ? { ...x, status: 'Approved' } : x)));
                                toast.success('Work log approved');
                              }
                            }}
                            title="Approve"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                          >
                            <CheckCircle2 size={15} />
                          </button>
                          <button
                            onClick={async () => {
                              const r = await fetch(`${baseUrl}/timesheets/${ts.id}/status`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Rejected' }),
                              });
                              if (r.ok) {
                                setTimesheets((prev) => prev.map((x) => (x.id === ts.id ? { ...x, status: 'Rejected' } : x)));
                                toast.success('Work log rejected');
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
