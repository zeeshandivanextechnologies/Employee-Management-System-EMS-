import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  ArrowLeft,
  Milestone,
  CheckCircle2,
  CheckSquare,
  Plus,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface ProjectItem {
  id: string | number;
  projectCode?: string;
  title?: string;
  projectName?: string;
  clientName?: string;
  department?: string;
  managerName?: string;
  startDate?: string;
  deadline?: string;
  progress?: number;
  status?: string;
  details?: Record<string, any>;
}

interface TaskItem {
  id: string | number;
  title: string;
  projectName?: string;
  assignedToName?: string;
  dueDate?: string;
  status?: string;
}

type TabKey = 'overview' | 'milestones' | 'tasks' | 'timeline' | 'reports';

export default function ProjectDetails() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [tab, setTab] = useState<TabKey>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/projects`, { headers }),
      fetch(`${baseUrl}/tasks`, { headers }),
    ])
      .then(async ([pRes, tRes]) => {
        if (pRes.ok) {
          const pd = await pRes.json();
          const list = pd.data || pd.projects || [];
          setProjects(list);
          if (list.length > 0) setSelectedId(String(list[0].id));
        }
        if (tRes.ok) {
          const td = await tRes.json();
          setTasks(td.data || td.tasks || []);
        }
      })
      .catch(() => toast.error('Failed to load project details'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const project = useMemo(
    () => projects.find((p) => String(p.id) === String(selectedId)) || null,
    [projects, selectedId]
  );

  const milestones = useMemo(
    () => (Array.isArray(project?.details?.milestones) ? project!.details!.milestones : []),
    [project]
  );

  const projectTasks = useMemo(() => {
    if (!project) return [];
    const name = (project.title || project.projectName || '').toLowerCase();
    return tasks.filter((t) => (t.projectName || '').toLowerCase() === name);
  }, [project, tasks]);

  const handleExport = () => {
    if (!project) return;
    const blob = new Blob([JSON.stringify({ project, milestones, tasks: projectTasks }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project-${project.id}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Project report exported');
  };

  const handleMilestoneStatus = async (milestoneId: string, nextStatus: string) => {
    if (!project) return;
    const updatedMilestones = milestones.map((m: any) =>
      m.id === milestoneId ? { ...m, status: nextStatus } : m
    );
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/projects/${project.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          details: { ...(project.details || {}), milestones: updatedMilestones },
        }),
      });
      if (!res.ok) {
        toast.error('Failed to update milestone status');
        return;
      }
      setProjects((prev) =>
        prev.map((p) =>
          String(p.id) === String(project.id)
            ? { ...p, details: { ...(p.details || {}), milestones: updatedMilestones } }
            : p
        )
      );
      toast.success(`Milestone marked ${nextStatus}`);
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading project details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/projects"
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition shrink-0"
            title="Back to My Projects"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Project Details</h1>
            <p className="text-sm text-slate-500 mt-1">Monitor assigned projects, milestones, team execution, and timelines.</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {projects.length > 0 && (
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800"
            >
              {projects.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.title || p.projectName || `Project #${p.id}`}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => navigate('/project-details/add-milestone')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer shadow-sm"
          >
            <Plus size={16} /> Add Milestone
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Project Progress', value: `${project?.progress ?? 0}%`, icon: <FolderKanban size={20} />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Total Milestones', value: milestones.length, icon: <Milestone size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Completed Milestones', value: milestones.filter((m: any) => m.status === 'Completed').length, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Project Tasks', value: projectTasks.length, icon: <CheckSquare size={20} />, color: 'text-blue-600 bg-blue-50' },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">{c.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{c.value}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>{c.icon}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'overview', label: 'Project Overview' },
          { id: 'milestones', label: `Project Milestones (${milestones.length})` },
          { id: 'tasks', label: `Project Tasks (${projectTasks.length})` },
          { id: 'timeline', label: 'Project Timeline' },
          { id: 'reports', label: 'Project Reports' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {!project ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-400">
          No projects assigned yet.
        </div>
      ) : tab === 'overview' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Project Information</h3>
            {[
              ['Project Code', project.projectCode || project.id],
              ['Project Name', project.title || project.projectName],
              ['Client', project.clientName || project.details?.clientName],
              ['Department', project.department || project.details?.department],
              ['Project Manager', project.managerName || project.details?.managerName],
              ['Status', project.status || 'In Progress'],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex justify-between py-1 border-b border-slate-50 last:border-0">
                <span className="text-slate-400">{k}</span>
                <span className="font-semibold text-slate-800">{v || '—'}</span>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Technical &amp; Links</h3>
            {[
              ['Tech Stack', project.details?.techStack],
              ['Git Repository', project.details?.gitRepo],
              ['Staging / Live URL', project.details?.liveUrl],
              ['Start Date', project.startDate ? project.startDate.slice(0, 10) : project.details?.startDate],
              ['Deadline', project.deadline ? project.deadline.slice(0, 10) : project.details?.deadline],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex justify-between py-1 border-b border-slate-50 last:border-0">
                <span className="text-slate-400">{k}</span>
                <span className="font-semibold text-slate-800">{v || '—'}</span>
              </div>
            ))}
          </div>
        </div>
      ) : tab === 'milestones' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          {milestones.length === 0 ? (
            <p className="text-sm text-slate-400">No milestones added yet. Click "Add Milestone" to create one.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {milestones.map((m: any) => {
                const linked = projectTasks.filter((t: any) => t.details?.milestoneId === m.id);
                const doneCount = linked.filter((t) => (t.status || '').toLowerCase().includes('complet')).length;
                const autoPct = linked.length > 0 ? Math.round((doneCount / linked.length) * 100) : null;
                const effectiveStatus = autoPct === 100 ? 'Completed' : m.status;
                return (
                  <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div className="space-y-1">
                      <div className="font-semibold text-slate-900">{m.name}</div>
                      <div className="text-xs text-slate-400">
                        {m.id} · {m.responsiblePerson || 'Unassigned'} · Due: {m.dueDate}
                        {autoPct !== null && (
                          <span className="ml-2 text-indigo-600 font-semibold">
                            · {doneCount}/{linked.length} Tasks ({autoPct}%)
                          </span>
                        )}
                      </div>
                    </div>
                    <select
                      value={effectiveStatus}
                      onChange={(e) => handleMilestoneStatus(m.id, e.target.value)}
                      className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="In Review">In Review</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : tab === 'tasks' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          {projectTasks.length === 0 ? (
            <p className="text-sm text-slate-400">No tasks linked to this project.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {projectTasks.map((t) => (
                <div key={t.id} className="py-3 flex justify-between">
                  <div>
                    <div className="font-semibold text-slate-900">{t.title}</div>
                    <div className="text-xs text-slate-400">{t.assignedToName || '-'} · Due: {t.dueDate || '-'}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">{t.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : tab === 'timeline' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm space-y-2">
          <p><strong>Start Date:</strong> {project.startDate ? project.startDate.slice(0, 10) : '—'}</p>
          <p><strong>Deadline:</strong> {project.deadline ? project.deadline.slice(0, 10) : '—'}</p>
          <p><strong>Current Progress:</strong> {project.progress ?? 0}%</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900">Project Performance Report</h3>
            <p className="text-xs text-slate-500 mt-1">Export project overview, milestones, and tasks as JSON.</p>
          </div>
          <button onClick={handleExport} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer">
            <Download size={14} /> Export Report
          </button>
        </div>
      )}
    </div>

  );
}
