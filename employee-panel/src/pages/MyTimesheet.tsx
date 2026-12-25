import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Clock, Plus, X, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface TimesheetRow {
  id: string;
  timesheetCode: string;
  projectCode: string;
  projectName: string;
  taskTitle: string;
  workDate: string;
  hoursWorked: number;
  workSummary: string;
  status: string;
}

export default function MyTimesheet() {
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeId = stored.employeeCode || '';
  const employeeName = stored.fullName || '';

  const [rows, setRows] = useState<TimesheetRow[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [workDate, setWorkDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [projectName, setProjectName] = useState('');
  const [projectCode, setProjectCode] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [hoursWorked, setHoursWorked] = useState('8');
  const [workSummary, setWorkSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/timesheets?employeeId=${encodeURIComponent(employeeId)}`).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`${baseUrl}/projects?employeeId=${encodeURIComponent(employeeId)}`).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([tsRes, prjRes]) => {
        if (tsRes?.success && Array.isArray(tsRes.data)) setRows(tsRes.data);
        if (prjRes?.success && Array.isArray(prjRes.data)) {
          setProjects(prjRes.data);
          if (prjRes.data.length > 0 && !projectName) {
            setProjectName(prjRes.data[0].projectName);
            setProjectCode(prjRes.data[0].projectCode);
          }
        }
      })
      .catch(() => toast.error('Failed to load timesheet'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [employeeId]);

  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const totalHours = rows.reduce((sum, r) => sum + Number(r.hoursWorked || 0), 0);

  const handleLogTime = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !taskTitle.trim() || !hoursWorked) {
      toast.error('Project, Task, and Hours Worked are required');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/timesheets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId,
          employeeName,
          projectCode,
          projectName: projectName.trim(),
          taskTitle: taskTitle.trim(),
          workDate,
          hoursWorked: Number(hoursWorked),
          workSummary: workSummary.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed');
      toast.success('Work hours logged');
      setModalOpen(false);
      setTaskTitle('');
      setWorkSummary('');
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to log time');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading timesheets..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Timesheet</h1>
          <p className="text-sm text-slate-500 mt-1">
            Log daily project hours and work summaries. Total Logged: <strong className="text-sky-600">{totalHours} hrs</strong>
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Log Time
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <Clock size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Timesheet Logs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Log ID</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Task / Module</th>
                <th className="py-3 px-4">Hours</th>
                <th className="py-3 px-4">Work Summary</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading timesheets...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No timesheet logs yet. Click &quot;Log Time&quot; to add your daily work.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.timesheetCode}</td>
                    <td className="py-3 px-4 text-slate-600">{r.workDate}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{r.projectName}</td>
                    <td className="py-3 px-4 text-slate-700">{r.taskTitle}</td>
                    <td className="py-3 px-4 font-semibold text-sky-700">{r.hoursWorked}h</td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{r.workSummary || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : r.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-blue-50 text-blue-700'
                          }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Log Daily Work Time</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleLogTime} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Work Date *</label>
                  <input type="date" required value={workDate} onChange={(e) => setWorkDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Hours Worked *</label>
                  <input type="number" step="0.5" min="0.5" max="24" required value={hoursWorked} onChange={(e) => setHoursWorked(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Project *</label>
                {projects.length > 0 ? (
                  <select
                    required
                    value={projectName}
                    onChange={(e) => {
                      const name = e.target.value;
                      setProjectName(name);
                      const p = projects.find((x) => x.projectName === name);
                      setProjectCode(p?.projectCode || '');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.projectName}>
                        {p.projectName} ({p.projectCode})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input type="text" required value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Project Name" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Task / Module *</label>
                <input type="text" required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="e.g. REST API Integration" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Work Summary</label>
                <textarea rows={3} value={workSummary} onChange={(e) => setWorkSummary(e.target.value)} placeholder="Brief summary of work completed..." className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50">
                  {submitting ? 'Saving...' : 'Submit Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
