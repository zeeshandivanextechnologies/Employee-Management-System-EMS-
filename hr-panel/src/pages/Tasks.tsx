import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, CheckCircle2, Trash2, Loader2, Pencil } from 'lucide-react';

interface TaskRow {
  id: string;
  taskCode: string;
  title: string;
  projectName: string;
  assignedToId: string;
  assignedToName: string;
  priority: string;
  dueDate: string;
  status: string;
  progressNote: string;
}

const statuses = ['All', 'To Do', 'In Progress', 'In Review', 'Completed'];
const priorities = ['Low', 'Medium', 'High', 'Critical'];

export default function Tasks() {
  const navigate = useNavigate();
  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  const [rows, setRows] = useState<TaskRow[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [projectName, setProjectName] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [assignedToName, setAssignedToName] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTasks = () => {
    setLoading(true);
    fetch(`${baseUrl}/tasks`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && Array.isArray(d.data)) setRows(d.data);
      })
      .catch(() => toast.error('Unable to load tasks'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTasks();
    fetch(`${baseUrl}/employees`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.employees || d?.data || [];
        if (Array.isArray(list)) setEmployees(list);
      })
      .catch(() => {});
  }, [baseUrl]);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !projectName.trim() || !assignedToId) {
      toast.error('Title, Project, and Employee are required');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${baseUrl}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          projectName: projectName.trim(),
          assignedToId,
          assignedToName,
          priority,
          dueDate: dueDate || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed');
      toast.success('Task assigned');
      setModalOpen(false);
      setTitle('');
      setProjectName('');
      setDueDate('');
      loadTasks();
    } catch (err: any) {
      toast.error(err.message || 'Failed to assign task');
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (row: TaskRow) => {
    const res = await fetch(`${baseUrl}/tasks/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Completed' }),
    });
    if (res.ok) {
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: 'Completed' } : r)));
      toast.success(`${row.taskCode} marked Completed`);
    }
  };

  const handleDelete = async (row: TaskRow) => {
    if (!window.confirm(`Delete task ${row.title}?`)) return;
    const res = await fetch(`${baseUrl}/tasks/${row.id}`, { method: 'DELETE' });
    if (res.ok) {
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success('Task deleted');
    }
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.projectName.toLowerCase().includes(q) ||
      r.assignedToName.toLowerCase().includes(q) ||
      r.taskCode.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks &amp; Sprint Tracking</h1>
          <p className="text-sm text-slate-500 mt-1">Assign engineering tasks and track employee progress.</p>
        </div>
        <button
          onClick={() => navigate('/assign-task')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Assign Task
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
              placeholder="Search tasks..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Task ID</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Assigned To</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-rose-600" /> Loading tasks...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No tasks found. Click &quot;Assign Task&quot; to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.taskCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.title}</td>
                    <td className="py-3 px-4 text-slate-600">{row.projectName}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.assignedToName} <span className="text-xs text-slate-400">({row.assignedToId})</span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.priority === 'Critical' || row.priority === 'High'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {row.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.dueDate || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : row.status === 'In Progress'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/assign-task?edit=${encodeURIComponent(row.taskCode)}`)} title="Edit" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer">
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Assign New Task</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Task Title *</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Build Payroll Export API" className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Project Name *</label>
                <input type="text" required value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="e.g. EMS Platform" className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Assign To *</label>
                <select
                  required
                  value={assignedToId}
                  onChange={(e) => {
                    const idVal = e.target.value;
                    setAssignedToId(idVal);
                    const emp = employees.find((x) => (x.id || x.employee_id) === idVal);
                    setAssignedToName(emp?.name || idVal);
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="">Select Employee</option>
                  {employees.map((e) => {
                    const idVal = e.id || e.employee_id;
                    return (
                      <option key={idVal} value={idVal}>
                        {e.name} ({idVal})
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Priority</label>
                  <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                    {priorities.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Due Date</label>
                  <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50">
                  {saving ? 'Assigning...' : 'Assign Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
