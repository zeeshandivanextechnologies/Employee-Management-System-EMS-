import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  ShieldCheck,
  Users,
  KeyRound,
  Plus,
  Search,
  Download,
  Eye,
  Pencil,
  Copy,
  Trash2,
  Power,
  X,
  Check,
  Lock,
  History,
  UserCheck,
  Briefcase,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface RoleRecord {
  id: string;
  name: string;
  code: string;
  description: string;
  category: 'System' | 'HR' | 'Finance' | 'Operations' | 'Custom';
  department: string;
  level: 'Executive' | 'Manager' | 'Lead' | 'Staff';
  icon: string;
  color: string;
  status: 'Active' | 'Inactive' | 'Draft';
  isSystem?: boolean;
  modulePermissions: Record<string, string[]>;
  additionalActions: string[];
  dataAccessScope:
    | 'All Company Data'
    | 'Own Department'
    | 'Own Branch'
    | 'Own Team'
    | 'Assigned Employees'
    | 'Own Profile Only'
    | 'Custom Data Access';
  advancedPermissions: string[];
  restrictions: {
    allowedIps: string;
    loginTime: string;
    expiryDate: string;
    maxSessionMinutes: number;
    restrictedModules: string[];
    require2FA: boolean;
    branchRestriction: string;
    departmentRestriction: string;
  };
  assignedUserIds: string[];
  assignmentStartDate: string;
  assignmentExpiryDate: string;
  isDefaultRole: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface EmployeeItem {
  id: string;
  name: string;
  email: string;
  department: string;
  roleId: string;
}

interface RoleAuditLog {
  id: string;
  roleId: string;
  roleName: string;
  action: string;
  actor: string;
  timestamp: string;
  details: string;
}

const MODULES_CONFIG: Record<string, string[]> = {
  Dashboard: ['View'],
  Employee: ['View', 'Create', 'Edit', 'Delete'],
  Attendance: ['View', 'Create', 'Edit', 'Delete', 'Approve'],
  Leave: ['View', 'Create', 'Edit', 'Delete', 'Approve'],
  Payroll: ['View', 'Create', 'Edit', 'Delete', 'Approve'],
  Department: ['View', 'Create', 'Edit', 'Delete'],
  Recruitment: ['View', 'Create', 'Edit', 'Delete', 'Approve'],
  Performance: ['View', 'Create', 'Edit', 'Delete', 'Approve'],
  Reports: ['View'],
  Settings: ['View', 'Create', 'Edit', 'Delete'],
};

const ADDITIONAL_ACTIONS = ['Reject', 'Import', 'Export', 'Download', 'Print', 'Assign', 'Publish', 'Archive', 'Restore'];
const DATA_SCOPES: RoleRecord['dataAccessScope'][] = [
  'All Company Data',
  'Own Department',
  'Own Branch',
  'Own Team',
  'Assigned Employees',
  'Own Profile Only',
  'Custom Data Access',
];
const ADVANCED_PERMS = [
  'Manage Users',
  'Create Users',
  'Delete Users',
  'Assign Roles',
  'Manage Permissions',
  'Change User Roles',
  'View Salary Information',
  'View Bank Details',
  'View Personal Documents',
  'Manage Company Settings',
  'View Audit Logs',
  'Export Sensitive Data',
];

const ICON_OPTIONS = ['ShieldCheck', 'Shield', 'Users', 'UserCheck', 'Briefcase', 'User'];
const COLOR_OPTIONS = ['#7c3aed', '#2563eb', '#059669', '#0d9488', '#d97706', '#dc2626', '#64748b'];

function emptyRole(): Omit<RoleRecord, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'> {
  return {
    name: '',
    code: '',
    description: '',
    category: 'Custom',
    department: 'All Departments',
    level: 'Staff',
    icon: 'Shield',
    color: '#7c3aed',
    status: 'Active',
    modulePermissions: { Dashboard: ['View'] },
    additionalActions: [],
    dataAccessScope: 'Own Department',
    advancedPermissions: [],
    restrictions: {
      allowedIps: '*',
      loginTime: '00:00 - 23:59',
      expiryDate: '',
      maxSessionMinutes: 240,
      restrictedModules: [],
      require2FA: false,
      branchRestriction: 'All Branches',
      departmentRestriction: 'All Departments',
    },
    assignedUserIds: [],
    assignmentStartDate: new Date().toISOString().slice(0, 10),
    assignmentExpiryDate: '',
    isDefaultRole: false,
  };
}

function renderRoleIcon(icon: string, size = 16) {
  switch (icon) {
    case 'ShieldCheck':
      return <ShieldCheck size={size} />;
    case 'Users':
      return <Users size={size} />;
    case 'UserCheck':
      return <UserCheck size={size} />;
    case 'Briefcase':
      return <Briefcase size={size} />;
    case 'User':
      return <User size={size} />;
    default:
      return <Shield size={size} />;
  }
}

export default function RolesPermissions() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<RoleAuditLog[]>([]);
  const [modulesConfig, setModulesConfig] = useState<Record<string, string[]>>({});
  const [stats, setStats] = useState({ totalRoles: 0, activeRoles: 0, totalPermissions: 0, assignedUsers: 0 });
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'roles' | 'permissions' | 'assignments' | 'logs'>('roles');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'users' | 'permissions'>('name');

  // Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyRole());
  const [empSearch, setEmpSearch] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [detailRole, setDetailRole] = useState<RoleRecord | null>(null);

  const fetchRoles = async () => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/roles`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok) {
        setRoles(data.roles || []);
        setEmployees(data.employees || []);
        setAuditLogs(data.auditLogs || []);
        if (data.modulesConfig) setModulesConfig(data.modulesConfig);
        if (data.stats) setStats(data.stats);
      } else {
        toast.error(data?.error || 'Failed to load roles from backend');
      }
    } catch {
      toast.error('Failed to load roles from backend');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const countPerms = (r: RoleRecord) =>
    Object.values(r.modulePermissions).reduce((s, a) => s + a.length, 0) +
    r.additionalActions.length +
    r.advancedPermissions.length;

  const filteredRoles = useMemo(() => {
    return roles
      .filter((r) => {
        if (search && !r.name.toLowerCase().includes(search.toLowerCase()) && !r.code.toLowerCase().includes(search.toLowerCase())) {
          return false;
        }
        if (statusFilter !== 'All' && r.status !== statusFilter) return false;
        if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
        if (deptFilter !== 'All' && r.department !== deptFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'users') return b.assignedUserIds.length - a.assignedUserIds.length;
        if (sortBy === 'permissions') return countPerms(b) - countPerms(a);
        return a.name.localeCompare(b.name);
      });
  }, [roles, search, statusFilter, categoryFilter, deptFilter, sortBy]);

  const openCreate = () => {
    navigate('/roles/create');
  };

  const openEdit = (role: RoleRecord) => {
    navigate(`/roles/edit/${role.id}`);
  };

  const handleSaveRole = async (statusOverride?: 'Active' | 'Draft') => {
    if (!form.name.trim()) {
      toast.error('Role Name is required');
      return;
    }
    const token = localStorage.getItem('ems_token');
    const payload = { ...form, status: statusOverride || form.status };
    const url = editingId ? `${baseUrl}/super-admin/roles/${editingId}` : `${baseUrl}/super-admin/roles`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save role');
        return;
      }
      toast.success(editingId ? 'Role updated successfully' : 'Role created successfully');
      setEditorOpen(false);
      fetchRoles();
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  const handleDuplicate = async (role: RoleRecord) => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/roles/${role.id}/duplicate`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success(`Duplicated ${role.name}`);
        fetchRoles();
      }
    } catch {
      toast.error('Failed to duplicate role');
    }
  };

  const handleToggleStatus = async (role: RoleRecord) => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/roles/${role.id}/status`, {
        method: 'PATCH',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Cannot change status');
        return;
      }
      toast.success(`Role marked ${data.role.status}`);
      fetchRoles();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (role: RoleRecord) => {
    if (!window.confirm(`Are you sure you want to delete role "${role.name}"?`)) return;
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/roles/${role.id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Cannot delete role');
        return;
      }
      toast.success(`Deleted ${role.name}`);
      if (detailRole?.id === role.id) setDetailRole(null);
      fetchRoles();
    } catch {
      toast.error('Failed to delete role');
    }
  };

  const handleExportRoles = () => {
    const blob = new Blob([JSON.stringify(filteredRoles, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-roles-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Roles exported');
  };

  const toggleModulePerm = (mod: string, action: string) => {
    setForm((prev) => {
      const current = prev.modulePermissions[mod] || [];
      const next = current.includes(action) ? current.filter((a) => a !== action) : [...current, action];
      return {
        ...prev,
        modulePermissions: { ...prev.modulePermissions, [mod]: next },
      };
    });
  };

  const toggleListValue = (list: string[], val: string) =>
    list.includes(val) ? list.filter((v) => v !== val) : [...list, val];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Roles &amp; Permissions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage enterprise roles, granular module permissions, data access scopes, and security restrictions.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportRoles}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download size={16} /> Export Roles
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer shadow-sm"
          >
            <Plus size={16} /> Create Role
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Roles', value: stats.totalRoles, icon: <Shield size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Active Roles', value: stats.activeRoles, icon: <ShieldCheck size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Total Permissions', value: stats.totalPermissions, icon: <KeyRound size={20} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Assigned Users', value: stats.assignedUsers, icon: <Users size={20} />, color: 'text-amber-600 bg-amber-50' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{card.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{String(card.value).padStart(2, '0')}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}>{card.icon}</div>
          </div>
        ))}
      </div>

      {/* Main Page Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'roles', label: 'All Roles' },
          { id: 'permissions', label: 'Permissions' },
          { id: 'assignments', label: 'User Assignments' },
          { id: 'logs', label: 'Access Logs' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition ${
              activeTab === t.id ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: All Roles */}
      {activeTab === 'roles' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {/* Filters */}
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search role name or code..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/30"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option value="All">Status: All</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Draft">Draft</option>
              </select>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option value="All">Category: All</option>
                <option value="System">System</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Operations">Operations</option>
                <option value="Custom">Custom</option>
              </select>
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option value="All">Dept: All</option>
                <option value="Executive">Executive</option>
                <option value="IT & Admin">IT & Admin</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Finance">Finance</option>
                <option value="Engineering">Engineering</option>
              </select>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm">
                <option value="name">Sort: Name</option>
                <option value="users">Sort: Users</option>
                <option value="permissions">Sort: Permissions</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Role Name</th>
                  <th className="px-5 py-3.5 font-semibold">Category / Dept</th>
                  <th className="px-5 py-3.5 font-semibold">Users</th>
                  <th className="px-5 py-3.5 font-semibold">Permissions</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-400">Loading roles...</td>
                  </tr>
                ) : filteredRoles.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-400">No roles match your filters.</td>
                  </tr>
                ) : (
                  filteredRoles.map((role) => (
                    <tr key={role.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: role.color }}
                          >
                            {renderRoleIcon(role.icon, 16)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                              {role.name}
                              {role.isSystem && <Lock size={12} className="text-violet-600" />}
                            </div>
                            <div className="text-xs text-slate-400">{role.code}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {role.category} · <span className="text-slate-400">{role.department}</span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">{role.assignedUserIds.length}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        {role.isSystem ? 'Full' : countPerms(role)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            role.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : role.status === 'Draft'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {role.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => setDetailRole(role)} title="View Details" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer">
                            <Eye size={16} />
                          </button>
                          <button onClick={() => openEdit(role)} title="Edit Role" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer">
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => handleDuplicate(role)} title="Duplicate Role" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer">
                            <Copy size={16} />
                          </button>
                          <button onClick={() => handleToggleStatus(role)} title="Activate / Deactivate" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer">
                            <Power size={16} />
                          </button>
                          <button onClick={() => handleDelete(role)} title="Delete Role" className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer">
                            <Trash2 size={16} />
                          </button>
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

      {/* Tab 2: Permission Master */}
      {activeTab === 'permissions' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Complete Permission Master</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(modulesConfig).map(([mod, actions]) => (
              <div key={mod} className="p-4 rounded-xl border border-slate-200">
                <div className="font-semibold text-slate-900 mb-2">{mod} Module</div>
                <div className="flex flex-wrap gap-2">
                  {actions.map((act) => (
                    <span key={act} className="px-2.5 py-1 rounded-lg bg-violet-50 text-violet-700 text-xs font-semibold">
                      {mod.toLowerCase()}.{act.toLowerCase()}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: User Assignments */}
      {activeTab === 'assignments' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Employee</th>
                <th className="px-5 py-3.5 font-semibold">Email</th>
                <th className="px-5 py-3.5 font-semibold">Department</th>
                <th className="px-5 py-3.5 font-semibold">Assigned Roles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((emp) => {
                const empRoles = roles.filter((r) => r.assignedUserIds.includes(emp.id));
                return (
                  <tr key={emp.id}>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{emp.name}</td>
                    <td className="px-5 py-3.5 text-slate-600">{emp.email}</td>
                    <td className="px-5 py-3.5 text-slate-600">{emp.department}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {empRoles.length > 0 ? (
                          empRoles.map((r) => (
                            <span key={r.id} className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-50 text-violet-700">
                              {r.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">Unassigned</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 4: Access Logs */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <History size={18} /> Role &amp; Permission Audit Logs
          </h2>
          <div className="divide-y divide-slate-100">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="font-semibold text-slate-900">{log.action}</span>{' '}
                  <span className="text-violet-600 font-medium">({log.roleName})</span>
                  <p className="text-xs text-slate-500 mt-0.5">{log.details} · by {log.actor}</p>
                </div>
                <span className="text-xs text-slate-400">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create / Edit Role 6-Section Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{editingId ? 'Edit Role' : 'Create New Role'}</h2>
                <p className="text-xs text-slate-500">Configure all 6 sections: Basic Info, Module Permissions, Data Scope, Advanced, Restrictions &amp; Assignment.</p>
              </div>
              <button onClick={() => setEditorOpen(false)} className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-8 text-sm">
              {/* Section 1: Basic Information */}
              <section className="space-y-4">
                <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">1. Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Role Name *</label>
                    <input
                      value={form.name}
                      onChange={(e) => {
                        const name = e.target.value;
                        setForm((p) => ({
                          ...p,
                          name,
                          code: editingId ? p.code : name.toUpperCase().replace(/[^A-Z0-9]+/g, '_'),
                        }));
                      }}
                      placeholder="e.g. Regional HR Lead"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Role Code (Auto)</label>
                    <input
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value as RoleRecord['status'] })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Role Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value as RoleRecord['category'] })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    >
                      <option value="System">System</option>
                      <option value="HR">HR</option>
                      <option value="Finance">Finance</option>
                      <option value="Operations">Operations</option>
                      <option value="Custom">Custom</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Department</label>
                    <select
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    >
                      <option>All Departments</option>
                      <option>Executive</option>
                      <option>IT & Admin</option>
                      <option>Human Resources</option>
                      <option>Finance</option>
                      <option>Engineering</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Role Level</label>
                    <select
                      value={form.level}
                      onChange={(e) => setForm({ ...form, level: e.target.value as RoleRecord['level'] })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    >
                      <option>Executive</option>
                      <option>Manager</option>
                      <option>Lead</option>
                      <option>Staff</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Role Icon</label>
                    <div className="flex gap-2">
                      {ICON_OPTIONS.map((ic) => (
                        <button
                          key={ic}
                          type="button"
                          onClick={() => setForm({ ...form, icon: ic })}
                          className={`p-2.5 rounded-xl border cursor-pointer ${
                            form.icon === ic ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          {renderRoleIcon(ic, 16)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Role Color</label>
                    <div className="flex gap-2">
                      {COLOR_OPTIONS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setForm({ ...form, color: c })}
                          className={`w-8 h-8 rounded-full cursor-pointer flex items-center justify-center text-white ${
                            form.color === c ? 'ring-2 ring-offset-2 ring-slate-900' : ''
                          }`}
                          style={{ backgroundColor: c }}
                        >
                          {form.color === c && <Check size={14} />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Role Description</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe responsibilities and scope..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </section>

              {/* Section 2: Module-wise Permissions */}
              <section className="space-y-4">
                <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">2. Module-wise Permissions</h3>
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-2.5">Module</th>
                        {['View', 'Create', 'Edit', 'Delete', 'Approve'].map((act) => (
                          <th key={act} className="px-4 py-2.5 text-center">{act}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {Object.entries(MODULES_CONFIG).map(([mod, allowed]) => (
                        <tr key={mod}>
                          <td className="px-4 py-2.5 font-semibold text-slate-800">{mod}</td>
                          {['View', 'Create', 'Edit', 'Delete', 'Approve'].map((act) => (
                            <td key={act} className="px-4 py-2.5 text-center">
                              {allowed.includes(act) ? (
                                <input
                                  type="checkbox"
                                  checked={(form.modulePermissions[mod] || []).includes(act)}
                                  onChange={() => toggleModulePerm(mod, act)}
                                  className="w-4 h-4 accent-violet-600 cursor-pointer"
                                />
                              ) : (
                                <span className="text-slate-300">-</span>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">Additional Permission Actions</label>
                  <div className="flex flex-wrap gap-2">
                    {ADDITIONAL_ACTIONS.map((act) => {
                      const active = form.additionalActions.includes(act);
                      return (
                        <button
                          key={act}
                          type="button"
                          onClick={() => setForm({ ...form, additionalActions: toggleListValue(form.additionalActions, act) })}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            active ? 'bg-violet-600 text-white border-violet-600' : 'border-slate-200 text-slate-600'
                          }`}
                        >
                          {act}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Section 3: Data Access Control */}
              <section className="space-y-3">
                <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">3. Data Access Control</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {DATA_SCOPES.map((scope) => (
                    <label
                      key={scope}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer ${
                        form.dataAccessScope === scope ? 'border-violet-600 bg-violet-50/60' : 'border-slate-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name="dataScope"
                        checked={form.dataAccessScope === scope}
                        onChange={() => setForm({ ...form, dataAccessScope: scope })}
                        className="accent-violet-600"
                      />
                      <span className="text-xs font-semibold text-slate-800">{scope}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* Section 4: Advanced Permissions */}
              <section className="space-y-3">
                <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">4. Advanced Permissions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {ADVANCED_PERMS.map((perm) => (
                    <label key={perm} className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.advancedPermissions.includes(perm)}
                        onChange={() => setForm({ ...form, advancedPermissions: toggleListValue(form.advancedPermissions, perm) })}
                        className="w-4 h-4 accent-violet-600"
                      />
                      <span className="text-xs font-medium text-slate-700">{perm}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* Section 5: Role Restrictions */}
              <section className="space-y-4">
                <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">5. Role Restrictions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Allowed Login IPs</label>
                    <input
                      value={form.restrictions.allowedIps}
                      onChange={(e) => setForm({ ...form, restrictions: { ...form.restrictions, allowedIps: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Login Time Restrictions</label>
                    <input
                      value={form.restrictions.loginTime}
                      onChange={(e) => setForm({ ...form, restrictions: { ...form.restrictions, loginTime: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Max Session Duration (mins)</label>
                    <input
                      type="number"
                      value={form.restrictions.maxSessionMinutes}
                      onChange={(e) => setForm({ ...form, restrictions: { ...form.restrictions, maxSessionMinutes: Number(e.target.value) || 60 } })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Role Expiry Date</label>
                    <input
                      type="date"
                      value={form.restrictions.expiryDate}
                      onChange={(e) => setForm({ ...form, restrictions: { ...form.restrictions, expiryDate: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Branch Restrictions</label>
                    <input
                      value={form.restrictions.branchRestriction}
                      onChange={(e) => setForm({ ...form, restrictions: { ...form.restrictions, branchRestriction: e.target.value } })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="flex items-center pt-5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.restrictions.require2FA}
                        onChange={(e) => setForm({ ...form, restrictions: { ...form.restrictions, require2FA: e.target.checked } })}
                        className="w-4 h-4 accent-violet-600"
                      />
                      <span className="text-xs font-semibold text-slate-700">Require Two-Factor Authentication (2FA)</span>
                    </label>
                  </div>
                </div>
              </section>

              {/* Section 6: Role Assignment */}
              <section className="space-y-4">
                <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">6. Role Assignment</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Search Employees</label>
                    <input
                      value={empSearch}
                      onChange={(e) => setEmpSearch(e.target.value)}
                      placeholder="Filter employees..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Assignment Start Date</label>
                    <input
                      type="date"
                      value={form.assignmentStartDate}
                      onChange={(e) => setForm({ ...form, assignmentStartDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Assignment Expiry Date</label>
                    <input
                      type="date"
                      value={form.assignmentExpiryDate}
                      onChange={(e) => setForm({ ...form, assignmentExpiryDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 max-h-40 overflow-y-auto p-2 border border-slate-200 rounded-xl">
                  {employees
                    .filter((e) => e.name.toLowerCase().includes(empSearch.toLowerCase()))
                    .map((emp) => (
                      <label key={emp.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.assignedUserIds.includes(emp.id)}
                          onChange={() => setForm({ ...form, assignedUserIds: toggleListValue(form.assignedUserIds, emp.id) })}
                          className="accent-violet-600"
                        />
                        <div className="truncate">
                          <div className="text-xs font-semibold text-slate-800 truncate">{emp.name}</div>
                          <div className="text-[11px] text-slate-400 truncate">{emp.department}</div>
                        </div>
                      </label>
                    ))}
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isDefaultRole}
                    onChange={(e) => setForm({ ...form, isDefaultRole: e.target.checked })}
                    className="w-4 h-4 accent-violet-600"
                  />
                  <span className="text-xs font-semibold text-slate-700">Set as Default Role for new employees</span>
                </label>
              </section>
            </div>

            {/* Bottom Actions */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSaveRole('Draft')}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Preview Role
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveRole('Active')}
                  className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer"
                >
                  {editingId ? 'Update Role' : 'Create Role'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">Role Preview: {form.name || 'Untitled'}</h3>
              <button onClick={() => setPreviewOpen(false)} className="p-1 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="text-xs space-y-2 text-slate-600">
              <p><strong>Code:</strong> {form.code || 'AUTO'}</p>
              <p><strong>Category / Dept:</strong> {form.category} · {form.department}</p>
              <p><strong>Data Scope:</strong> {form.dataAccessScope}</p>
              <p><strong>Assigned Users:</strong> {form.assignedUserIds.length}</p>
              <p><strong>2FA Required:</strong> {form.restrictions.require2FA ? 'Yes' : 'No'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Role Details Modal */}
      {detailRole && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: detailRole.color }}>
                  {renderRoleIcon(detailRole.icon, 20)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{detailRole.name}</h3>
                  <p className="text-xs text-slate-500">{detailRole.code} · {detailRole.category} · {detailRole.department}</p>
                </div>
              </div>
              <button onClick={() => setDetailRole(null)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"><X size={18} /></button>
            </div>
            <p className="text-sm text-slate-600">{detailRole.description}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50"><span className="text-slate-400 block">Users</span><strong className="text-slate-900">{detailRole.assignedUserIds.length}</strong></div>
              <div className="p-3 rounded-xl bg-slate-50"><span className="text-slate-400 block">Permissions</span><strong className="text-slate-900">{detailRole.isSystem ? 'Full' : countPerms(detailRole)}</strong></div>
              <div className="p-3 rounded-xl bg-slate-50"><span className="text-slate-400 block">Data Scope</span><strong className="text-slate-900">{detailRole.dataAccessScope}</strong></div>
              <div className="p-3 rounded-xl bg-slate-50"><span className="text-slate-400 block">2FA</span><strong className="text-slate-900">{detailRole.restrictions.require2FA ? 'Required' : 'Optional'}</strong></div>
            </div>
            <div className="text-xs text-slate-500 flex flex-wrap gap-4">
              <span>Created By: <strong>{detailRole.createdBy}</strong></span>
              <span>Created: <strong>{detailRole.createdAt}</strong></span>
              <span>Updated: <strong>{detailRole.updatedAt}</strong></span>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
              <button onClick={() => { setDetailRole(null); openEdit(detailRole); }} className="px-3.5 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">Edit Role</button>
              <button onClick={() => handleDuplicate(detailRole)} className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">Duplicate Role</button>
              <button onClick={() => handleToggleStatus(detailRole)} className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">
                {detailRole.status === 'Active' ? 'Deactivate Role' : 'Activate Role'}
              </button>
              <button onClick={() => handleDelete(detailRole)} className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold cursor-pointer">Delete Role</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
