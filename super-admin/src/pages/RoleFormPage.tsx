import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  Shield,
  ShieldCheck,
  Users,
  UserCheck,
  Briefcase,
  User,
  Check,
  X,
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
}

interface EmployeeItem {
  id: string;
  name: string;
  email: string;
  department: string;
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

function emptyRole(): Omit<RoleRecord, 'id'> {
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

export default function RoleFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [form, setForm] = useState(emptyRole());
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [modulesConfig, setModulesConfig] = useState<Record<string, string[]>>({});
  const [additionalActions, setAdditionalActions] = useState<string[]>([]);
  const [dataScopes, setDataScopes] = useState<RoleRecord['dataAccessScope'][]>([]);
  const [advancedPerms, setAdvancedPerms] = useState<string[]>([]);
  const [departments, setDepartments] = useState<string[]>(['All Departments']);
  const [empSearch, setEmpSearch] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    fetch(`${baseUrl}/super-admin/roles`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setEmployees(data.employees || []);
        if (data.modulesConfig) setModulesConfig(data.modulesConfig);
        if (data.additionalActions) setAdditionalActions(data.additionalActions);
        if (data.dataScopes) setDataScopes(data.dataScopes);
        if (data.advancedPerms) setAdvancedPerms(data.advancedPerms);
        if (data.departments) setDepartments(data.departments);
        if (id) {
          const found = (data.roles || []).find((r: RoleRecord) => r.id === id);
          if (found) {
            setForm({
              name: found.name,
              code: found.code,
              description: found.description,
              category: found.category,
              department: found.department,
              level: found.level,
              icon: found.icon,
              color: found.color,
              status: found.status,
              isSystem: found.isSystem,
              modulePermissions: found.modulePermissions,
              additionalActions: found.additionalActions,
              dataAccessScope: found.dataAccessScope,
              advancedPermissions: found.advancedPermissions,
              restrictions: found.restrictions,
              assignedUserIds: found.assignedUserIds,
              assignmentStartDate: found.assignmentStartDate,
              assignmentExpiryDate: found.assignmentExpiryDate,
              isDefaultRole: found.isDefaultRole,
            });
          } else {
            toast.error('Role not found');
            navigate('/roles');
          }
        }
      })
      .catch(() => toast.error('Failed to load role data'))
      .finally(() => setLoading(false));
  }, [id, baseUrl, navigate]);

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

  const handleSaveRole = async (statusOverride?: 'Active' | 'Draft') => {
    if (!form.name.trim()) {
      toast.error('Role Name is required');
      return;
    }
    const token = localStorage.getItem('ems_token');
    const payload = { ...form, status: statusOverride || form.status };
    const url = id ? `${baseUrl}/super-admin/roles/${id}` : `${baseUrl}/super-admin/roles`;
    const method = id ? 'PUT' : 'POST';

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
      toast.success(id ? 'Role updated successfully' : 'Role created successfully');
      navigate('/roles');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading role configuration...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full pb-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/roles')}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{id ? 'Edit Role' : 'Create New Role'}</h1>
            <p className="text-sm text-slate-500">
              Configure all 6 sections: Basic Info, Module Permissions, Data Scope, Advanced, Restrictions &amp; Assignment.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-8 text-sm">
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
                    code: id ? p.code : name.toUpperCase().replace(/[^A-Z0-9]+/g, '_'),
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
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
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
                    className={`p-2.5 rounded-xl border cursor-pointer ${form.icon === ic ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-200 text-slate-600'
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
                    className={`w-8 h-8 rounded-full cursor-pointer flex items-center justify-center text-white ${form.color === c ? 'ring-2 ring-offset-2 ring-slate-900' : ''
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
                {Object.entries(modulesConfig).map(([mod, allowed]) => (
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
              {additionalActions.map((act) => {
                const active = form.additionalActions.includes(act);
                return (
                  <button
                    key={act}
                    type="button"
                    onClick={() => setForm({ ...form, additionalActions: toggleListValue(form.additionalActions, act) })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${active ? 'bg-violet-600 text-white border-violet-600' : 'border-slate-200 text-slate-600'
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
            {dataScopes.map((scope) => (
              <label
                key={scope}
                className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer ${form.dataAccessScope === scope ? 'border-violet-600 bg-violet-50/60' : 'border-slate-200'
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
            {advancedPerms.map((perm) => (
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
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 max-h-44 overflow-y-auto p-2 border border-slate-200 rounded-xl">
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

        {/* Bottom Actions */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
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
              onClick={() => navigate('/roles')}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSaveRole('Active')}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer"
            >
              {id ? 'Update Role' : 'Create Role'}
            </button>
          </div>
        </div>
      </div>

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
    </div>
  );
}
