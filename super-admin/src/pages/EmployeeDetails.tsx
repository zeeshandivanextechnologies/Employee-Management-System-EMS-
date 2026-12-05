import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  ShieldCheck,
  FileCheck,
  History,
  Lock,
  Archive,
  BarChart3,
  Download,
  Search,
  Eye,
  X,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeRecord {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  joining_date?: string;
  status: 'Active' | 'Inactive' | 'Resigned' | 'Archived' | string;
  profile_data?: Record<string, any>;
}

type TabKey =
  | 'all'
  | 'verification'
  | 'logs'
  | 'access'
  | 'archived'
  | 'stats'
  | 'highlights';

export default function EmployeeDetails() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedEmp, setSelectedEmp] = useState<EmployeeRecord | null>(null);
  const [verifiedIds, setVerifiedIds] = useState<Record<string, boolean>>({});
  const [accessMap, setAccessMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    fetch(`${baseUrl}/employees`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.employees) {
          setEmployees(data.employees);
          const acc: Record<string, boolean> = {};
          const ver: Record<string, boolean> = {};
          data.employees.forEach((e: EmployeeRecord) => {
            acc[e.id] = e.status === 'Active';
            ver[e.id] = Boolean(e.profile_data?.verified ?? true);
          });
          setAccessMap(acc);
          setVerifiedIds(ver);
        }
      })
      .catch(() => toast.error('Failed to load employees'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const departments = useMemo(
    () => Array.from(new Set(['All', ...employees.map((e) => e.department).filter(Boolean)])),
    [employees]
  );

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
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
  }, [employees, statusFilter, deptFilter, search]);

  const deptStats = useMemo(() => {
    const map: Record<string, number> = {};
    employees.forEach((e) => {
      const d = e.department || 'Unassigned';
      map[d] = (map[d] || 0) + 1;
    });
    return Object.entries(map);
  }, [employees]);

  const handleExportReport = () => {
    const blob = new Blob([JSON.stringify(filteredEmployees, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-employees-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Employee report downloaded');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employee Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor employee profiles, document verification, login activity, access control, and reports.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Download size={16} /> Employee Reports
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'All Employees', value: employees.length, icon: <Users size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Active', value: employees.filter((e) => e.status === 'Active').length, icon: <UserCheck size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Verified Profiles', value: Object.values(verifiedIds).filter(Boolean).length, icon: <ShieldCheck size={20} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Resigned / Archived', value: employees.filter((e) => e.status === 'Resigned' || e.status === 'Archived').length, icon: <Archive size={20} />, color: 'text-amber-600 bg-amber-50' },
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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'all', label: 'All Employees', icon: <Users size={14} /> },
          { id: 'verification', label: 'Employee Verification', icon: <FileCheck size={14} /> },
          { id: 'logs', label: 'Activity & Login Logs', icon: <History size={14} /> },
          { id: 'access', label: 'Access Management', icon: <Lock size={14} /> },
          { id: 'archived', label: 'Archived Employees', icon: <Archive size={14} /> },
          { id: 'stats', label: 'Employee Statistics', icon: <BarChart3 size={14} /> },
          { id: 'highlights', label: 'Highlights', icon: <Sparkles size={14} /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: All Employees */}
      {tab === 'all' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, ID, or email..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option value="All">Status: All</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Resigned">Resigned</option>
              </select>
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
                {departments.map((d) => (
                  <option key={d} value={d}>{d === 'All' ? 'Department: All' : d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Designation</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading employees...</td></tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No employees found.</td></tr>
                ) : (
                  filteredEmployees.map((emp, idx) => (
                    <tr key={emp.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{emp.name}</div>
                        <div className="text-xs text-slate-400">{emp.id} · {emp.email}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{emp.department}</td>
                      <td className="px-4 py-3 text-slate-600">{emp.designation}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {emp.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => setSelectedEmp(emp)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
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

      {/* Tab 2: Verification */}
      {tab === 'verification' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-slate-900">Employee Document Verification</h2>
          <div className="divide-y divide-slate-100">
            {employees.map((emp) => (
              <div key={emp.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{emp.name} ({emp.id})</div>
                  <div className="text-xs text-slate-400">{emp.department} · {emp.email}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedIds((p) => ({ ...p, [emp.id]: !p[emp.id] }));
                    toast.success(`Verification updated for ${emp.name}`);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    verifiedIds[emp.id] ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {verifiedIds[emp.id] ? 'Verified' : 'Mark Verified'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Activity & Login Logs */}
      {tab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-slate-900">Employee Activity &amp; Login History</h2>
          <div className="divide-y divide-slate-100 text-sm">
            {employees.map((emp) => (
              <div key={emp.id} className="py-3 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-900">{emp.name}</span>{' '}
                  <span className="text-xs text-slate-500">({emp.email})</span>
                  <p className="text-xs text-slate-400 mt-0.5">Last Login: Today, 09:45 AM · Profile synced with HR</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">Active Session</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Access Management */}
      {tab === 'access' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-slate-900">Account Access Control</h2>
          <div className="divide-y divide-slate-100">
            {employees.map((emp) => (
              <div key={emp.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{emp.name}</div>
                  <div className="text-xs text-slate-400">{emp.designation} · {emp.department}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const nextVal = !accessMap[emp.id];
                    const token = localStorage.getItem('ems_token');
                    try {
                      const res = await fetch(`${baseUrl}/employees/${emp.id}/access`, {
                        method: 'PATCH',
                        headers: {
                          'Content-Type': 'application/json',
                          ...(token ? { Authorization: `Bearer ${token}` } : {}),
                        },
                        body: JSON.stringify({ enabled: nextVal, email: emp.email }),
                      });
                      if (!res.ok) {
                        toast.error('Failed to update access');
                        return;
                      }
                      setAccessMap((p) => ({ ...p, [emp.id]: nextVal }));
                      toast.success(`Access ${nextVal ? 'enabled' : 'disabled'} for ${emp.name}`);
                    } catch {
                      toast.error('Unable to reach backend');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                    accessMap[emp.id] ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {accessMap[emp.id] ? 'Access Enabled' : 'Access Disabled'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Archived */}
      {tab === 'archived' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-bold text-slate-900 mb-3">Archived / Resigned Employees</h2>
          {employees.filter((e) => e.status === 'Resigned' || e.status === 'Archived').length === 0 ? (
            <p className="text-sm text-slate-400">No archived or resigned employees.</p>
          ) : (
            employees
              .filter((e) => e.status === 'Resigned' || e.status === 'Archived')
              .map((e) => (
                <div key={e.id} className="py-2 border-b border-slate-100 text-sm">
                  <strong>{e.name}</strong> ({e.id}) — {e.department}
                </div>
              ))
          )}
        </div>
      )}

      {/* Tab 6: Statistics */}
      {tab === 'stats' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Department-wise Employee Count</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {deptStats.map(([dept, count]) => (
              <div key={dept} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">{dept}</span>
                <span className="text-lg font-bold text-violet-600">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 7: Highlights */}
      {tab === 'highlights' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'Probation Employees', desc: 'Employees currently in probation period', count: 0 },
            { title: 'Upcoming Birthdays', desc: 'Employee birthdays this month', count: 0 },
            { title: 'Work Anniversary', desc: 'Joining anniversaries this month', count: 0 },
            { title: 'Recently Joined', desc: 'Newly onboarded employees', count: employees.length },
            { title: 'Recently Resigned', desc: 'Employees in notice / resigned', count: employees.filter((e) => e.status === 'Resigned').length },
            { title: 'Incomplete Profiles', desc: 'Profiles missing documents or details', count: employees.filter((e) => !e.joining_date).length },
          ].map((h) => (
            <div key={h.title} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="text-xs font-semibold text-slate-400 uppercase">{h.title}</div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{h.count}</div>
              <p className="text-xs text-slate-500 mt-1">{h.desc}</p>
            </div>
          ))}
        </div>
      )}

      {/* Employee Profile Modal */}
      {selectedEmp && (() => {
        const p = (selectedEmp.profile_data || {}) as Record<string, any>;
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
              {/* Gradient Banner Header */}
              <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {p.avatarUrl || p.avatar || p.photo ? (
                    <img
                      src={p.avatarUrl || p.avatar || p.photo}
                      alt={selectedEmp.name}
                      className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white/40 shrink-0 bg-white"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xs text-white font-bold text-xl flex items-center justify-center ring-2 ring-white/30 shrink-0">
                      {selectedEmp.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-xl font-bold">{selectedEmp.name}</h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        selectedEmp.status === 'Active' ? 'bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-300/40' : 'bg-white/20 text-white'
                      }`}>
                        {selectedEmp.status}
                      </span>
                      {verifiedIds[selectedEmp.id] && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-400/20 text-sky-100 ring-1 ring-sky-300/40">
                          <ShieldCheck size={12} /> Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-violet-100 mt-1">
                      {selectedEmp.id} · {selectedEmp.designation || 'Employee'} · {selectedEmp.department}
                    </p>
                    <p className="text-xs text-violet-200 mt-0.5">{selectedEmp.email}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedEmp(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-xs bg-slate-50/50">
                {/* Summary Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    <span className="text-slate-400 block">Joining Date</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">
                      {(() => {
                        const raw = selectedEmp.joining_date || p.joiningDate || p.dateOfJoining;
                        if (!raw) return 'N/A';
                        const dt = new Date(raw);
                        return Number.isNaN(dt.getTime())
                          ? String(raw)
                          : dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
                      })()}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    <span className="text-slate-400 block">Employment Type</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">{p.employeeType || 'Full Time'}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    <span className="text-slate-400 block">Verification</span>
                    <strong className={`text-sm mt-0.5 block ${verifiedIds[selectedEmp.id] ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {verifiedIds[selectedEmp.id] ? 'Verified' : 'Pending'}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                    <span className="text-slate-400 block">Portal Access</span>
                    <strong className={`text-sm mt-0.5 block ${accessMap[selectedEmp.id] ? 'text-violet-600' : 'text-rose-600'}`}>
                      {accessMap[selectedEmp.id] ? 'Enabled' : 'Disabled'}
                    </strong>
                  </div>
                </div>

                {/* Personal & Work Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Personal Information</h4>
                    {[
                      ['Phone', p.phone || p.mobile || p.mobileNumber || p.contactNumber],
                      ['Date of Birth', p.dob || p.dateOfBirth],
                      ['Gender', p.gender],
                      ['Blood Group', p.bloodGroup],
                      ['Marital Status', p.maritalStatus],
                      ['Emergency Contact', p.emergencyContact || p.emergencyContactNumber || p.emergencyPhone],
                      ['Address', p.address || p.currentAddress || p.permanentAddress],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between gap-4 py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-400 shrink-0">{k}</span>
                        <span className="text-slate-800 font-medium text-right">{v || '—'}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Work &amp; Reporting</h4>
                    {[
                      ['Branch', p.branch || 'Head Office'],
                      ['Work Shift', p.workShift || 'General (09:30 - 18:30)'],
                      ['Reporting Manager', p.reportingManager],
                      ['Work Location', p.workLocation],
                      ['PAN / UAN', `${p.pan || p.panNumber || '—'} / ${p.uan || p.uanNumber || '—'}`],
                      ['Role', p.userRole || 'Employee'],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between gap-4 py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-400 shrink-0">{k}</span>
                        <span className="text-slate-800 font-medium text-right">{v || '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bank & Salary */}
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div><span className="text-slate-400 block">CTC / Salary</span><strong className="text-slate-900 text-sm">{p.salary || p.ctc || 'As per grade'}</strong></div>
                  <div><span className="text-slate-400 block">Bank Name</span><strong className="text-slate-900 text-sm">{p.bankName || '—'}</strong></div>
                  <div><span className="text-slate-400 block">Account / IFSC</span><strong className="text-slate-900 text-sm">{[p.accountNumber || p.bankAccountNumber, p.ifscCode || p.ifsc].filter(Boolean).join(' / ') || '—'}</strong></div>
                </div>

                {/* Education, Experience & Documents */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Education &amp; Experience</h4>
                    {[
                      ['Qualification', p.qualification || p.education],
                      ['Skills', p.skills],
                      ['Previous Company', p.previousCompany],
                      ['Total Experience', p.totalExperience],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between gap-4 py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-400 shrink-0">{k}</span>
                        <span className="text-slate-800 font-medium text-right">{v || '—'}</span>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Documents Status</h4>
                    {[
                      { label: 'Aadhaar Card', uploaded: Boolean(p.aadhaarDoc || p.aadhaar) },
                      { label: 'PAN Card', uploaded: Boolean(p.panDoc || p.pan || p.panNumber) },
                      { label: 'Resume / CV', uploaded: Boolean(p.resumeDoc || p.resume) },
                      { label: 'Bank Passbook', uploaded: Boolean(p.bankDoc || p.accountNumber || p.bankAccountNumber) },
                    ].map((doc) => (
                      <div key={doc.label} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-600">{doc.label}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${doc.uploaded ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                          {doc.uploaded ? 'Uploaded' : 'Not Uploaded'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedIds((prev) => ({ ...prev, [selectedEmp.id]: !prev[selectedEmp.id] }));
                    toast.success(`Verification updated for ${selectedEmp.name}`);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {verifiedIds[selectedEmp.id] ? 'Unverify Profile' : 'Verify Profile'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedEmp(null)}
                  className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
