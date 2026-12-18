import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

const CATEGORIES = ['Development', 'Designing', 'Testing', 'Bug Fixing', 'Documentation', 'Research', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const STATUSES = ['Pending', 'Assigned', 'In Progress', 'Completed'];

export default function AssignTaskPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const baseUrl = API_BASE;

  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);

  // A. Project Information
  const [projectName, setProjectName] = useState('');
  const [projectId, setProjectId] = useState('');
  const [projectManager, setProjectManager] = useState('');

  // B. Employee Information
  const [assignedToId, setAssignedToId] = useState('');
  const [assignedToName, setAssignedToName] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [teamGroup, setTeamGroup] = useState('');

  // C. Task Information
  const [taskCode, setTaskCode] = useState(() => `TSK-${Date.now().toString().slice(-6)}`);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Development');
  const [priority, setPriority] = useState('Medium');

  // D. Schedule Information
  const [assignedDate, setAssignedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [deadline, setDeadline] = useState('');

  // E. Additional Information
  const [instructions, setInstructions] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [attachment, setAttachment] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [notes, setNotes] = useState('');

  // F. Task Status
  const [status, setStatus] = useState('Assigned');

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
      fetch(`${baseUrl}/tasks/${encodeURIComponent(editId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (res?.success && res?.data) {
            const d = res.data;
            const dt = d.details || {};
            setTaskCode(d.taskCode || editId);
            setTitle(d.title || '');
            setProjectName(d.projectName || '');
            setAssignedToId(d.assignedToId || '');
            setAssignedToName(d.assignedToName || '');
            setPriority(d.priority || 'Medium');
            setDueDate(d.dueDate || '');
            setStatus(d.status || 'Assigned');
            setProjectId(dt.projectId || '');
            setProjectManager(dt.projectManager || '');
            setDepartment(dt.department || '');
            setDesignation(dt.designation || '');
            setTeamGroup(dt.teamGroup || '');
            setDescription(dt.description || '');
            setCategory(dt.category || 'Development');
            if (dt.assignedDate) setAssignedDate(dt.assignedDate);
            if (dt.startDate) setStartDate(dt.startDate);
            setEstimatedHours(dt.estimatedHours || '');
            setDeadline(dt.deadline || '');
            setInstructions(dt.instructions || '');
            setRequiredSkills(dt.requiredSkills || '');
            setAttachment(dt.attachment || '');
            setNotes(dt.notes || '');
          }
        })
        .catch(() => toast.error('Failed to load task'))
        .finally(() => setLoading(false));
    }
  }, [baseUrl, editId]);

  const handleEmployeeSelect = (empId: string) => {
    setAssignedToId(empId);
    const emp = employees.find((e) => (e.id || e.employee_id) === empId);
    if (emp) {
      setAssignedToName(emp.name || empId);
      setDepartment(emp.department || '');
      setDesignation(emp.designation || '');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !assignedToId || !title.trim()) {
      toast.error('Project Name, Employee, and Task Title are required');
      return;
    }

    setSaving(true);
    try {
      const url = editId ? `${baseUrl}/tasks/${encodeURIComponent(editId)}` : `${baseUrl}/tasks`;
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskCode,
          title: title.trim(),
          projectName: projectName.trim(),
          assignedToId,
          assignedToName,
          priority,
          dueDate: dueDate || null,
          status,
          details: {
            projectId: projectId.trim(),
            projectManager: projectManager.trim(),
            department,
            designation,
            teamGroup: teamGroup.trim(),
            description: description.trim(),
            category,
            assignedDate,
            startDate,
            estimatedHours: estimatedHours.trim(),
            deadline,
            instructions: instructions.trim(),
            requiredSkills: requiredSkills.trim(),
            attachment,
            notes: notes.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed to assign task');
      toast.success(editId ? 'Task updated successfully' : 'Task assigned successfully');
      navigate('/tasks');
    } catch (err: any) {
      toast.error(err.message || 'Failed to assign task');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
          <Loader2 size={18} className="animate-spin text-rose-600" /> Loading task details...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/tasks')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{editId ? 'Edit Task' : 'Assign Task'}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Assign sprint tasks with project, schedule, skills, and status details.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* A. Project Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">A. Project Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Project Name *</label>
              <input type="text" required value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="e.g. EMS Platform" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Project ID</label>
              <input type="text" value={projectId} onChange={(e) => setProjectId(e.target.value)} placeholder="e.g. PRJ-101" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Project Manager</label>
              <input type="text" value={projectManager} onChange={(e) => setProjectManager(e.target.value)} placeholder="Manager Name" className={inputCls} />
            </div>
          </div>
        </section>

        {/* B. Employee Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">B. Employee Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Select Employee *</label>
              <select required value={assignedToId} onChange={(e) => handleEmployeeSelect(e.target.value)} className={inputCls}>
                <option value="">Select Employee</option>
                {employees.map((e) => {
                  const idVal = e.id || e.employee_id;
                  if (loading) {
                    return (
                      <div className="flex items-center justify-center py-16">
                        <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
                          <Loader2 size={18} className="animate-spin text-rose-600" /> Loading task details...
                        </div>
                      </div>
                    );
                  }

                  return (
                    <option key={idVal} value={idVal}>
                      {e.name} ({idVal})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className={labelCls}>Employee ID (Auto-filled)</label>
              <input type="text" readOnly value={assignedToId} className={`${inputCls} `} />
            </div>
            <div>
              <label className={labelCls}>Department (Auto-filled)</label>
              <input type="text" readOnly value={department} className={`${inputCls} `} />
            </div>
            <div>
              <label className={labelCls}>Designation (Auto-filled)</label>
              <input type="text" readOnly value={designation} className={`${inputCls} `} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Team / Assigned Group</label>
              <input type="text" value={teamGroup} onChange={(e) => setTeamGroup(e.target.value)} placeholder="e.g. Backend API Squad" className={inputCls} />
            </div>
          </div>
        </section>

        {/* C. Task Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">C. Task Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Task ID (Auto-generated)</label>
              <input type="text" readOnly value={taskCode} className={`${inputCls} `} />
            </div>
            <div>
              <label className={labelCls}>Task Title *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Build Leave Approval API" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Task Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Task Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputCls}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Task Description</label>
              <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detailed task requirements..." className={inputCls} />
            </div>
          </div>
        </section>

        {/* D. Schedule Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">D. Schedule Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Assigned Date</label>
              <input type="date" value={assignedDate} onChange={(e) => setAssignedDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Estimated Hours</label>
              <input type="text" value={estimatedHours} onChange={(e) => setEstimatedHours(e.target.value)} placeholder="e.g. 8 Hours" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Task Deadline</label>
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>F. Task Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* E. Additional Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">E. Additional Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Required Skills</label>
              <input type="text" value={requiredSkills} onChange={(e) => setRequiredSkills(e.target.value)} placeholder="e.g. React, TypeScript, PostgreSQL" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Attach Files / Documents</label>
              <input
                type="file"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setAttachmentName(f.name);
                  const reader = new FileReader();
                  reader.onload = () => setAttachment(String(reader.result || ''));
                  reader.readAsDataURL(f);
                }}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-rose-50 file:text-rose-700"
              />
              {attachmentName && <div className="text-[11px] text-emerald-600 mt-1">Attached: {attachmentName}</div>}
            </div>
            <div>
              <label className={labelCls}>Task Instructions</label>
              <textarea rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Step-by-step instructions..." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Additional Notes</label>
              <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any extra remarks..." className={inputCls} />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => navigate('/tasks')} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer">
            {saving ? 'Saving...' : editId ? 'Update Task' : 'Assign Task'}
          </button>
        </div>
      </form>
    </div>
  );
}
