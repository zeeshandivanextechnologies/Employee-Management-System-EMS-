import { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Eye,
  Download,
  Building2,
  History,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface TaskItem {
  id: string;
  taskCode?: string;
  title?: string;
  task_name?: string;
  projectName?: string;
  description?: string;
  assignedToId?: string;
  assignedToName?: string;
  assigned_to?: string;
  assigned_by?: string;
  department?: string;
  priority?: string;
  status?: string;
  start_date?: string;
  dueDate?: string;
  due_date?: string;
  completion_date?: string;
  progressNote?: string;
  details?: Record<string, any>;
  updated_at?: string;
  createdAt?: string;
  created_at?: string;
}

type TabKey = 'all' | 'pending' | 'completed' | 'overdue' | 'departments' | 'logs' | 'reports';

export default function TaskManagement() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('all');

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [empFilter, setEmpFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [selected, setSelected] = useState<TaskItem | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    fetch(`${baseUrl}/tasks`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.data) setTasks(data.data);
        else if (data?.tasks) setTasks(data.tasks);
        else if (Array.isArray(data)) setTasks(data);
      })
      .catch(() => toast.error('Failed to load tasks'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const getTitle = (t: TaskItem) => t.title || t.task_name || 'Untitled Task';
  const getAssignedTo = (t: TaskItem) => t.assignedToName || t.assigned_to || '-';
  const getDept = (t: TaskItem) => t.department || t.details?.department || t.projectName || 'General';
  const getDueDate = (t: TaskItem) => t.dueDate || t.due_date || '';
  const getStatus = (t: TaskItem) => (t.status || 'Pending').trim();
  const isCompleted = (t: TaskItem) => getStatus(t).toLowerCase().includes('complet');
  const isOverdue = (t: TaskItem) => {
    if (isCompleted(t)) return false;
    if (getStatus(t).toLowerCase().includes('overdue')) return true;
    const due = getDueDate(t);
    if (!due) return false;
    return new Date(due) < new Date();
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(isCompleted).length;
    const overdue = tasks.filter(isOverdue).length;
    const pending = total - completed;
    return { total, pending, completed, overdue };
  }, [tasks]);

  const departments = useMemo(
    () => Array.from(new Set(['All', ...tasks.map((t) => getDept(t)).filter(Boolean)])),
    [tasks]
  );
  const employees = useMemo(
    () => Array.from(new Set(['All', ...tasks.map((t) => getAssignedTo(t)).filter((v) => v && v !== '-')])),
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (tab === 'pending' && isCompleted(t)) return false;
      if (tab === 'completed' && !isCompleted(t)) return false;
      if (tab === 'overdue' && !isOverdue(t)) return false;
      if (search && !getTitle(t).toLowerCase().includes(search.toLowerCase())) return false;
      if (deptFilter !== 'All' && getDept(t) !== deptFilter) return false;
      if (empFilter !== 'All' && getAssignedTo(t) !== empFilter) return false;
      if (priorityFilter !== 'All' && (t.priority || '').toLowerCase() !== priorityFilter.toLowerCase()) return false;
      if (statusFilter !== 'All' && getStatus(t).toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (dateFilter && !getDueDate(t).startsWith(dateFilter)) return false;
      return true;
    });
  }, [tasks, tab, search, deptFilter, empFilter, priorityFilter, statusFilter, dateFilter]);

  const deptStats = useMemo(() => {
    const map: Record<string, { total: number; completed: number; pending: number }> = {};
    tasks.forEach((t) => {
      const d = getDept(t);
      if (!map[d]) map[d] = { total: 0, completed: 0, pending: 0 };
      map[d].total += 1;
      if (isCompleted(t)) map[d].completed += 1;
      else map[d].pending += 1;
    });
    return Object.entries(map);
  }, [tasks]);

  const handleExportReport = () => {
    const blob = new Blob([JSON.stringify({ stats, deptStats, tasks: filteredTasks }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-task-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Task report exported');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Task Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor company-wide tasks, overdue items, department performance, and activity logs.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Download size={16} /> Task Reports
        </button>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Tasks', value: stats.total, icon: <CheckSquare size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Pending Tasks', value: stats.pending, icon: <Clock size={20} />, color: 'text-amber-600 bg-amber-50' },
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
          { id: 'all', label: 'All Tasks', icon: <CheckSquare size={14} /> },
          { id: 'pending', label: 'Pending Tasks', icon: <Clock size={14} /> },
          { id: 'completed', label: 'Completed Tasks', icon: <CheckCircle2 size={14} /> },
          { id: 'overdue', label: 'Overdue Tasks', icon: <AlertTriangle size={14} /> },
          { id: 'departments', label: 'Department-wise Tasks', icon: <Building2 size={14} /> },
          { id: 'logs', label: 'Task Activity Logs', icon: <History size={14} /> },
          { id: 'reports', label: 'Task Reports', icon: <FileSpreadsheet size={14} /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Table Tabs */}
      {(tab === 'all' || tab === 'pending' || tab === 'completed' || tab === 'overdue') && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-2.5 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search task..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs">
              {departments.map((d) => <option key={d} value={d}>{d === 'All' ? 'Dept: All' : d}</option>)}
            </select>
            <select value={empFilter} onChange={(e) => setEmpFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs">
              {employees.map((e) => <option key={e} value={e}>{e === 'All' ? 'Employee: All' : e}</option>)}
            </select>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs">
              <option value="All">Priority: All</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs">
              <option value="All">Status: All</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>
            <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Task Name</th>
                  <th className="px-4 py-3 font-semibold">Assigned To</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading tasks...</td></tr>
                ) : filteredTasks.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No tasks found.</td></tr>
                ) : (
                  filteredTasks.map((t, idx) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{getTitle(t)}</td>
                      <td className="px-4 py-3 text-slate-600">{getAssignedTo(t)}</td>
                      <td className="px-4 py-3 text-slate-600">{getDept(t)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          (t.priority || '').toLowerCase() === 'high' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {t.priority || 'Medium'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isCompleted(t) ? 'bg-emerald-50 text-emerald-700' : isOverdue(t) ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {isOverdue(t) ? 'Overdue' : getStatus(t)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(t)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Department-wise Tasks */}
      {tab === 'departments' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Department-wise Tasks</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {deptStats.map(([dept, info]) => (
              <div key={dept} className="p-4 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-900">{dept}</div>
                <div className="text-xs text-slate-500 mt-1">
                  Total: {info.total} · Completed: {info.completed} · Pending: {info.pending}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Activity Logs */}
      {tab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-slate-900">Task Activity Logs</h2>
          <div className="divide-y divide-slate-100 text-sm">
            {tasks.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-900">{getTitle(t)}</span>{' '}
                  <span className="text-xs text-slate-500">({getAssignedTo(t)})</span>
                  <p className="text-xs text-slate-400 mt-0.5">Status: {getStatus(t)} · Priority: {t.priority || 'Medium'}</p>
                </div>
                <span className="text-xs text-slate-400">{(t.updated_at || t.createdAt) ? new Date(t.updated_at || t.createdAt || '').toLocaleDateString('en-IN') : 'Recent'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports */}
      {tab === 'reports' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-900">Task Performance Report</h2>
            <p className="text-xs text-slate-500 mt-1">
              {stats.total} total tasks ({stats.completed} completed, {stats.pending} pending, {stats.overdue} overdue).
            </p>
          </div>
          <button onClick={handleExportReport} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">
            <Download size={14} /> Download JSON Report
          </button>
        </div>
      )}

      {/* Task Details Modal */}
      {selected && (() => {
        const d = (selected.details || {}) as Record<string, any>;
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-xl font-bold">{getTitle(selected)}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white">
                      {isOverdue(selected) ? 'Overdue' : getStatus(selected)}
                    </span>
                  </div>
                  <p className="text-xs text-violet-100 mt-1">
                    {selected.taskCode || selected.id} · {getDept(selected)} · {selected.priority || 'Medium'} Priority
                  </p>
                </div>
                <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
              </div>
              <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-5 gap-5 text-xs bg-slate-50/50">
                <div className="md:col-span-3 space-y-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Task Description</h4>
                    <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                      {selected.description || d.description || 'No description provided.'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Progress &amp; Notes</h4>
                    <p className="text-slate-600 leading-relaxed">
                      {selected.progressNote || 'No progress notes added yet.'}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-2 p-4 rounded-xl bg-white border border-slate-200/80 space-y-2 h-fit">
                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Task Details</h4>
                  {[
                    ['Task Code', selected.taskCode || selected.id],
                    ['Assigned To', getAssignedTo(selected)],
                    ['Assigned By', selected.assigned_by || d.assignedBy],
                    ['Project / Dept', selected.projectName || getDept(selected)],
                    ['Priority', selected.priority || 'Medium'],
                    ['Status', isOverdue(selected) ? 'Overdue' : getStatus(selected)],
                    ['Start Date', selected.start_date || d.startDate],
                    ['Due Date', getDueDate(selected)],
                    ['Completed On', selected.completion_date || d.completionDate],
                  ].map(([k, v]) => (
                    <div key={String(k)} className="flex justify-between gap-3 py-1.5 border-b border-slate-50 last:border-0">
                      <span className="text-slate-400 shrink-0">{k}</span>
                      <span className="text-slate-800 font-semibold text-right">{v || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end">
                <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer">Close</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
