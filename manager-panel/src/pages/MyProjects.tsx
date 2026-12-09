import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

type TabId =
  | 'assigned'
  | 'team'
  | 'tasks'
  | 'milestones'
  | 'progress'
  | 'reviews'
  | 'reports';

export default function MyProjects() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabId>('assigned');
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Task assignment form
  const [taskTitle, setTaskTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');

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
      const [projR, taskR, empR] = await Promise.all([
        fetch(`${baseUrl}/projects`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
        fetch(`${baseUrl}/tasks`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
        fetch(`${baseUrl}/employees`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
      ]);
      const pList = projR?.data || projR?.projects || [];
      setProjects(pList);
      if (!selected && pList.length) setSelected(pList[0]);
      setTasks(taskR?.data || taskR?.tasks || []);
      setTeam(empR?.data || empR?.employees || []);
    } catch {
      toast.error('Unable to load project data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    try {
      const res = await fetch(`${baseUrl}/tasks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          title: taskTitle.trim(),
          projectName: selected?.projectName || selected?.title || '',
          assigneeName: assignee,
          priority,
          dueDate,
          status: 'Pending',
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Task assigned');
      setTaskTitle('');
      setDueDate('');
      await loadAll();
    } catch {
      toast.error('Failed to assign task');
    }
  };

  const handleReviewTask = async (id: string, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/tasks/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Task marked as ${status}`);
      await loadAll();
    } catch {
      toast.error('Failed to update task');
    }
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: 'assigned', label: '1. Assigned Projects' },
    { id: 'team', label: '2. Project Team' },
    { id: 'tasks', label: '3. Task Management' },
    { id: 'milestones', label: '4. Milestones' },
    { id: 'progress', label: '5. Progress Tracking' },
    { id: 'reviews', label: '6. Task Reviews' },
    { id: 'reports', label: '7. Project Reports' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading My Projects...</span>
      </div>
    );
  }

  const completedTasks = tasks.filter((t) => ['done', 'completed'].includes((t.status || '').toLowerCase()));
  const pendingTasks = tasks.filter((t) => !['done', 'completed'].includes((t.status || '').toLowerCase()));
  const delayedTasks = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && !['done', 'completed'].includes((t.status || '').toLowerCase()));
  const reviewTasks = tasks.filter((t) => (t.status || '').toLowerCase().includes('review') || (t.status || '').toLowerCase() === 'done');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Projects</h1>
        <p className="text-sm text-slate-500 mt-1">
          HR/Admin assigned projects, team workload, tasks, milestones &amp; reviews
        </p>
      </div>

      {/* 8-Tab Navigation */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${tab === t.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. Assigned Projects */}
      {tab === 'assigned' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.length === 0 ? (
            <div className="col-span-full bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
              No projects assigned by HR/Admin yet.
            </div>
          ) : (
            projects.map((p, idx) => (
              <div
                key={p.id || idx}
                onClick={() => navigate('/project-details')}
                className="bg-white rounded-xl border border-slate-200 p-5 space-y-2 shadow-sm hover:shadow-md transition cursor-pointer"
              >
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-slate-900">{p.projectName || p.title}</h3>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                    {p.status || 'Active'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{p.clientName || 'Internal'}</p>
                <div className="text-xs text-slate-600">Progress: {p.progress || 0}%</div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 2. Project Team */}
      {tab === 'team' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3">Employee</th>
                <th className="p-3">Department</th>
                <th className="p-3">Designation</th>
                <th className="p-3">Assigned Tasks</th>
              </tr>
            </thead>
            <tbody>
              {team.map((e) => {
                const name = e.name || e.fullName || e.full_name || 'Employee';
                const code = e.employeeCode || e.employee_code || e.id || '';
                const count = tasks.filter((t) => t.assigneeName === name).length;
                return (
                  <tr key={code || name} className="border-b border-slate-100">
                    <td className="p-3 font-semibold">{name} {code ? `(${code})` : ''}</td>
                    <td className="p-3">{e.department || '—'}</td>
                    <td className="p-3">{e.designation || '—'}</td>
                    <td className="p-3 font-bold text-indigo-600">{count} Tasks</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. Task Management */}
      {tab === 'tasks' && (
        <div className="space-y-6">
          <form onSubmit={handleAssignTask} className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl space-y-4 shadow-sm">
            <h2 className="font-bold text-slate-900">Assign Task to Team Member</h2>
            <input
              type="text"
              placeholder="Task Title *"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              required
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <select
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="">Select Team Member...</option>
              {team.map((e) => {
                const name = e.name || e.fullName || e.full_name || 'Employee';
                const code = e.employeeCode || e.employee_code || e.id || '';
                return (
                  <option key={code || name} value={name}>
                    {name} {code ? `(${code})` : ''}
                  </option>
                );
              })}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm">
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer">
              Assign Task
            </button>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3">Task</th>
                  <th className="p-3">Project</th>
                  <th className="p-3">Assignee</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Due Date</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500">
                      No tasks found.
                    </td>
                  </tr>
                ) : (
                  tasks.map((t, i) => (
                    <tr key={t.id || i} className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-slate-900">{t.title || t.taskTitle}</td>
                      <td className="p-3">{t.projectName || '—'}</td>
                      <td className="p-3">{t.assigneeName || '—'}</td>
                      <td className="p-3">{t.priority || 'Medium'}</td>
                      <td className="p-3">{t.dueDate || '—'}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 font-semibold">
                          {t.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Milestones */}
      {tab === 'milestones' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 shadow-sm">
          <h2 className="font-bold text-slate-900">Project Milestones</h2>
          {projects.map((p, i) => (
            <div key={p.id || i} className="flex justify-between items-center border-b border-slate-100 pb-2 text-sm">
              <span className="font-semibold">{p.projectName || p.title}</span>
              <span className="text-xs text-slate-500">Due: {p.deadline || 'TBD'} • {p.progress || 0}%</span>
            </div>
          ))}
        </div>
      )}

      {/* 6. Progress Tracking */}
      {tab === 'progress' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Tasks', val: tasks.length },
            { label: 'Completed Tasks', val: completedTasks.length },
            { label: 'Pending Tasks', val: pendingTasks.length },
            { label: 'Delayed Tasks', val: delayedTasks.length },
          ].map((c) => (
            <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="text-xs text-slate-500 font-semibold">{c.label}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
            </div>
          ))}
        </div>
      )}

      {/* 7. Task Reviews */}
      {tab === 'reviews' && (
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
              {reviewTasks.length === 0 ? (
                <tr><td colSpan={4} className="p-6 text-center text-slate-500">No tasks pending review.</td></tr>
              ) : (
                reviewTasks.map((t) => (
                  <tr key={t.id} className="border-b border-slate-100">
                    <td className="p-3 font-semibold">{t.title || t.taskTitle}</td>
                    <td className="p-3">{t.assigneeName || '—'}</td>
                    <td className="p-3">{t.status}</td>
                    <td className="p-3 flex gap-2">
                      <button onClick={() => handleReviewTask(t.id, 'Completed')} className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer">
                        Approve
                      </button>
                      <button onClick={() => handleReviewTask(t.id, 'In Progress')} className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer">
                        Reject
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 8. Project Reports */}
      {tab === 'reports' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3 shadow-sm">
          <h2 className="font-bold text-slate-900">Project Progress &amp; Team Performance Report</h2>
          <p className="text-sm text-slate-600">
            Total Projects: <span className="font-bold">{projects.length}</span> • Total Tasks:{' '}
            <span className="font-bold">{tasks.length}</span> • Completion Rate:{' '}
            <span className="font-bold text-emerald-600">
              {tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0}%
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
