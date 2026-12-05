import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeItem {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  status: string;
  profile_data?: Record<string, any>;
}

interface SquadItem {
  id: string;
  name: string;
  department: string;
}

export default function AddMemberPage() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [squads, setSquads] = useState<SquadItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Step 1
  const [empId, setEmpId] = useState('');
  // Step 2
  const [squadId, setSquadId] = useState('');
  const [teamRole, setTeamRole] = useState<'Team Member' | 'Team Lead'>('Team Member');
  const [assignmentType, setAssignmentType] = useState<'Primary' | 'Temporary'>('Primary');
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  // Step 3
  const [project, setProject] = useState('');
  const [workArea, setWorkArea] = useState('');
  const [responsibility, setResponsibility] = useState('');
  const [allocation, setAllocation] = useState('100');
  const [workingHours, setWorkingHours] = useState('8');
  // Step 4
  const [notifyEmployee, setNotifyEmployee] = useState(true);
  const [notifyLead, setNotifyLead] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/employees`, { headers }),
      fetch(`${baseUrl}/squads`, { headers }),
    ])
      .then(async ([eRes, sRes]) => {
        if (eRes.ok) {
          const ed = await eRes.json();
          setEmployees((ed.employees || []).filter((e: EmployeeItem) => e.status !== 'Inactive'));
        }
        if (sRes.ok) {
          const sd = await sRes.json();
          setSquads(sd.squads || []);
        }
      })
      .catch(() => toast.error('Failed to load employees or squads'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const selectedEmp = useMemo(() => employees.find((e) => e.id === empId), [employees, empId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp || !squadId) {
      toast.error('Please select both Employee and Squad');
      return;
    }
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/squads/${squadId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          employeeId: selectedEmp.id,
          employeeName: selectedEmp.name,
          teamRole,
          assignmentType,
          effectiveFrom,
          reason,
          project,
          workArea,
          responsibility,
          allocation,
          workingHours,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to assign member');
        return;
      }
      toast.success(`${selectedEmp.name} assigned to squad`);
      navigate('/team-members');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading meeting details...</p>
      </div>
    );

  }

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/team-members')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Add Team Member</h1>
          <p className="text-sm text-slate-500">Assign an existing employee to a squad and define their work allocation.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-8 text-sm">
        {/* Step 1: Employee Details */}
        <section className="space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Step 1 · Employee Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 mb-1">Select Employee *</label>
              <select value={empId} onChange={(e) => setEmpId(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option value="">-- Select Registered Employee --</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.id} – {e.name} ({e.department})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Employee ID</label>
              <input value={selectedEmp?.id || ''} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Department</label>
              <input value={selectedEmp?.department || ''} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Designation</label>
              <input value={selectedEmp?.designation || ''} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Employment Type</label>
              <input value={selectedEmp?.profile_data?.employeeType || 'Full Time'} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50" />
            </div>
          </div>
        </section>

        {/* Step 2: Team Assignment */}
        <section className="space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Step 2 · Team Assignment</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Select Squad *</label>
              <select value={squadId} onChange={(e) => setSquadId(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option value="">-- Select Squad --</option>
                {squads.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.department || 'General'})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Team Role *</label>
              <select value={teamRole} onChange={(e) => setTeamRole(e.target.value as any)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option value="Team Member">Team Member</option>
                <option value="Team Lead">Team Lead</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Assignment Type *</label>
              <select value={assignmentType} onChange={(e) => setAssignmentType(e.target.value as any)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option value="Primary">Primary</option>
                <option value="Temporary">Temporary</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Effective From *</label>
              <input type="date" value={effectiveFrom} onChange={(e) => setEffectiveFrom(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 mb-1">Assignment Reason</label>
              <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. New sprint allocation" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>
        </section>

        {/* Step 3: Work Assignment */}
        <section className="space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Step 3 · Work Assignment</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Project</label>
              <input value={project} onChange={(e) => setProject(e.target.value)} placeholder="e.g. EMS Portal v2" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Work Area / Module</label>
              <input value={workArea} onChange={(e) => setWorkArea(e.target.value)} placeholder="e.g. Frontend UI" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Work Allocation (%)</label>
              <input type="number" min={10} max={100} value={allocation} onChange={(e) => setAllocation(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Expected Working Hours / Day</label>
              <input type="number" min={1} max={16} value={workingHours} onChange={(e) => setWorkingHours(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 mb-1">Job Responsibility</label>
              <textarea rows={2} value={responsibility} onChange={(e) => setResponsibility(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>
        </section>

        {/* Step 4: Confirmation */}
        <section className="space-y-3">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Step 4 · Confirmation</h3>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={notifyEmployee} onChange={(e) => setNotifyEmployee(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
              <span className="text-xs font-semibold text-slate-700">Send notification to employee</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={notifyLead} onChange={(e) => setNotifyLead(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
              <span className="text-xs font-semibold text-slate-700">Notify Team Lead</span>
            </label>
          </div>
        </section>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
          <button type="button" onClick={() => navigate('/team-members')} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
            Assign Member
          </button>
        </div>
      </form>
    </div>
  );
}
