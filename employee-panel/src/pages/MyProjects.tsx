import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FolderKanban, Eye, X, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface ProjectRow {
  id: string;
  projectCode: string;
  projectName: string;
  clientName: string;
  projectManager: string;
  techStack: string;
  startDate: string;
  deadline: string;
  status: string;
  details?: { description?: string };
}

export default function MyProjects() {
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeId = stored.employeeCode || '';

  const [rows, setRows] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ProjectRow | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/projects?employeeId=${encodeURIComponent(employeeId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && Array.isArray(d.data)) setRows(d.data);
      })
      .catch(() => toast.error('Failed to load projects'))
      .finally(() => setLoading(false));
  }, [employeeId, baseUrl]);

  useEffect(() => {
    document.body.style.overflow = selected ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selected]);

  if (loading) {
    return <PageLoader text="Loading projects..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Projects</h1>
        <p className="text-sm text-slate-500 mt-1">Assigned software projects, tech stack, and delivery deadlines.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <FolderKanban size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Assigned Projects</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Project ID</th>
                <th className="py-3 px-4">Project Name</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Manager</th>
                <th className="py-3 px-4">Tech Stack</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading projects...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No projects assigned yet.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.projectCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{r.projectName}</td>
                    <td className="py-3 px-4 text-slate-600">{r.clientName}</td>
                    <td className="py-3 px-4 text-slate-600">{r.projectManager || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{r.techStack || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{r.deadline || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : r.status === 'Active'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelected(r)}
                        title="View Details"
                        className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 cursor-pointer"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-sky-600 bg-sky-50 px-2.5 py-0.5 rounded-full">
                    {selected.projectCode}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                    {(selected.details as any)?.projectType || 'Web App'}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    {selected.status}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-2">{selected.projectName}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Client: {selected.clientName}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600">Project Progress</span>
                <span className="text-sky-600">{(selected.details as any)?.progress ?? 0}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-600 transition-all"
                  style={{ width: `${(selected.details as any)?.progress ?? 0}%` }}
                />
              </div>
            </div>

            {/* Grid Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl border border-slate-100 p-3.5 space-y-2">
                <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Team &amp; Ownership</div>
                <div className="flex justify-between"><span className="text-slate-500">Project Manager</span><span className="font-semibold text-slate-800">{selected.projectManager || '—'}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Team Leader</span><span className="font-medium text-slate-800">{(selected.details as any)?.teamLeader || '—'}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">UI/UX Designer</span><span className="font-medium text-slate-800">{(selected.details as any)?.uiUxDesigner || '—'}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">QA Tester</span><span className="font-medium text-slate-800">{(selected.details as any)?.qaTester || '—'}</span></div>
              </div>

              <div className="rounded-xl border border-slate-100 p-3.5 space-y-2">
                <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Timeline &amp; Planning</div>
                <div className="flex justify-between"><span className="text-slate-500">Start Date</span><span className="font-medium text-slate-800">{selected.startDate || '—'}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Deadline</span><span className="font-semibold text-rose-600">{selected.deadline || '—'}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Estimated Hours</span><span className="font-medium text-slate-800">{(selected.details as any)?.estimatedHours || '—'}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Priority</span><span className="font-semibold text-slate-800">{(selected.details as any)?.priority || 'Medium'}</span></div>
              </div>
            </div>

            {/* Tech Stack & Links */}
            <div className="rounded-xl border border-slate-100 p-3.5 space-y-2.5 text-xs">
              <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Technical Stack &amp; Environments</div>
              <div className="flex flex-wrap gap-1.5">
                {(selected.techStack || '').split(',').filter(Boolean).map((tech) => (
                  <span key={tech} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                    {tech.trim()}
                  </span>
                ))}
                {!selected.techStack && <span className="text-slate-400">No tech stack specified</span>}
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                {(selected.details as any)?.gitUrl && (
                  <a href={(selected.details as any).gitUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800">
                    Git Repository
                  </a>
                )}
                {(selected.details as any)?.stagingUrl && (
                  <a href={(selected.details as any).stagingUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 font-semibold hover:bg-amber-100">
                    Staging URL
                  </a>
                )}
                {(selected.details as any)?.liveUrl && (
                  <a href={(selected.details as any).liveUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100">
                    Live URL
                  </a>
                )}
              </div>
            </div>

            {/* Description & Milestones */}
            <div className="space-y-2 text-xs">
              <div>
                <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block mb-1">Description</span>
                <p className="text-slate-600 leading-relaxed">{selected.details?.description || 'No description provided.'}</p>
              </div>
              {(selected.details as any)?.milestones && (
                <div>
                  <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block mb-1">Milestones</span>
                  <p className="text-slate-600">{(selected.details as any).milestones}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
