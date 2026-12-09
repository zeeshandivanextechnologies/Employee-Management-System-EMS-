import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Loader2 } from 'lucide-react';

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

const PROJECT_TYPES = ['Website', 'Web App', 'Mobile App', 'ERP', 'CRM', 'API'];
const PROJECT_CATEGORIES = ['New Development', 'Maintenance', 'Support'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const STATUSES = ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'];

export default function CreateProjectPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);

  // 1. Project Details
  const [projectCode, setProjectCode] = useState(() => `PRJ-${Date.now().toString().slice(-6)}`);
  const [projectName, setProjectName] = useState('');
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [projectType, setProjectType] = useState('Web App');
  const [projectCategory, setProjectCategory] = useState('New Development');

  // 2. Team Assignment
  const [projectManager, setProjectManager] = useState('');
  const [teamLeader, setTeamLeader] = useState('');
  const [assignedDevs, setAssignedDevs] = useState<string[]>([]);
  const [devDropdownOpen, setDevDropdownOpen] = useState(false);
  const [uiUxDesigner, setUiUxDesigner] = useState('');
  const [qaTester, setQaTester] = useState('');
  const [businessAnalyst, setBusinessAnalyst] = useState('');

  // 3. Project Timeline
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [deadline, setDeadline] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [actualHours, setActualHours] = useState('0');

  // 4. Project Planning
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Planning');
  const [milestones, setMilestones] = useState('');

  // 5. Technical Information
  const [frontendTech, setFrontendTech] = useState('');
  const [backendTech, setBackendTech] = useState('');
  const [databaseTech, setDatabaseTech] = useState('');
  const [gitUrl, setGitUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [stagingUrl, setStagingUrl] = useState('');

  // 6. Additional Information
  const [projectDoc, setProjectDoc] = useState('');
  const [reqDoc, setReqDoc] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [createdBy] = useState('HR Manager');
  const [createdDate, setCreatedDate] = useState(() => new Date().toISOString().slice(0, 10));

  const autoProgress =
    status === 'Completed'
      ? 100
      : status === 'In Progress'
        ? 50
        : status === 'On Hold'
          ? 25
          : 0;

  useEffect(() => {
    fetch(`${baseUrl}/employees`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.employees || d?.data || [];
        if (Array.isArray(list)) setEmployees(list);
      })
      .catch(() => { });

    if (editId) {
      setLoading(true);
      fetch(`${baseUrl}/projects/${encodeURIComponent(editId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (res?.success && res?.data) {
            const d = res.data;
            const dt = d.details || {};
            setProjectCode(d.projectCode || editId);
            setProjectName(d.projectName || '');
            setClientName(d.clientName || '');
            setProjectManager(d.projectManager || '');
            if (d.startDate) setStartDate(d.startDate);
            if (d.deadline) setDeadline(d.deadline);
            setStatus(d.status || 'Planning');
            setAssignedDevs(Array.isArray(d.teamMembers) ? d.teamMembers.map((m: any) => m.employeeId) : []);

            setDescription(dt.description || '');
            setProjectType(dt.projectType || 'Web App');
            setProjectCategory(dt.projectCategory || 'New Development');
            setTeamLeader(dt.teamLeader || '');
            setUiUxDesigner(dt.uiUxDesigner || '');
            setQaTester(dt.qaTester || '');
            setBusinessAnalyst(dt.businessAnalyst || '');
            setEstimatedHours(dt.estimatedHours || '');
            setActualHours(dt.actualHours || '0');
            setPriority(dt.priority || 'Medium');
            setMilestones(dt.milestones || '');
            setFrontendTech(dt.frontendTech || '');
            setBackendTech(dt.backendTech || '');
            setDatabaseTech(dt.databaseTech || '');
            setGitUrl(dt.gitUrl || '');
            setLiveUrl(dt.liveUrl || '');
            setStagingUrl(dt.stagingUrl || '');
            setInternalNotes(dt.internalNotes || '');
            if (dt.createdDate) setCreatedDate(dt.createdDate);
          }
        })
        .catch(() => toast.error('Failed to load project'))
        .finally(() => setLoading(false));
    }
  }, [baseUrl, editId]);

  const toggleDev = (empId: string) => {
    setAssignedDevs((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !projectManager.trim() || !startDate || !deadline) {
      toast.error('Project Name, Project Manager, Start Date, and Due Date are required');
      return;
    }
    setSaving(true);
    try {
      const teamMembers = assignedDevs.map((id) => {
        const emp = employees.find((x) => (x.id || x.employee_id) === id);
        return { employeeId: id, employeeName: emp?.name || id };
      });
      const techStack = [frontendTech, backendTech, databaseTech].filter(Boolean).join(', ');
      const url = editId ? `${baseUrl}/projects/${encodeURIComponent(editId)}` : `${baseUrl}/projects`;
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectCode,
          projectName: projectName.trim(),
          clientName: clientName.trim() || 'Internal',
          projectManager: projectManager.trim(),
          techStack,
          startDate,
          deadline,
          status,
          teamMembers,
          details: {
            description: description.trim(),
            projectType,
            projectCategory,
            teamLeader,
            uiUxDesigner,
            qaTester,
            businessAnalyst,
            estimatedHours: estimatedHours.trim(),
            actualHours,
            priority,
            progress: autoProgress,
            milestones: typeof milestones === 'string' ? milestones.trim() : milestones,
            frontendTech: frontendTech.trim(),
            backendTech: backendTech.trim(),
            databaseTech: databaseTech.trim(),
            gitUrl: gitUrl.trim(),
            liveUrl: liveUrl.trim(),
            stagingUrl: stagingUrl.trim(),
            projectDoc,
            reqDoc,
            internalNotes: internalNotes.trim(),
            createdBy,
            createdDate,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed');
      toast.success(editId ? 'Project updated' : 'Project created');
      navigate('/projects');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
          <Loader2 size={18} className="animate-spin text-rose-600" /> Loading project details...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/projects')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{editId ? 'Edit Project' : 'Create Project'}</h1>
          <p className="text-sm text-slate-500 mt-0.5">Configure project details, team assignment, timeline, planning, and technical stack.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Project Details */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">1. Project Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Project ID (Auto)</label>
              <input type="text" readOnly value={projectCode} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Project Name *</label>
              <input type="text" required value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="e.g. EMS Cloud Portal" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Client Name</label>
              <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Internal or Client Name" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Project Type</label>
              <select value={projectType} onChange={(e) => setProjectType(e.target.value)} className={inputCls}>
                {PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Project Category</label>
              <select value={projectCategory} onChange={(e) => setProjectCategory(e.target.value)} className={inputCls}>
                {PROJECT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Project Description</label>
              <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Project scope and objectives..." className={inputCls} />
            </div>
          </div>
        </section>

        {/* 2. Team Assignment */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">2. Team Assignment</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Project Manager *</label>
              <select required value={projectManager} onChange={(e) => setProjectManager(e.target.value)} className={inputCls}>
                <option value="">Select Project Manager</option>
                {employees.map((e) => <option key={e.id} value={e.name}>{e.name} ({e.id})</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Team Leader</label>
              <select value={teamLeader} onChange={(e) => setTeamLeader(e.target.value)} className={inputCls}>
                <option value="">Select Team Leader</option>
                {employees.map((e) => <option key={e.id} value={e.name}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>UI/UX Designer</label>
              <select value={uiUxDesigner} onChange={(e) => setUiUxDesigner(e.target.value)} className={inputCls}>
                <option value="">Select Designer</option>
                {employees.map((e) => <option key={e.id} value={e.name}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>QA Tester</label>
              <select value={qaTester} onChange={(e) => setQaTester(e.target.value)} className={inputCls}>
                <option value="">Select QA Tester</option>
                {employees.map((e) => <option key={e.id} value={e.name}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Business Analyst</label>
              <select value={businessAnalyst} onChange={(e) => setBusinessAnalyst(e.target.value)} className={inputCls}>
                <option value="">Select Business Analyst</option>
                {employees.map((e) => <option key={e.id} value={e.name}>{e.name}</option>)}
              </select>
            </div>
          </div>
          <div className="relative">
            <label className={labelCls}>Assigned Developers (Multiple Select)</label>
            <button
              type="button"
              onClick={() => setDevDropdownOpen((p) => !p)}
              className={`${inputCls} text-left flex items-center justify-between cursor-pointer`}
            >
              <span className={assignedDevs.length ? 'text-slate-800' : 'text-slate-400'}>
                {assignedDevs.length > 0
                  ? `${assignedDevs.length} Developer(s) Selected`
                  : 'Select Assigned Developers'}
              </span>
              <span className="text-xs text-slate-400">▼</span>
            </button>
            {devDropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setDevDropdownOpen(false)} />
                <div className="absolute z-20 mt-1 w-full max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg p-1.5 space-y-0.5">
                  {employees.map((e) => {
                    const idVal = e.id || e.employee_id;
                    const checked = assignedDevs.includes(idVal);
                    return (
                      <button
                        key={idVal}
                        type="button"
                        onClick={() => toggleDev(idVal)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer ${checked ? 'bg-rose-50 text-rose-700' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                      >
                        <span>{e.name} ({idVal})</span>
                        {checked && <span className="font-bold">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {assignedDevs.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {assignedDevs.map((id) => {
                  const emp = employees.find((x) => (x.id || x.employee_id) === id);
                  return (
                    <span key={id} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                      {emp?.name || id}
                      <button type="button" onClick={() => toggleDev(id)} className="hover:text-rose-900 cursor-pointer">×</button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 3. Project Timeline & 4. Project Planning */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">3. Timeline &amp; 4. Planning</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Start Date *</label>
              <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Due Date *</label>
              <input type="date" required value={deadline} onChange={(e) => setDeadline(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Estimated Hours</label>
              <input type="text" value={estimatedHours} onChange={(e) => setEstimatedHours(e.target.value)} placeholder="e.g. 240 Hours" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Actual Hours (Auto)</label>
              <input type="text" readOnly value={`${actualHours} Hours`} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Project Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputCls}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Project Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Project Progress (Auto)</label>
              <input type="text" readOnly value={`${autoProgress}%`} className={`${inputCls} bg-slate-50 text-slate-500 font-semibold`} />
            </div>
            <div>
              <label className={labelCls}>Project Milestones</label>
              <input type="text" value={milestones} onChange={(e) => setMilestones(e.target.value)} placeholder="e.g. Phase 1 MVP, UAT" className={inputCls} />
            </div>
          </div>
        </section>

        {/* 5. Technical Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">5. Technical Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Frontend Technology</label>
              <input type="text" value={frontendTech} onChange={(e) => setFrontendTech(e.target.value)} placeholder="React, TypeScript, Tailwind" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Backend Technology</label>
              <input type="text" value={backendTech} onChange={(e) => setBackendTech(e.target.value)} placeholder="Node.js, Express" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Database</label>
              <input type="text" value={databaseTech} onChange={(e) => setDatabaseTech(e.target.value)} placeholder="PostgreSQL" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Git Repository URL</label>
              <input type="url" value={gitUrl} onChange={(e) => setGitUrl(e.target.value)} placeholder="https://github.com/..." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Live Project URL</label>
              <input type="url" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://app.company.com" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Staging URL</label>
              <input type="url" value={stagingUrl} onChange={(e) => setStagingUrl(e.target.value)} placeholder="https://staging.company.com" className={inputCls} />
            </div>
          </div>
        </section>

        {/* 6. Additional Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">6. Additional Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Project Documents</label>
              <input type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) setProjectDoc(f.name); }} className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-rose-50 file:text-rose-700" />
            </div>
            <div>
              <label className={labelCls}>Requirements Document</label>
              <input type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) setReqDoc(f.name); }} className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-rose-50 file:text-rose-700" />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Internal Notes</label>
              <textarea rows={2} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} placeholder="Internal notes..." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Created By (Auto)</label>
              <input type="text" readOnly value={createdBy} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Created Date (Auto)</label>
              <input type="text" readOnly value={createdDate} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => navigate('/projects')} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer">
            {saving ? 'Saving...' : editId ? 'Update Project' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  );
}
