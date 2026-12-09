import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeItem {
  id: string;
  name: string;
  department: string;
}

const initialForm = {
  title: '',
  description: '',
  taskType: 'Development',
  projectName: '',
  moduleName: '',
  milestoneId: '',
  assignedToId: '',
  priority: 'Medium',
  startDate: new Date().toISOString().slice(0, 10),
  dueDate: '',
  estimatedHours: '8',
  referenceLink: '',
  checklistText: '',
  status: 'Todo',
  remarks: '',
};

export default function TaskFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [form, setForm] = useState(initialForm);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [milestones, setMilestones] = useState<Array<{ id: string; name: string; projectTitle: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/employees`, { headers }),
      fetch(`${baseUrl}/projects`, { headers }),
      id ? fetch(`${baseUrl}/tasks`, { headers }) : Promise.resolve(null),
    ])
      .then(async ([eRes, pRes, tRes]) => {
        if (eRes.ok) {
          const ed = await eRes.json();
          setEmployees(ed.employees || []);
        }
        if (pRes.ok) {
          const pd = await pRes.json();
          const projs = pd.data || pd.projects || [];
          const msList: Array<{ id: string; name: string; projectTitle: string }> = [];
          projs.forEach((p: any) => {
            const pTitle = p.title || p.projectName || '';
            const ms = Array.isArray(p.details?.milestones) ? p.details.milestones : [];
            ms.forEach((m: any) => msList.push({ id: m.id, name: m.name, projectTitle: pTitle }));
          });
          setMilestones(msList);
        }
        if (tRes && tRes.ok) {
          const td = await tRes.json();
          const list = td.data || td.tasks || [];
          const found = list.find((t: any) => String(t.id) === String(id));
          if (found) {
            const d = found.details || {};
            setForm({
              title: found.title || '',
              description: d.description || found.progressNote || '',
              taskType: d.taskType || 'Development',
              projectName: found.projectName || '',
              moduleName: d.moduleName || '',
              milestoneId: d.milestoneId || '',
              assignedToId: found.assignedToId || '',
              priority: found.priority || 'Medium',
              startDate: d.startDate || initialForm.startDate,
              dueDate: found.dueDate || '',
              estimatedHours: d.estimatedHours || '8',
              referenceLink: d.referenceLink || '',
              checklistText: Array.isArray(d.checklist) ? d.checklist.join('\n') : '',
              status: found.status || 'Todo',
              remarks: d.remarks || '',
            });
          }
        }
      })
      .catch(() => toast.error('Failed to load task form'))
      .finally(() => setLoading(false));
  }, [id, baseUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === form.assignedToId);
    if (!form.title.trim() || !form.description.trim() || !emp || !form.dueDate) {
      toast.error('Task Title, Description, Assigned Employee, and Due Date are required');
      return;
    }

    const token = localStorage.getItem('ems_token');
    const url = id ? `${baseUrl}/tasks/${id}` : `${baseUrl}/tasks`;
    const method = id ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: form.title.trim(),
          projectName: form.projectName || 'General',
          assignedToId: emp.id,
          assignedToName: emp.name,
          priority: form.priority,
          dueDate: form.dueDate,
          status: form.status,
          progressNote: form.description.trim(),
          details: {
            description: form.description.trim(),
            taskType: form.taskType,
            moduleName: form.moduleName,
            milestoneId: form.milestoneId,
            department: emp.department,
            startDate: form.startDate,
            estimatedHours: form.estimatedHours,
            referenceLink: form.referenceLink,
            checklist: form.checklistText.split('\n').map((s) => s.trim()).filter(Boolean),
            remarks: form.remarks,
          },
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d?.error || d?.message || 'Failed to save task');
        return;
      }
      toast.success(id ? 'Task updated' : 'Task created & assigned');
      navigate('/tasks');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading task form...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/tasks')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{id ? 'Edit Task' : 'Create Task'}</h1>
          <p className="text-sm text-slate-500">Assign individual tasks to team members with deadlines and checklists.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 text-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Task Title *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Login REST API" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Task Description *</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Complete task details..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Task Type</label>
            <select value={form.taskType} onChange={(e) => setForm({ ...form, taskType: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option>Development</option>
              <option>Bug Fix</option>
              <option>Testing</option>
              <option>Design</option>
              <option>Research</option>
              <option>Documentation</option>
              <option>Maintenance</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Assigned To *</label>
            <select value={form.assignedToId} onChange={(e) => setForm({ ...form, assignedToId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="">-- Select Team Member --</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.name} ({e.department})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Project</label>
            <input value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} placeholder="e.g. EMS Portal" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Module</label>
            <input value={form.moduleName} onChange={(e) => setForm({ ...form, moduleName: e.target.value })} placeholder="e.g. Authentication" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Link to Milestone (Optional)</label>
            <select value={form.milestoneId} onChange={(e) => setForm({ ...form, milestoneId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="">-- None --</option>
              {milestones.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.projectTitle})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Priority</label>
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option>Todo</option>
              <option>In Progress</option>
              <option>In Review</option>
              <option>Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Start Date</label>
            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Due Date *</label>
            <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Estimated Hours</label>
            <input type="number" min={1} value={form.estimatedHours} onChange={(e) => setForm({ ...form, estimatedHours: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Reference Link</label>
            <input value={form.referenceLink} onChange={(e) => setForm({ ...form, referenceLink: e.target.value })} placeholder="GitHub / Figma / Jira URL" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Checklist / Subtasks (one per line)</label>
            <textarea rows={2} value={form.checklistText} onChange={(e) => setForm({ ...form, checklistText: e.target.value })} placeholder="Setup routes&#10;Write unit tests" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
          <button type="button" onClick={() => navigate('/tasks')} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
            {id ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </div>
  );
}
