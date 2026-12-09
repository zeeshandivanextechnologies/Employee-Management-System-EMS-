import { useEffect, useMemo, useState } from 'react';
import { Users, UserCheck, UserX, Search, Eye, Download, X } from 'lucide-react';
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

export default function EmployeeManagement() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<EmployeeItem | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    fetch(`${baseUrl}/employees`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.employees) setEmployees(d.employees);
      })
      .catch(() => toast.error('Failed to load employees'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const departments = useMemo(
    () => Array.from(new Set(['All', ...employees.map((e) => e.department).filter(Boolean)])),
    [employees]
  );

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      if (deptFilter !== 'All' && e.department !== deptFilter) return false;
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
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
  }, [employees, deptFilter, statusFilter, search]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-employees-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Employee directory exported');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employee Management</h1>
          <p className="text-sm text-slate-500 mt-1">Master directory of all {employees.length} registered employees.</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Download size={16} /> Export Directory
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Employees', value: employees.length, icon: <Users size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Active', value: employees.filter((e) => e.status === 'Active').length, icon: <UserCheck size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Inactive / Resigned', value: employees.filter((e) => e.status !== 'Active').length, icon: <UserX size={20} />, color: 'text-rose-600 bg-rose-50' },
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

      {/* Table */}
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
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
              {departments.map((d) => <option key={d} value={d}>{d === 'All' ? 'Department: All' : d}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
              <option value="All">Status: All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Resigned">Resigned</option>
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
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No employees found.</td></tr>
              ) : (
                filtered.map((emp, idx) => {
                  const p = emp.profile_data || {};
                  const avatar = p.profilePhoto || p.avatarUrl || p.avatar || p.photo;
                  const initials = emp.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {avatar ? (
                            <img src={avatar} alt={emp.name} className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0" />
                          ) : (
                            <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 font-bold text-xs flex items-center justify-center shrink-0">
                              {initials}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-slate-900">{emp.name}</div>
                            <div className="text-xs text-slate-400">{emp.id} · {emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{emp.department}</td>
                      <td className="px-4 py-3 text-slate-600">{emp.designation || '—'}</td>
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
                          onClick={() => setSelected(emp)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {selected && (() => {
        const p = (selected.profile_data || {}) as Record<string, any>;
        const avatar = p.profilePhoto || p.avatarUrl || p.avatar || p.photo;
        const initials = selected.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between">
                <div className="flex items-center gap-4">
                  {avatar ? (
                    <img src={avatar} alt={selected.name} className="w-14 h-14 rounded-2xl object-cover ring-2 ring-white/40 bg-white shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-white/20 text-white font-bold text-lg flex items-center justify-center shrink-0">{initials}</div>
                  )}
                  <div>
                    <h3 className="text-xl font-bold">{selected.name}</h3>
                    <p className="text-xs text-violet-100 mt-0.5">{selected.id} · {selected.designation} · {selected.department}</p>
                    <p className="text-xs text-violet-200 mt-0.5">{selected.email}</p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
              </div>
              <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-50/50">
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Personal Info</h4>
                  <p><span className="text-slate-400">Phone:</span> {p.phone || p.mobile || p.mobileNumber || '—'}</p>
                  <p><span className="text-slate-400">Address:</span> {p.address || p.currentAddress || p.permanentAddress || '—'}</p>
                  <p><span className="text-slate-400">DOB:</span> {p.dob || p.dateOfBirth || '—'}</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Work Info</h4>
                  <p><span className="text-slate-400">Status:</span> {selected.status}</p>
                  <p><span className="text-slate-400">Joining Date:</span> {selected.joining_date ? new Date(selected.joining_date).toLocaleDateString('en-IN') : '—'}</p>
                  <p><span className="text-slate-400">Branch:</span> {p.branch || 'Head Office'}</p>
                </div>
              </div>
              <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end">
                <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">Close</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
