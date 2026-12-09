import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

interface ProjectItem {
  id: string | number;
  title?: string;
  projectName?: string;
  details?: Record<string, any>;
}

interface EmployeeItem {
  id: string;
  name: string;
  department: string;
}

export default function AddMilestonePage() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [projectId, setProjectId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [responsiblePerson, setResponsiblePerson] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [criteria, setCriteria] = useState('');
  const [status, setStatus] = useState('Not Started');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/projects`, { headers }),
      fetch(`${baseUrl}/employees`, { headers }),
    ])
      .then(async ([pRes, eRes]) => {
        if (pRes.ok) {
          const pd = await pRes.json();
          const list = pd.data || pd.projects || [];
          setProjects(list);
          if (list.length > 0) setProjectId(String(list[0].id));
        }
        if (eRes.ok) {
          const ed = await eRes.json();
          setEmployees(ed.employees || []);
        }
      })
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const proj = projects.find((p) => String(p.id) === String(projectId));
    if (!proj || !name.trim() || !dueDate) {
      toast.error('Project, Milestone Name, and Due Date are required');
      return;
    }

    const existingDetails = proj.details || {};
    const existingMilestones = Array.isArray(existingDetails.milestones) ? existingDetails.milestones : [];
    const newMilestone = {
      id: `MS-${String(Date.now()).slice(-5)}`,
      name: name.trim(),
      description,
      assignedTeam,
      responsiblePerson,
      startDate,
      dueDate,
      priority,
      criteria,
      status,
      remarks,
    };

    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/projects/${proj.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          details: {
            ...existingDetails,
            milestones: [newMilestone, ...existingMilestones],
          },
        }),
      });
      if (!res.ok) {
        toast.error('Failed to add milestone');
        return;
      }
      toast.success('Milestone added to project');
      navigate('/project-details');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6  pb-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/project-details')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Add Milestone</h1>
          <p className="text-sm text-slate-500">Create a project milestone and assign a responsible team member.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 text-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Project *</label>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              {projects.map((p) => (
                <option key={p.id} value={String(p.id)}>{p.title || p.projectName || `Project #${p.id}`}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Milestone Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Phase 1 API Release" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Assigned Team</label>
            <input value={assignedTeam} onChange={(e) => setAssignedTeam(e.target.value)} placeholder="e.g. Backend Squad" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Responsible Person</label>
            <select value={responsiblePerson} onChange={(e) => setResponsiblePerson(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="">-- Select Employee --</option>
              {employees.map((e) => (
                <option key={e.id} value={e.name}>{e.name} ({e.department})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Start Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Due Date *</label>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Urgent</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option>Not Started</option>
              <option>In Progress</option>
              <option>In Review</option>
              <option>Completed</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Completion Criteria</label>
            <input value={criteria} onChange={(e) => setCriteria(e.target.value)} placeholder="e.g. All unit tests passing & deployed to staging" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Remarks</label>
            <input value={remarks} onChange={(e) => setRemarks(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
          <button type="button" onClick={() => navigate('/project-details')} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
            Add Milestone
          </button>
        </div>
      </form>
    </div>
  );
}
