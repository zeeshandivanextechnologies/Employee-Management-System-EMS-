import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { GitFork, Search, User, Users } from 'lucide-react';
import { API_BASE } from '../services/api';
import PageLoader from '../components/PageLoader';

interface OrgEmployee {
  id: string;
  name: string;
  department: string;
  designation: string;
  status: string;
  manager: string;
}

export default function OrgChart() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<OrgEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [deptFilter, setDeptFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/employees`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.employees)) {
          setEmployees(
            d.employees.map((e: any) => ({
              id: e.id,
              name: e.name || 'Employee',
              department: e.department || 'General',
              designation: e.designation || 'Team Member',
              status: e.status || 'Active',
              manager:
                e.profile_data?.reportingManager ||
                e.profile_data?.manager ||
                e.reporting_manager ||
                '',
            }))
          );
        }
      })
      .catch(() => toast.error('Unable to load organization chart'))
      .finally(() => setLoading(false));
  }, []);

  const departments = useMemo(() => {
    const s = new Set<string>();
    employees.forEach((e) => s.add(e.department));
    return ['All', ...Array.from(s).sort()];
  }, [employees]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      if (deptFilter !== 'All' && e.department !== deptFilter) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.manager.toLowerCase().includes(q)
      );
    });
  }, [employees, deptFilter, search]);

  const deptGroups = useMemo(() => {
    const map: Record<string, { managers: Record<string, OrgEmployee[]>; members: OrgEmployee[] }> = {};
    filtered.forEach((emp) => {
      if (!map[emp.department]) {
        map[emp.department] = { managers: {}, members: [] };
      }
      const mgr = emp.manager.trim();
      if (mgr) {
        if (!map[emp.department].managers[mgr]) map[emp.department].managers[mgr] = [];
        map[emp.department].managers[mgr].push(emp);
      } else {
        map[emp.department].members.push(emp);
      }
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            <GitFork className="text-rose-600" size={24} />
            Company Org Chart
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Visual hierarchy of departments, reporting managers, and team members.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-600">
          <Users size={15} className="text-rose-600" />
          {filtered.length} Employees • {deptGroups.length} Departments
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee, designation, or manager..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
          />
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white cursor-pointer"
        >
          {departments.map((d) => (
            <option key={d} value={d}>
              {d === 'All' ? 'All Departments' : d}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <PageLoader text="Loading organization chart..." />
      ) : deptGroups.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-400">
          No employees found for the selected filter.
        </div>
      ) : (
        <div className="space-y-6">
          {deptGroups.map(([dept, group]) => {
            const mgrEntries = Object.entries(group.managers);
            return (
              <div
                key={dept}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5"
              >
                {/* Department Root Node */}
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold">
                    {dept}
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {mgrEntries.reduce((s, [, list]) => s + list.length, 0) + group.members.length} member(s)
                  </span>
                </div>

                {/* Managers → Direct Reports */}
                {mgrEntries.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {mgrEntries.map(([mgrName, team]) => (
                      <div
                        key={mgrName}
                        className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-3"
                      >
                        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200/80">
                          <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                            <User size={15} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-slate-500 font-semibold">Reporting Manager</p>
                            <p className="text-sm font-bold text-slate-900 truncate">{mgrName}</p>
                          </div>
                        </div>

                        <div className="pl-4 border-l-2 border-rose-200 space-y-2">
                          {team.map((emp) => (
                            <button
                              key={emp.id}
                              type="button"
                              onClick={() => navigate(`/employee-profile/${emp.id}`)}
                              className="w-full text-left bg-white rounded-xl border border-slate-200/80 p-3 hover:border-rose-300 transition cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-900 truncate">{emp.name}</span>
                                <span className="text-[10px] font-mono text-slate-400 shrink-0">{emp.id}</span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">{emp.designation}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Unassigned / Top-level Members */}
                {group.members.length > 0 && (
                  <div className="space-y-2">
                    {mgrEntries.length > 0 && (
                      <p className="text-xs font-semibold text-slate-500">Department Members</p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {group.members.map((emp) => (
                        <button
                          key={emp.id}
                          type="button"
                          onClick={() => navigate(`/employee-profile/${emp.id}`)}
                          className="text-left bg-slate-50 rounded-xl border border-slate-200/80 p-3 hover:border-rose-300 hover:bg-white transition cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 truncate">{emp.name}</span>
                            <span className="text-[10px] font-mono text-slate-400 shrink-0">{emp.id}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">{emp.designation}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
