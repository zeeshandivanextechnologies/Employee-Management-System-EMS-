import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckSquare, Pencil, X, Loader2 } from 'lucide-react';

interface TaskRow {
  id: string;
  taskCode: string;
  title: string;
  projectName: string;
  priority: string;
  dueDate: string;
  status: string;
  progressNote: string;
}

const STATUSES = ['To Do', 'In Progress', 'In Review', 'Completed'];

export default function MyTasks() {
  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeId = stored.employeeCode || 'EMP001';

  const [rows, setRows] = useState<TaskRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [status, setStatus] = useState('In Progress');
  const [progressNote, setProgressNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTasks = () => {
    setLoading(true);
    fetch(`${baseUrl}/tasks?employeeId=${encodeURIComponent(employeeId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && Array.isArray(d.data)) {
          setRows(d.data);
          if (d.data.length > 0 && !selectedTaskId) {
            setSelectedTaskId(d.data[0].id);
          }
        }
      })
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTasks();
  }, [employeeId]);

  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId) {
      toast.error('Please select a task');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/tasks/${encodeURIComponent(selectedTaskId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, progressNote: progressNote.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed');
      toast.success('Task update logged');
      setModalOpen(false);
      setProgressNote('');
      loadTasks();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
          <p className="text-sm text-slate-500 mt-1">Track sprint tasks, priorities, and deadlines.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Pencil size={15} />
          Log Task Update
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <CheckSquare size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Assigned Tasks</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Task ID</th>
                <th className="py-3 px-4">Task</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Progress Note</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading tasks...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No tasks assigned yet.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.taskCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{r.title}</td>
                    <td className="py-3 px-4 text-slate-600">{r.projectName}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          r.priority === 'Critical' || r.priority === 'High'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {r.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{r.dueDate || '—'}</td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{r.progressNote || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          r.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : r.status === 'In Progress'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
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
              <h3 className="text-lg font-bold text-slate-900">Log Task Update</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Select Task *</label>
                <select
                  required
                  value={selectedTaskId}
                  onChange={(e) => setSelectedTaskId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="">Select Task</option>
                  {rows.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.taskCode} — {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Progress Note</label>
                <textarea
                  rows={3}
                  value={progressNote}
                  onChange={(e) => setProgressNote(e.target.value)}
                  placeholder="What did you complete or what is blocked?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50">
                  {submitting ? 'Updating...' : 'Save Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
