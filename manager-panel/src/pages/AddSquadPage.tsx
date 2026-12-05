import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeItem {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
}

export default function AddSquadPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState('');
  const [squadType, setSquadType] = useState('Development');
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');
  const [leaderId, setLeaderId] = useState('');
  const [assistantLeaderId, setAssistantLeaderId] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [empSearch, setEmpSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/employees`, { headers }),
      id ? fetch(`${baseUrl}/squads`, { headers }) : Promise.resolve(null),
    ])
      .then(async ([eRes, sRes]) => {
        if (eRes.ok) {
          const ed = await eRes.json();
          setEmployees(ed.employees || []);
        }
        if (sRes && sRes.ok) {
          const sd = await sRes.json();
          const found = (sd.squads || []).find((s: any) => s.id === id);
          if (found) {
            setName(found.name || '');
            setDescription(found.description || '');
            setDepartment(found.department || '');
            setLeaderId(found.leaderId || '');
            setSelectedIds((found.members || []).map((m: any) => m.employeeId));
          }
        }
      })
      .catch(() => toast.error('Failed to load squad form data'))
      .finally(() => setLoading(false));
  }, [id, baseUrl]);

  const departments = useMemo(
    () => Array.from(new Set(employees.map((e) => e.department).filter(Boolean))),
    [employees]
  );

  const toggleMember = (empId: string) => {
    setSelectedIds((prev) => (prev.includes(empId) ? prev.filter((x) => x !== empId) : [...prev, empId]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Squad Name is required');
      return;
    }
    const leader = employees.find((emp) => emp.id === leaderId);
    const members = employees
      .filter((emp) => selectedIds.includes(emp.id))
      .map((emp) => ({ employeeId: emp.id, employeeName: emp.name }));

    const token = localStorage.getItem('ems_token');
    const url = id ? `${baseUrl}/squads/${id}` : `${baseUrl}/squads`;
    const method = id ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: name.trim(),
          description,
          department,
          leaderId,
          leaderName: leader?.name || '',
          members,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save squad');
        return;
      }
      toast.success(id ? 'Squad updated successfully' : 'Squad created successfully');
      navigate('/my-team');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading squad data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/my-team')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{id ? 'Edit Squad' : 'Add Squad'}</h1>
          <p className="text-sm text-slate-500">Create a team squad, assign a team leader, and select members.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 text-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Squad Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Core Frontend Squad"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Select Department</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            >
              <option value="">All / General</option>
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Squad Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe squad goals and responsibilities..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Squad Type</label>
            <select value={squadType} onChange={(e) => setSquadType(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option>Development</option>
              <option>Testing</option>
              <option>Design</option>
              <option>Operations</option>
              <option>Support</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Squad Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as 'Active' | 'Inactive')} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Select Team Leader *</label>
            <select
              value={leaderId}
              onChange={(e) => setLeaderId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            >
              <option value="">-- Select Team Leader --</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.designation || emp.department})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Assistant Team Lead</label>
            <select
              value={assistantLeaderId}
              onChange={(e) => setAssistantLeaderId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            >
              <option value="">-- Optional Assistant Lead --</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.designation || emp.department})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-500">
              Select Employees ({selectedIds.length} selected)
            </label>
            <div className="relative w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={empSearch}
                onChange={(e) => setEmpSearch(e.target.value)}
                placeholder="Search employees..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-56 overflow-y-auto p-2 border border-slate-200 rounded-xl">
            {employees
              .filter((e) => e.name.toLowerCase().includes(empSearch.toLowerCase()))
              .map((emp) => (
                <label key={emp.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(emp.id)}
                    onChange={() => toggleMember(emp.id)}
                    className="accent-indigo-600"
                  />
                  <div className="truncate">
                    <div className="text-xs font-semibold text-slate-800 truncate">{emp.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">{emp.department}</div>
                  </div>
                </label>
              ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => navigate('/my-team')}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            {id ? 'Update Squad' : 'Create Squad'}
          </button>
        </div>
      </form>
    </div>
  );
}
