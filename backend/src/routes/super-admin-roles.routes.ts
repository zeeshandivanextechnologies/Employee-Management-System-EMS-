import { Router } from 'express';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth';
import { pool } from '../config/db';

const router = Router();

export type ModuleName =
  | 'Dashboard'
  | 'Employee'
  | 'Attendance'
  | 'Leave'
  | 'Payroll'
  | 'Department'
  | 'Recruitment'
  | 'Performance'
  | 'Reports'
  | 'Settings';

export interface RoleRecord {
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

interface RoleAuditLog {
  id: string;
  roleId: string;
  roleName: string;
  action: string;
  actor: string;
  timestamp: string;
  details: string;
}

const employeesList = [
  { id: 'emp-1', name: 'Super Admin', email: 'admin@company.com', department: 'Executive', roleId: 'role-1' },
  { id: 'emp-2', name: 'Rohan Sharma', email: 'rohan.sharma@company.com', department: 'IT & Admin', roleId: 'role-2' },
  { id: 'emp-3', name: 'Priya Nair', email: 'priya.nair@company.com', department: 'Human Resources', roleId: 'role-3' },
  { id: 'emp-4', name: 'Ananya Verma', email: 'ananya.verma@company.com', department: 'Human Resources', roleId: 'role-4' },
  { id: 'emp-5', name: 'Vikram Patel', email: 'vikram.patel@company.com', department: 'Finance', roleId: 'role-5' },
  { id: 'emp-6', name: 'Arjun Mehta', email: 'arjun.mehta@company.com', department: 'Engineering', roleId: 'role-6' },
  { id: 'emp-7', name: 'Sneha Kapoor', email: 'sneha.kapoor@company.com', department: 'Engineering', roleId: 'role-6' },
  { id: 'emp-8', name: 'Kabir Das', email: 'kabir.das@company.com', department: 'Sales', roleId: 'role-6' },
];

const rolesStore: RoleRecord[] = [
  {
    id: 'role-1',
    name: 'Super Admin',
    code: 'SUPER_ADMIN',
    description: 'Full unrestricted system access across all modules, settings, and security controls.',
    category: 'System',
    department: 'Executive',
    level: 'Executive',
    icon: 'ShieldCheck',
    color: '#7c3aed',
    status: 'Active',
    isSystem: true,
    modulePermissions: {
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
    },
    additionalActions: ['Reject', 'Import', 'Export', 'Download', 'Print', 'Assign', 'Publish', 'Archive', 'Restore'],
    dataAccessScope: 'All Company Data',
    advancedPermissions: [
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
    ],
    restrictions: {
      allowedIps: '*',
      loginTime: '00:00 - 23:59',
      expiryDate: '',
      maxSessionMinutes: 480,
      restrictedModules: [],
      require2FA: true,
      branchRestriction: 'All Branches',
      departmentRestriction: 'All Departments',
    },
    assignedUserIds: ['emp-1'],
    assignmentStartDate: '2026-01-01',
    assignmentExpiryDate: '',
    isDefaultRole: false,
    createdBy: 'System',
    createdAt: '2026-01-01',
    updatedAt: '2026-12-01',
  },
  {
    id: 'role-2',
    name: 'Manager Panel',
    code: 'MANAGER',
    description: 'Manages team operations, projects, attendance, leave approvals, and performance.',
    category: 'Operations',
    department: 'Engineering',
    level: 'Manager',
    icon: 'Briefcase',
    color: '#2563eb',
    status: 'Active',
    modulePermissions: {
      Dashboard: ['View'],
      Employee: ['View'],
      Attendance: ['View', 'Edit', 'Approve'],
      Leave: ['View', 'Edit', 'Approve'],
      Department: ['View'],
      Performance: ['View', 'Create', 'Edit', 'Approve'],
      Reports: ['View'],
    },
    additionalActions: ['Reject', 'Export', 'Download', 'Assign'],
    dataAccessScope: 'Own Team',
    advancedPermissions: ['View Audit Logs'],
    restrictions: {
      allowedIps: '*',
      loginTime: '08:00 - 22:00',
      expiryDate: '',
      maxSessionMinutes: 240,
      restrictedModules: ['Payroll', 'Settings'],
      require2FA: false,
      branchRestriction: 'All Branches',
      departmentRestriction: 'All Departments',
    },
    assignedUserIds: ['emp-2'],
    assignmentStartDate: '2026-02-01',
    assignmentExpiryDate: '',
    isDefaultRole: false,
    createdBy: 'Super Admin',
    createdAt: '2026-02-01',
    updatedAt: '2026-11-15',
  },
  {
    id: 'role-3',
    name: 'HR Panel',
    code: 'HR_ADMIN',
    description: 'Manages HR operations, recruitment, employee lifecycle, leave approvals, and performance.',
    category: 'HR',
    department: 'Human Resources',
    level: 'Manager',
    icon: 'Users',
    color: '#059669',
    status: 'Active',
    modulePermissions: {
      Dashboard: ['View'],
      Employee: ['View', 'Create', 'Edit'],
      Attendance: ['View', 'Edit', 'Approve'],
      Leave: ['View', 'Edit', 'Approve'],
      Payroll: ['View'],
      Department: ['View', 'Edit'],
      Recruitment: ['View', 'Create', 'Edit', 'Approve'],
      Performance: ['View', 'Create', 'Edit', 'Approve'],
      Reports: ['View'],
      Settings: ['View'],
    },
    additionalActions: ['Reject', 'Export', 'Download', 'Assign', 'Publish'],
    dataAccessScope: 'Own Department',
    advancedPermissions: ['View Personal Documents', 'View Salary Information'],
    restrictions: {
      allowedIps: '*',
      loginTime: '08:30 - 20:30',
      expiryDate: '',
      maxSessionMinutes: 240,
      restrictedModules: ['Settings'],
      require2FA: false,
      branchRestriction: 'All Branches',
      departmentRestriction: 'Human Resources',
    },
    assignedUserIds: ['emp-3', 'emp-4'],
    assignmentStartDate: '2026-02-10',
    assignmentExpiryDate: '',
    isDefaultRole: false,
    createdBy: 'Super Admin',
    createdAt: '2026-02-10',
    updatedAt: '2026-11-20',
  },
  {
    id: 'role-4',
    name: 'Account Panel',
    code: 'ACCOUNTS_MANAGER',
    description: 'Manages payroll processing, salary disbursements, expenses, and financial reports.',
    category: 'Finance',
    department: 'Finance',
    level: 'Manager',
    icon: 'Briefcase',
    color: '#d97706',
    status: 'Active',
    modulePermissions: {
      Dashboard: ['View'],
      Employee: ['View'],
      Attendance: ['View'],
      Payroll: ['View', 'Create', 'Edit', 'Approve'],
      Reports: ['View'],
    },
    additionalActions: ['Export', 'Download', 'Print'],
    dataAccessScope: 'All Company Data',
    advancedPermissions: ['View Salary Information', 'View Bank Details', 'Export Sensitive Data'],
    restrictions: {
      allowedIps: '103.21.54.0/24',
      loginTime: '09:00 - 19:30',
      expiryDate: '',
      maxSessionMinutes: 120,
      restrictedModules: ['Recruitment', 'Settings'],
      require2FA: true,
      branchRestriction: 'All Branches',
      departmentRestriction: 'Finance',
    },
    assignedUserIds: ['emp-5'],
    assignmentStartDate: '2026-03-15',
    assignmentExpiryDate: '',
    isDefaultRole: false,
    createdBy: 'Super Admin',
    createdAt: '2026-03-15',
    updatedAt: '2026-11-10',
  },
  {
    id: 'role-5',
    name: 'Employee Panel',
    code: 'EMPLOYEE',
    description: 'Web self-service portal for attendance, leave requests, payslips, and personal profile.',
    category: 'Operations',
    department: 'Engineering',
    level: 'Staff',
    icon: 'User',
    color: '#64748b',
    status: 'Active',
    modulePermissions: {
      Dashboard: ['View'],
      Attendance: ['View', 'Create'],
      Leave: ['View', 'Create'],
      Performance: ['View'],
    },
    additionalActions: ['Download'],
    dataAccessScope: 'Own Profile Only',
    advancedPermissions: [],
    restrictions: {
      allowedIps: '*',
      loginTime: '00:00 - 23:59',
      expiryDate: '',
      maxSessionMinutes: 240,
      restrictedModules: ['Payroll', 'Settings', 'Recruitment'],
      require2FA: false,
      branchRestriction: 'All Branches',
      departmentRestriction: 'All Departments',
    },
    assignedUserIds: ['emp-6', 'emp-7'],
    assignmentStartDate: '2026-01-01',
    assignmentExpiryDate: '',
    isDefaultRole: true,
    createdBy: 'System',
    createdAt: '2026-01-01',
    updatedAt: '2026-11-01',
  },
  {
    id: 'role-6',
    name: 'Employee App',
    code: 'EMPLOYEE_APP',
    description: 'Mobile app access for check-in/out, leave requests, and notifications.',
    category: 'Operations',
    department: 'Sales',
    level: 'Staff',
    icon: 'UserCheck',
    color: '#0d9488',
    status: 'Active',
    modulePermissions: {
      Dashboard: ['View'],
      Attendance: ['View', 'Create'],
      Leave: ['View', 'Create'],
    },
    additionalActions: ['Download'],
    dataAccessScope: 'Own Profile Only',
    advancedPermissions: [],
    restrictions: {
      allowedIps: '*',
      loginTime: '00:00 - 23:59',
      expiryDate: '',
      maxSessionMinutes: 480,
      restrictedModules: ['Payroll', 'Settings', 'Recruitment'],
      require2FA: false,
      branchRestriction: 'All Branches',
      departmentRestriction: 'All Departments',
    },
    assignedUserIds: ['emp-8'],
    assignmentStartDate: '2026-01-01',
    assignmentExpiryDate: '',
    isDefaultRole: false,
    createdBy: 'System',
    createdAt: '2026-01-01',
    updatedAt: '2026-11-01',
  },
];

const auditLogs: RoleAuditLog[] = [
  {
    id: 'rlog-1',
    roleId: 'role-1',
    roleName: 'Super Admin',
    action: 'Role Verified',
    actor: 'admin@company.com',
    timestamp: 'Today, 09:30 AM',
    details: 'System Super Admin role security policy verified.',
  },
  {
    id: 'rlog-2',
    roleId: 'role-3',
    roleName: 'HR Manager',
    action: 'Permissions Updated',
    actor: 'admin@company.com',
    timestamp: 'Yesterday, 04:15 PM',
    details: 'Added Performance.Approve permission.',
  },
];

function logRoleChange(roleId: string, roleName: string, action: string, actor: string, details: string) {
  const entry: RoleAuditLog = {
    id: `rlog-${Date.now()}`,
    roleId,
    roleName,
    action,
    actor,
    timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
    details,
  };
  auditLogs.unshift(entry);
  if (auditLogs.length > 100) auditLogs.pop();
  if (tablesReady) {
    pool
      .query(
        'INSERT INTO ems_role_audit_logs (id, role_id, role_name, action, actor, timestamp, details) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [entry.id, entry.roleId, entry.roleName, entry.action, entry.actor, entry.timestamp, entry.details]
      )
      .catch(() => {});
  }
}

function syncRoleToDb(role: RoleRecord) {
  if (tablesReady) {
    pool
      .query(
        'INSERT INTO ems_roles (id, data, updated_at) VALUES ($1, $2, NOW()) ON CONFLICT (id) DO UPDATE SET data = $2, updated_at = NOW()',
        [role.id, JSON.stringify(role)]
      )
      .catch(() => {});
  }
}

function countPermissions(role: RoleRecord): number {
  const modCount = Object.values(role.modulePermissions).reduce((sum, arr) => sum + arr.length, 0);
  return modCount + role.additionalActions.length + role.advancedPermissions.length;
}

router.use(authenticate, requireRole('super_admin', 'admin'));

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

let tablesReady = false;
async function ensureRolesTables(): Promise<boolean> {
  if (tablesReady) return true;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ems_roles (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS ems_role_audit_logs (
        id TEXT PRIMARY KEY,
        role_id TEXT NOT NULL,
        role_name TEXT NOT NULL,
        action TEXT NOT NULL,
        actor TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        details TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM ems_roles');
    if (countRes.rows[0]?.cnt === 0) {
      for (const role of rolesStore) {
        await pool.query('INSERT INTO ems_roles (id, data) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING', [
          role.id,
          JSON.stringify(role),
        ]);
      }
      for (const log of auditLogs) {
        await pool.query(
          'INSERT INTO ems_role_audit_logs (id, role_id, role_name, action, actor, timestamp, details) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING',
          [log.id, log.roleId, log.roleName, log.action, log.actor, log.timestamp, log.details]
        );
      }
    }
    tablesReady = true;
    return true;
  } catch {
    return false;
  }
}

router.get('/', async (_req, res) => {
  let currentRoles = rolesStore;
  let currentLogs = auditLogs;
  let currentEmployees = employeesList;

  if (await ensureRolesTables()) {
    try {
      const rRes = await pool.query('SELECT data FROM ems_roles ORDER BY created_at DESC');
      if (rRes.rows.length > 0) currentRoles = rRes.rows.map((r) => r.data as RoleRecord);
      const lRes = await pool.query('SELECT id, role_id AS "roleId", role_name AS "roleName", action, actor, timestamp, details FROM ems_role_audit_logs ORDER BY created_at DESC LIMIT 100');
      if (lRes.rows.length > 0) currentLogs = lRes.rows;
      const eRes = await pool.query('SELECT id::text, full_name AS name, email, department, role AS "roleId" FROM employees LIMIT 100').catch(() => null);
      if (eRes && eRes.rows.length > 0) currentEmployees = eRes.rows;
    } catch {
      // fallback to in-memory
    }
  }

  const totalRoles = currentRoles.length;
  const activeRoles = currentRoles.filter((r) => r.status === 'Active').length;
  const totalPermissions = currentRoles.reduce((sum, r) => sum + countPermissions(r), 0);
  const assignedUsers = currentRoles.reduce((sum, r) => sum + r.assignedUserIds.length, 0);

  res.json({
    roles: currentRoles,
    auditLogs: currentLogs,
    employees: currentEmployees,
    modulesConfig: MODULES_CONFIG,
    additionalActions: ['Reject', 'Import', 'Export', 'Download', 'Print', 'Assign', 'Publish', 'Archive', 'Restore'],
    dataScopes: [
      'All Company Data',
      'Own Department',
      'Own Branch',
      'Own Team',
      'Assigned Employees',
      'Own Profile Only',
      'Custom Data Access',
    ],
    advancedPerms: [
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
    ],
    departments: Array.from(new Set(['All Departments', ...currentEmployees.map((e) => e.department).filter(Boolean)])),
    stats: { totalRoles, activeRoles, totalPermissions, assignedUsers },
  });
});

router.post('/', (req: AuthRequest, res) => {
  const body = req.body as Partial<RoleRecord>;
  if (!body.name?.trim()) {
    res.status(400).json({ error: 'Role name is required' });
    return;
  }

  const now = new Date().toISOString().slice(0, 10);
  const newRole: RoleRecord = {
    id: `role-${Date.now()}`,
    name: body.name.trim(),
    code:
      body.code?.trim() ||
      body.name
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '_'),
    description: body.description || '',
    category: body.category || 'Custom',
    department: body.department || 'All Departments',
    level: body.level || 'Staff',
    icon: body.icon || 'Shield',
    color: body.color || '#7c3aed',
    status: body.status || 'Active',
    modulePermissions: body.modulePermissions || {},
    additionalActions: body.additionalActions || [],
    dataAccessScope: body.dataAccessScope || 'Own Department',
    advancedPermissions: body.advancedPermissions || [],
    restrictions: body.restrictions || {
      allowedIps: '*',
      loginTime: '00:00 - 23:59',
      expiryDate: '',
      maxSessionMinutes: 240,
      restrictedModules: [],
      require2FA: false,
      branchRestriction: 'All Branches',
      departmentRestriction: 'All Departments',
    },
    assignedUserIds: body.assignedUserIds || [],
    assignmentStartDate: body.assignmentStartDate || now,
    assignmentExpiryDate: body.assignmentExpiryDate || '',
    isDefaultRole: Boolean(body.isDefaultRole),
    createdBy: req.user?.email || 'Super Admin',
    createdAt: now,
    updatedAt: now,
  };

  rolesStore.unshift(newRole);
  syncRoleToDb(newRole);
  logRoleChange(newRole.id, newRole.name, 'Role Created', req.user?.email || 'Super Admin', `Created role ${newRole.name} (${newRole.status}).`);
  res.status(201).json({ role: newRole, auditLogs });
});

router.put('/:id', (req: AuthRequest, res) => {
  const idx = rolesStore.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Role not found' });
    return;
  }

  const existing = rolesStore[idx];
  if (existing.isSystem && req.user?.role !== 'super_admin') {
    res.status(403).json({ error: 'Only Super Admin can modify system Super Admin role' });
    return;
  }

  const body = req.body as Partial<RoleRecord>;
  const updated: RoleRecord = {
    ...existing,
    ...body,
    id: existing.id,
    isSystem: existing.isSystem,
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  rolesStore[idx] = updated;
  syncRoleToDb(updated);
  logRoleChange(updated.id, updated.name, 'Role Updated', req.user?.email || 'Super Admin', `Updated configuration & permissions for ${updated.name}.`);
  res.json({ role: updated, auditLogs });
});

router.post('/:id/duplicate', (req: AuthRequest, res) => {
  const existing = rolesStore.find((r) => r.id === req.params.id);
  if (!existing) {
    res.status(404).json({ error: 'Role not found' });
    return;
  }
  const now = new Date().toISOString().slice(0, 10);
  const copy: RoleRecord = {
    ...existing,
    id: `role-${Date.now()}`,
    name: `${existing.name} (Copy)`,
    code: `${existing.code}_COPY`,
    isSystem: false,
    assignedUserIds: [],
    createdBy: req.user?.email || 'Super Admin',
    createdAt: now,
    updatedAt: now,
  };
  rolesStore.unshift(copy);
  syncRoleToDb(copy);
  logRoleChange(copy.id, copy.name, 'Role Duplicated', req.user?.email || 'Super Admin', `Duplicated from ${existing.name}.`);
  res.status(201).json({ role: copy, auditLogs });
});

router.patch('/:id/status', (req: AuthRequest, res) => {
  const role = rolesStore.find((r) => r.id === req.params.id);
  if (!role) {
    res.status(404).json({ error: 'Role not found' });
    return;
  }

  if (role.isSystem) {
    const activeSuperAdmins = rolesStore.filter((r) => r.isSystem && r.status === 'Active').length;
    if (role.status === 'Active' && activeSuperAdmins <= 1) {
      res.status(400).json({ error: 'Security Rule: Last active Super Admin role cannot be deactivated' });
      return;
    }
  }

  role.status = role.status === 'Active' ? 'Inactive' : 'Active';
  role.updatedAt = new Date().toISOString().slice(0, 10);
  syncRoleToDb(role);
  logRoleChange(role.id, role.name, `Role ${role.status}`, req.user?.email || 'Super Admin', `Changed status to ${role.status}.`);
  res.json({ role, auditLogs });
});

router.delete('/:id', (req: AuthRequest, res) => {
  const idx = rolesStore.findIndex((r) => r.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Role not found' });
    return;
  }

  const role = rolesStore[idx];
  if (role.isSystem) {
    res.status(400).json({ error: 'Security Rule: Super Admin role cannot be deleted' });
    return;
  }

  rolesStore.splice(idx, 1);
  if (tablesReady) {
    pool.query('DELETE FROM ems_roles WHERE id = $1', [role.id]).catch(() => {});
  }
  logRoleChange(role.id, role.name, 'Role Deleted', req.user?.email || 'Super Admin', `Deleted role ${role.name}.`);
  res.json({ success: true, auditLogs });
});

export function isRoleActive(userRole: string): boolean {
  const map: Record<string, string> = {
    super_admin: 'SUPER_ADMIN',
    admin: 'SUPER_ADMIN',
    hr_admin: 'HR_ADMIN',
    manager: 'MANAGER',
    accounts_manager: 'ACCOUNTS_MANAGER',
    employee: 'EMPLOYEE',
  };
  const targetCode = map[userRole] || userRole.toUpperCase();
  const role = rolesStore.find((r) => r.code === targetCode);
  return role ? role.status === 'Active' : true;
}

export default router;
