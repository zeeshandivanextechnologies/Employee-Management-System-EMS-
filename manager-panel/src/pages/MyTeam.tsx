import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  CalendarOff,
  Layers,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeItem {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  joining_date?: string;
  status: string;
  profile_data?: Record<string, any>;
}

interface SquadItem {
  id: string;
  name: string;
  description: string;
  department: string;
  leaderId: string;
  leaderName: string;
  members: Array<{ employeeId: string; employeeName: string }>;
}

export default function MyTeam() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [squads, setSquads] = useState<SquadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'members' | 'squads'>('members');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  const [selectedEmp, setSelectedEmp] = useState<EmployeeItem | null>(null);
  const [selectedSquad, setSelectedSquad] = useState<SquadItem | null>(null);

  const loadData = async () => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const [eRes, sRes] = await Promise.all([
        fetch(`${baseUrl}/employees`, { headers }),
        fetch(`${baseUrl}/squads`, { headers }),
      ]);
      if (eRes.ok) {
        const ed = await eRes.json();
        setEmployees(ed.employees || []);
      }
      if (sRes.ok) {
        const sd = await sRes.json();
        setSquads(sd.squads || []);
      }
    } catch {
      toast.error('Failed to load team data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getEmployeeSquad = (empId: string) => {
    const found = squads.find((s) => s.members.some((m) => m.employeeId === empId));
    return found ? found.name : 'Unassigned';
  };

  const departments = useMemo(
    () => Array.from(new Set(['All', ...employees.map((e) => e.department).filter(Boolean)])),
    [employees]
  );

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      if (deptFilter !== 'All' && e.department !== deptFilter) return false;
      if (
        search &&
        !e.name.toLowerCase().includes(search.toLowerCase()) &&
        !e.id.toLowerCase().includes(search.toLowerCase()) &&
        !e.email.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [employees, deptFilter, search]);

  const handleDeleteSquad = async (squad: SquadItem) => {
    if (!window.confirm(`Delete squad "${squad.name}"?`)) return;
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/squads/${squad.id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success('Squad deleted');
        setSelectedSquad(null);
        loadData();
      } else {
        toast.error('Failed to delete squad');
      }
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Team</h1>
          <p className="text-sm text-slate-500 mt-1">Manage team members, squads, leaders, and member assignments.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/my-team/add-squad')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer shadow-sm"
        >
          <Plus size={16} /> Add Squad
        </button>
      </div>

      {/* Team Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Employees', value: employees.length, icon: <Users size={20} />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Active Employees', value: employees.filter((e) => e.status === 'Active').length, icon: <UserCheck size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Employees on Leave', value: employees.filter((e) => e.status === 'On Leave').length, icon: <CalendarOff size={20} />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Total Squads', value: squads.length, icon: <Layers size={20} />, color: 'text-violet-600 bg-violet-50' },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">{c.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{String(c.value).padStart(2, '0')}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>{c.icon}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setTab('members')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            tab === 'members' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Team Members ({employees.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('squads')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            tab === 'squads' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          My Squads ({squads.length})
        </button>
      </div>

      {/* Tab 1: Team Members */}
      {tab === 'members' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee name, ID, or email..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
              {departments.map((d) => <option key={d} value={d}>{d === 'All' ? 'Department: All' : d}</option>)}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Designation</th>
                  <th className="px-4 py-3 font-semibold">Department / Squad</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading team members...</td></tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No employees found.</td></tr>
                ) : (
                  filteredEmployees.map((emp, idx) => (
                    <tr key={emp.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {emp.profile_data?.profilePhoto || emp.profile_data?.avatarUrl || emp.profile_data?.avatar || emp.profile_data?.photo ? (
                            <img
                              src={emp.profile_data?.profilePhoto || emp.profile_data?.avatarUrl || emp.profile_data?.avatar || emp.profile_data?.photo}
                              alt={emp.name}
                              className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                              {emp.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-slate-900">{emp.name}</div>
                            <div className="text-xs text-slate-400">{emp.id} · {emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{emp.designation || '-'}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {emp.department} · <span className="text-indigo-600 font-medium">{getEmployeeSquad(emp.id)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedEmp(emp)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: My Squads */}
      {tab === 'squads' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Squad Name</th>
                  <th className="px-4 py-3 font-semibold">Leader</th>
                  <th className="px-4 py-3 font-semibold">Members</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {squads.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No squads created yet. Click "Add Squad" to create one.</td></tr>
                ) : (
                  squads.map((sq, idx) => (
                    <tr key={sq.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{sq.name}</div>
                        <div className="text-xs text-slate-400">{sq.department || 'General'}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-700 font-medium">{sq.leaderName || 'Unassigned'}</td>
                      <td className="px-4 py-3 font-semibold text-indigo-600">{sq.members.length}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button onClick={() => setSelectedSquad(sq)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="View Squad"><Eye size={16} /></button>
                          <button onClick={() => navigate(`/my-team/edit-squad/${sq.id}`)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="Edit Squad"><Pencil size={16} /></button>
                          <button onClick={() => handleDeleteSquad(sq)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer" title="Delete Squad"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Employee Details Modal */}
      {selectedEmp && (() => {
        const p = (selectedEmp.profile_data || {}) as Record<string, any>;
        const avatar = p.profilePhoto || p.avatarUrl || p.avatar || p.photo;
        const initials = selectedEmp.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {avatar ? (
                    <img src={avatar} alt={selectedEmp.name} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white/40 bg-white shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-white/20 text-white font-bold text-xl flex items-center justify-center ring-2 ring-white/30 shrink-0">
                      {initials}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-xl font-bold">{selectedEmp.name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white">
                        {selectedEmp.status}
                      </span>
                    </div>
                    <p className="text-xs text-indigo-100 mt-1">{selectedEmp.id} · {selectedEmp.designation || 'Employee'} · {selectedEmp.department}</p>
                    <p className="text-xs text-indigo-200 mt-0.5">{selectedEmp.email}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedEmp(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
              </div>
              <div className="p-6 overflow-y-auto space-y-4 text-xs bg-slate-50/50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Personal Information</h4>
                    {[
                      ['Email', selectedEmp.email],
                      ['Phone', p.phone || p.mobile || p.mobileNumber || p.contactNumber],
                      ['Date of Birth', p.dob || p.dateOfBirth],
                      ['Gender', p.gender],
                      ['Blood Group', p.bloodGroup],
                      ['Emergency Contact', p.emergencyContact || p.emergencyContactNumber],
                      ['Address', p.address || p.currentAddress || p.permanentAddress],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between gap-4 py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-400 shrink-0">{k}</span>
                        <span className="text-slate-800 font-medium text-right">{v || '—'}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Professional Information</h4>
                    {[
                      ['Squad', getEmployeeSquad(selectedEmp.id)],
                      ['Branch', p.branch || 'Head Office'],
                      ['Work Shift', p.workShift || 'General (09:30 - 18:30)'],
                      ['Reporting Manager', p.reportingManager],
                      ['Employment Type', p.employeeType || 'Full Time'],
                      ['Joining Date', selectedEmp.joining_date ? new Date(selectedEmp.joining_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'],
                      ['Skills', p.skills],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between gap-4 py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-400 shrink-0">{k}</span>
                        <span className="text-slate-800 font-medium text-right">{v || '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end">
                <button onClick={() => setSelectedEmp(null)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">Close</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Squad Details Modal */}
      {selectedSquad && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-xl font-bold">{selectedSquad.name}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white">
                    {selectedSquad.members.length} Members
                  </span>
                </div>
                <p className="text-xs text-indigo-100 mt-1">
                  {selectedSquad.id} · {selectedSquad.department || 'General'} · Leader: {selectedSquad.leaderName || 'Unassigned'}
                </p>
              </div>
              <button onClick={() => setSelectedSquad(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-xs bg-slate-50/50">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Squad ID</span><strong className="text-slate-900 mt-0.5 block">{selectedSquad.id}</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Department</span><strong className="text-slate-900 mt-0.5 block">{selectedSquad.department || 'General'}</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Team Leader</span><strong className="text-indigo-600 mt-0.5 block">{selectedSquad.leaderName || 'Unassigned'}</strong></div>
              </div>

              {selectedSquad.description && (
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-1">
                  <h4 className="font-bold text-slate-900 text-sm">Squad Description</h4>
                  <p className="text-slate-600 leading-relaxed">{selectedSquad.description}</p>
                </div>
              )}

              <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
                  Squad Members ({selectedSquad.members.length})
                </h4>
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-100">
                  {selectedSquad.members.length === 0 ? (
                    <p className="py-3 text-slate-400">No members assigned.</p>
                  ) : (
                    selectedSquad.members.map((m) => (
                      <div key={m.employeeId} className="py-2 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center">
                            {m.employeeName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-800">{m.employeeName}</span>
                        </div>
                        <span className="text-slate-400">{m.employeeId}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end gap-2">
              <button onClick={() => navigate(`/my-team/edit-squad/${selectedSquad.id}`)} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">Edit / Manage Members</button>
              <button onClick={() => handleDeleteSquad(selectedSquad)} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 cursor-pointer">Delete Squad</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
