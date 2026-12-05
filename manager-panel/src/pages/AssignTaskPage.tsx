import { useState } from 'react';
import { Plus } from 'lucide-react';

interface TaskItem {
  id: string;
  title: string;
  project: string;
  assignee: string;
  priority: string;
  hours: string;
  status: string;
}

export default function AssignTaskPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([
    { id: 'TSK-320', title: 'Unit Tests for Payroll', project: 'EMS Enterprise', assignee: 'Karan Patel', priority: 'High', hours: '6h', status: 'Assigned' },
    { id: 'TSK-321', title: 'Redis Cache Setup', project: 'FinTech CRM', assignee: 'Mohit Rao', priority: 'Medium', hours: '4h', status: 'In Progress' },
  ]);
  const [title, setTitle] = useState('');
  const [project, setProject] = useState('EMS Enterprise');
  const [assignee, setAssignee] = useState('Rahul Sharma');
  const [priority, setPriority] = useState('High');
  const [hours, setHours] = useState('4h');

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks((prev) => [
      {
        id: `TSK-${322 + prev.length}`,
        title,
        project,
        assignee,
        priority,
        hours,
        status: 'Assigned',
      },
      ...prev,
    ]);
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Assign Tasks</h1>
        <p className="text-sm text-slate-500 mt-1">
          Create and assign sprint tasks to developers, designers, and QA.
        </p>
      </div>

      <form onSubmit={handleAssign} className="bg-white rounded-2xl border border-slate-200/80 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold text-slate-500 mb-1">Task Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Build Leave API"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Project</label>
          <select value={project} onChange={(e) => setProject(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
            <option>EMS Enterprise</option>
            <option>FinTech CRM</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Assignee</label>
          <select value={assignee} onChange={(e) => setAssignee(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
            <option>Rahul Sharma</option>
            <option>Mohit Rao</option>
            <option>Amit Verma</option>
            <option>Karan Patel</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Priority / Est.</label>
          <div className="flex gap-1.5">
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full px-2 py-2 rounded-xl border border-slate-200 text-sm">
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
            <input type="text" value={hours} onChange={(e) => setHours(e.target.value)} className="w-16 px-2 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus size={16} /> Assign
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <th className="py-3 px-5 font-semibold">ID</th>
              <th className="py-3 px-5 font-semibold">Task</th>
              <th className="py-3 px-5 font-semibold">Project</th>
              <th className="py-3 px-5 font-semibold">Assignee</th>
              <th className="py-3 px-5 font-semibold">Priority</th>
              <th className="py-3 px-5 font-semibold">Est.</th>
              <th className="py-3 px-5 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {tasks.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/70">
                <td className="py-3.5 px-5 font-semibold text-slate-800">{t.id}</td>
                <td className="py-3.5 px-5 text-slate-700">{t.title}</td>
                <td className="py-3.5 px-5 text-slate-500">{t.project}</td>
                <td className="py-3.5 px-5 text-slate-700">{t.assignee}</td>
                <td className="py-3.5 px-5 text-slate-600">{t.priority}</td>
                <td className="py-3.5 px-5 text-slate-600">{t.hours}</td>
                <td className="py-3.5 px-5">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                    {t.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
