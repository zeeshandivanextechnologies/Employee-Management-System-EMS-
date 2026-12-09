import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

type TabId = 'assigned' | 'team' | 'progress' | 'review' | 'feedback' | 'reassign' | 'reports';

export default function AssignTasks() {
  const [tab, setTab] = useState<TabId>('team');
  const [tasks, setTasks] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Create task
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');

  // Feedback / Reassign
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [newAssignee, setNewAssignee] = useState('');

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [tRes, eRes] = await Promise.all([
        fetch(`${baseUrl}/tasks`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
        fetch(`${baseUrl}/employees`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
      ]);
      const tList = tRes?.data || tRes?.tasks || [];
      setTasks(tList);
      if (!selectedTaskId && tList.length) setSelectedTaskId(String(tList[0].id));
      setEmployees(eRes?.data || eRes?.employees || []);
    } catch {
      toast.error('Unable to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await fetch(`${baseUrl}/tasks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          title: title.trim(),
          assigneeName: assignee,
          priority,
          dueDate,
          status: 'Pending',
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Task assigned');
      setTitle('');
      setDueDate('');
      await loadAll();
    } catch {
      toast.error('Failed to assign task');
    }
  };

  const patchTask = async (id: string, body: any, msg: string) => {
    try {
      const res = await fetch(`${baseUrl}/tasks/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      toast.success(msg);
      await loadAll();
    } catch {
      toast.error('Failed to update task');
    }
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: 'assigned', label: '1. Assigned Tasks' },
    { id: 'team', label: '2. Team Tasks' },
    { id: 'progress', label: '3. Task Progress' },
    { id: 'review', label: '4. Task Review' },
    { id: 'feedback', label: '5. Task Feedback' },
    { id: 'reassign', label: '6. Reassign Task' },
    { id: 'reports', label: '7. Task Reports' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Tasks...</span>
      </div>
    );
  }

  const pendingCount = tasks.filter((t) => (t.status || '').toLowerCase() === 'pending').length;
  const inProgressCount = tasks.filter((t) => (t.status || '').toLowerCase().includes('progress')).length;
  const completedCount = tasks.filter((t) => ['done', 'completed'].includes((t.status || '').toLowerCase())).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Assign Tasks</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage team tasks, progress, reviews, feedback &amp; reassignments
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${
              tab === t.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {(tab === 'assigned' || tab === 'team') && (
        <div className="space-y-6">
          {tab === 'team' && (
            <form onSubmit={handleCreate} className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-5 gap-3 shadow-sm">
              <input
                type="text"
                placeholder="Task Title *"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
              >
                <option value="">Select Employee...</option>
                {employees.map((e) => {
                  const name = e.name || e.fullName || e.full_name || 'Employee';
                  const code = e.id || e.employeeCode || e.employee_code || '';
                  return (
                    <option key={code || name} value={name}>
                      {name} {code ? `(${code})` : ''}
                    </option>
                  );
                })}
              </select>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              <button type="submit" className="bg-indigo-600 text-white rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer">
                + Assign Task
              </button>
            </form>
          )}

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3">Task</th>
                  <th className="p-3">Assignee</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr><td colSpan={5} className="p-6 text-center text-slate-500">No tasks found.</td></tr>
                ) : (
                  tasks.map((t, i) => (
                    <tr key={t.id || i} className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-slate-900">{t.title || t.taskTitle}</td>
                      <td className="p-3">{t.assigneeName || '—'}</td>
                      <td className="p-3">{t.priority || 'Medium'}</td>
                      <td className="p-3">{t.dueDate || '—'}</td>
                      <td className="p-3">{t.status || 'Pending'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'progress' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Tasks', val: tasks.length },
            { label: 'Pending', val: pendingCount },
            { label: 'In Progress', val: inProgressCount },
            { label: 'Completed', val: completedCount },
          ].map((c) => (
            <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="text-xs text-slate-500 font-semibold">{c.label}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'review' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3">Task</th>
                <th className="p-3">Assignee</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t, i) => (
                <tr key={t.id || i} className="border-b border-slate-100">
                  <td className="p-3 font-semibold">{t.title || t.taskTitle}</td>
                  <td className="p-3">{t.assigneeName || '—'}</td>
                  <td className="p-3">{t.status}</td>
                  <td className="p-3 flex gap-2">
                    <button onClick={() => patchTask(t.id, { status: 'Completed' }, 'Task approved')} className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer">
                      Approve
                    </button>
                    <button onClick={() => patchTask(t.id, { status: 'In Progress' }, 'Sent back for changes')} className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer">
                      Request Changes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'feedback' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl space-y-4 shadow-sm">
          <h2 className="font-bold text-slate-900">Add Task Feedback</h2>
          <select value={selectedTaskId} onChange={(e) => setSelectedTaskId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
            {tasks.map((t) => (
              <option key={t.id} value={t.id}>{t.title || t.taskTitle}</option>
            ))}
          </select>
          <textarea rows={3} placeholder="Feedback or correction instructions..." value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} className="w-full border border-slate-300 rounded-lg p-3 text-sm" />
          <button
            onClick={() => {
              if (!selectedTaskId || !feedbackText.trim()) return;
              patchTask(selectedTaskId, { remarks: feedbackText.trim() }, 'Feedback saved');
              setFeedbackText('');
            }}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
          >
            Save Feedback
          </button>
        </div>
      )}

      {tab === 'reassign' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl space-y-4 shadow-sm">
          <h2 className="font-bold text-slate-900">Reassign Task</h2>
          <select value={selectedTaskId} onChange={(e) => setSelectedTaskId(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
            {tasks.map((t) => (
              <option key={t.id} value={t.id}>{t.title || t.taskTitle} ({t.assigneeName || 'Unassigned'})</option>
            ))}
          </select>
          <select value={newAssignee} onChange={(e) => setNewAssignee(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
            <option value="">Select New Team Member...</option>
            {employees.map((e) => {
              const name = e.name || e.fullName || e.full_name || 'Employee';
              const code = e.id || e.employeeCode || e.employee_code || '';
              return <option key={code || name} value={name}>{name} {code ? `(${code})` : ''}</option>;
            })}
          </select>
          <button
            onClick={() => {
              if (!selectedTaskId || !newAssignee) return;
              patchTask(selectedTaskId, { assigneeName: newAssignee }, 'Task reassigned');
            }}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
          >
            Reassign Task
          </button>
        </div>
      )}

      {tab === 'reports' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3 shadow-sm">
          <h2 className="font-bold text-slate-900">Employee-wise Task Completion Report</h2>
          {employees.map((e) => {
            const name = e.name || e.fullName || e.full_name || 'Employee';
            const empTasks = tasks.filter((t) => t.assigneeName === name);
            const done = empTasks.filter((t) => ['done', 'completed'].includes((t.status || '').toLowerCase())).length;
            return (
              <div key={e.id || name} className="flex justify-between border-b border-slate-100 pb-2 text-sm">
                <span className="font-semibold">{name}</span>
                <span className="text-slate-600">{empTasks.length} Assigned • {done} Completed</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
