import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface TaskItem {
  id: number | string;
  taskCode?: string;
  title: string;
  projectName?: string;
  assignedToId?: string;
  assignedToName?: string;
  priority?: string;
  dueDate?: string;
  status?: string;
  progressNote?: string;
  details?: Record<string, any>;
}

type TabKey = 'all' | 'in_progress' | 'pending' | 'review' | 'completed' | 'overdue' | 'calendar' | 'reports';

export default function TaskManagement() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<TaskItem | null>(null);

  const loadTasks = async () => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/tasks`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const d = await res.json();
        setTasks(d.data || d.tasks || []);
      }
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const getStatus = (t: TaskItem) => (t.status || 'Todo').trim();
  const isCompleted = (t: TaskItem) => getStatus(t).toLowerCase().includes('complet');
  const isOverdue = (t: TaskItem) => {
    if (isCompleted(t)) return false;
    if (!t.dueDate) return false;
    return new Date(t.dueDate) < new Date();
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(isCompleted).length;
    const inProgress = tasks.filter((t) => getStatus(t).toLowerCase().includes('progress')).length;
    const overdue = tasks.filter(isOverdue).length;
    return { total, inProgress, completed, overdue };
  }, [tasks]);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      const st = getStatus(t).toLowerCase();
      if (tab === 'in_progress' && !st.includes('progress')) return false;
      if (tab === 'pending' && st !== 'todo' && !st.includes('pending') && !st.includes('hold')) return false;
      if (tab === 'review' && !st.includes('review')) return false;
      if (tab === 'completed' && !isCompleted(t)) return false;
      if (tab === 'overdue' && !isOverdue(t)) return false;
      if (search && !t.title.toLowerCase().includes(search.toLowerCase()) && !(t.assignedToName || '').toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [tasks, tab, search]);

  const handleStatusChange = async (id: number | string, status: string) => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        toast.error('Failed to update task status');
        return;
      }
      toast.success(`Task marked ${status}`);
      setSelected(null);
      loadTasks();
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  const handleDelete = async (t: TaskItem) => {
    if (!window.confirm(`Delete task "${t.title}"?`)) return;
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/tasks/${t.id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success('Task deleted');
        loadTasks();
      } else {
        toast.error('Failed to delete task');
      }
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ stats, tasks }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-manager-tasks-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Task report exported');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Task Management</h1>
          <p className="text-sm text-slate-500 mt-1">Assign tasks to team members, set deadlines, and review progress.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/tasks/create')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer shadow-sm"
        >
          <Plus size={16} /> Create Task
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Tasks', value: stats.total, icon: <CheckSquare size={20} />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'In Progress', value: stats.inProgress, icon: <Clock size={20} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Completed Tasks', value: stats.completed, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Overdue Tasks', value: stats.overdue, icon: <AlertTriangle size={20} />, color: 'text-rose-600 bg-rose-50' },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">{c.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{String(c.value).padStart(2, '0')}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>{c.icon}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'all', label: 'All Tasks' },
          { id: 'in_progress', label: 'In Progress' },
          { id: 'pending', label: 'Pending / Todo' },
          { id: 'review', label: 'Tasks in Review' },
          { id: 'completed', label: 'Completed' },
          { id: 'overdue', label: 'Overdue' },
          { id: 'calendar', label: 'Task Calendar' },
          { id: 'reports', label: 'Task Reports' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'reports' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-900">Team Task Performance Report</h2>
            <p className="text-xs text-slate-500 mt-1">{stats.total} total tasks ({stats.completed} completed, {stats.overdue} overdue).</p>
          </div>
          <button onClick={handleExport} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer">
            <Download size={14} /> Export JSON Report
          </button>
        </div>
      ) : tab === 'calendar' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          {tasks.map((t) => (
            <div key={t.id} className="p-3.5 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-900">{t.title}</div>
              <div className="text-slate-500 mt-0.5">{t.assignedToName || '-'} · Due: {t.dueDate || 'N/A'}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <div className="relative max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search task title or employee..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Task Title</th>
                  <th className="px-4 py-3 font-semibold">Assigned To</th>
                  <th className="px-4 py-3 font-semibold">Project</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Due Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">Loading tasks...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">No tasks found.</td></tr>
                ) : (
                  filtered.map((t, idx) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{t.title}</div>
                        <div className="text-xs text-slate-400">{t.taskCode || t.id}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{t.assignedToName || '-'}</td>
                      <td className="px-4 py-3 text-slate-600">{t.projectName || 'General'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          (t.priority || '').toLowerCase() === 'high' || (t.priority || '').toLowerCase() === 'critical'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          {t.priority || 'Medium'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{t.dueDate || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isCompleted(t) ? 'bg-emerald-50 text-emerald-700' : isOverdue(t) ? 'bg-rose-50 text-rose-700' : 'bg-indigo-50 text-indigo-700'
                        }`}>
                          {isOverdue(t) ? 'Overdue' : getStatus(t)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button onClick={() => setSelected(t)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="View"><Eye size={16} /></button>
                          <button onClick={() => navigate(`/tasks/edit/${t.id}`)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="Edit"><Pencil size={16} /></button>
                          <button onClick={() => handleDelete(t)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer" title="Delete"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Task Details Modal */}
      {selected && (() => {
        const d = (selected.details || {}) as Record<string, any>;
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold">{selected.title}</h3>
                  <p className="text-xs text-indigo-100 mt-1">{selected.taskCode || selected.id} · {selected.projectName || 'General'} · {getStatus(selected)}</p>
                </div>
                <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
              </div>
              <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-5 gap-5 text-xs bg-slate-50/50">
                <div className="md:col-span-3 space-y-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Task Description</h4>
                    <p className="text-slate-600 leading-relaxed whitespace-pre-line">{d.description || selected.progressNote || 'No description provided.'}</p>
                  </div>
                  {Array.isArray(d.checklist) && d.checklist.length > 0 && (
                    <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                      <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Checklist / Subtasks ({d.checklist.length})</h4>
                      <ul className="space-y-1.5 list-disc list-inside text-slate-700">
                        {d.checklist.map((item: string, i: number) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {d.remarks && (
                    <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-1">
                      <h4 className="font-bold text-slate-900 text-sm">Remarks</h4>
                      <p className="text-slate-600">{d.remarks}</p>
                    </div>
                  )}
                </div>

                <div className="md:col-span-2 p-4 rounded-xl bg-white border border-slate-200/80 space-y-2 h-fit">
                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Task Details</h4>
                  {[
                    ['Task Code', selected.taskCode || selected.id],
                    ['Task Type', d.taskType || 'Development'],
                    ['Assigned To', selected.assignedToName],
                    ['Department', d.department],
                    ['Project', selected.projectName || 'General'],
                    ['Module', d.moduleName],
                    ['Priority', selected.priority || 'Medium'],
                    ['Status', isOverdue(selected) ? 'Overdue' : getStatus(selected)],
                    ['Start Date', d.startDate],
                    ['Due Date', selected.dueDate],
                    ['Est. Hours', d.estimatedHours ? `${d.estimatedHours} hrs` : '—'],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="flex justify-between gap-3 py-1 border-b border-slate-50 last:border-0">
                      <span className="text-slate-400 shrink-0">{k}</span>
                      <span className="text-slate-800 font-semibold text-right">{v || '—'}</span>
                    </div>
                  ))}
                  {d.referenceLink && (
                    <div className="pt-2">
                      <a href={d.referenceLink} target="_blank" rel="noreferrer" className="text-indigo-600 font-semibold hover:underline">
                        Open Reference Link →
                      </a>
                    </div>
                  )}
                </div>
              </div>
              <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex flex-wrap justify-end gap-2">
                <button onClick={() => handleStatusChange(selected.id, 'Revision Required')} className="px-3 py-2 rounded-xl bg-amber-50 text-amber-700 text-xs font-semibold cursor-pointer">Request Changes</button>
                <button onClick={() => handleStatusChange(selected.id, 'Completed')} className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Approve Completion</button>
                <button onClick={() => setSelected(null)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">Close</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
