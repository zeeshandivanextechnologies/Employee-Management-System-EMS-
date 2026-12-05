import { Router } from 'express';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth';

const router = Router();

interface SessionItem {
  id: string;
  device: string;
  location: string;
  ip: string;
  lastActive: string;
  current: boolean;
}

interface AuditLogItem {
  id: string;
  action: string;
  actor: string;
  category: 'login' | 'password' | 'system' | 'security' | 'backup';
  ip: string;
  timestamp: string;
  status: 'success' | 'failed';
}

const settingsStore = {
  security: {
    twoFactorEnabled: true,
    loginRestrictions: 'Allow all verified IPs',
    sessions: [
      {
        id: 'sess-1',
        device: 'Chrome on Windows 11',
        location: 'Mumbai, IN',
        ip: '103.21.54.12',
        lastActive: 'Active now',
        current: true,
      },
      {
        id: 'sess-2',
        device: 'Safari on macOS',
        location: 'Bengaluru, IN',
        ip: '49.36.112.88',
        lastActive: '2 hours ago',
        current: false,
      },
    ] as SessionItem[],
  },
  preferences: {
    language: 'English (US)',
    timezone: 'Asia/Kolkata (IST)',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
    theme: 'light',
    defaultDashboard: 'Overview',
  },
  notifications: {
    email: true,
    sms: false,
    push: true,
    employeeActivity: true,
    attendanceAlerts: true,
    leaveRequests: true,
    payrollAlerts: true,
    systemAlerts: true,
  },
  company: {
    name: 'EMS Enterprise Pvt. Ltd.',
    logo: '',
    address: 'Plot 42, Tech Park, Sector 18, Gurugram, Haryana 122015',
    phone: '+91 124 456 7890',
    email: 'contact@emsenterprise.com',
    website: 'https://emsenterprise.com',
    gstNumber: '06AABCU9603R1ZM',
    financialYear: '2026-2027',
  },
  backup: {
    autoBackup: 'Daily at 02:00 AM',
    retentionDays: '90',
    lastBackupAt: 'Today, 02:00 AM',
  },
  auditLogs: [
    {
      id: 'log-1',
      action: 'Super Admin Login',
      actor: 'admin@company.com',
      category: 'login',
      ip: '103.21.54.12',
      timestamp: 'Today, 09:42 AM',
      status: 'success',
    },
    {
      id: 'log-2',
      action: 'Updated Company GST Number',
      actor: 'admin@company.com',
      category: 'system',
      ip: '103.21.54.12',
      timestamp: 'Yesterday, 06:15 PM',
      status: 'success',
    },
    {
      id: 'log-3',
      action: 'Failed Login Attempt',
      actor: 'unknown@ip-45.12.8.9',
      category: 'login',
      ip: '45.12.8.9',
      timestamp: 'Yesterday, 03:11 PM',
      status: 'failed',
    },
    {
      id: 'log-4',
      action: 'Automatic Database Backup Completed',
      actor: 'System Scheduler',
      category: 'backup',
      ip: '127.0.0.1',
      timestamp: 'Today, 02:00 AM',
      status: 'success',
    },
  ] as AuditLogItem[],
};

function addAuditLog(
  action: string,
  actor: string,
  category: AuditLogItem['category'],
  status: AuditLogItem['status'] = 'success'
) {
  settingsStore.auditLogs.unshift({
    id: `log-${Date.now()}`,
    action,
    actor,
    category,
    ip: '103.21.54.12',
    timestamp: new Date().toLocaleString('en-IN', {
      dateStyle: 'short',
      timeStyle: 'short',
    }),
    status,
  });
  if (settingsStore.auditLogs.length > 50) {
    settingsStore.auditLogs.pop();
  }
}

router.use(authenticate, requireRole('super_admin', 'manager', 'admin'));

router.get('/', (_req, res) => {
  res.json(settingsStore);
});

router.put('/security', (req: AuthRequest, res) => {
  const { twoFactorEnabled, loginRestrictions } = req.body as {
    twoFactorEnabled?: boolean;
    loginRestrictions?: string;
  };

  if (typeof twoFactorEnabled === 'boolean') {
    settingsStore.security.twoFactorEnabled = twoFactorEnabled;
  }
  if (typeof loginRestrictions === 'string') {
    settingsStore.security.loginRestrictions = loginRestrictions;
  }

  addAuditLog('Updated Security Settings', req.user?.email || 'super_admin', 'security');
  res.json({ security: settingsStore.security, auditLogs: settingsStore.auditLogs });
});

router.post('/security/logout-all', (req: AuthRequest, res) => {
  settingsStore.security.sessions = settingsStore.security.sessions.filter((s) => s.current);
  addAuditLog('Logged out from all other devices', req.user?.email || 'super_admin', 'security');
  res.json({
    success: true,
    sessions: settingsStore.security.sessions,
    auditLogs: settingsStore.auditLogs,
  });
});

router.put('/preferences', (req: AuthRequest, res) => {
  const body = req.body as Partial<typeof settingsStore.preferences>;
  settingsStore.preferences = { ...settingsStore.preferences, ...body };
  addAuditLog('Updated System Preferences', req.user?.email || 'super_admin', 'system');
  res.json({ preferences: settingsStore.preferences, auditLogs: settingsStore.auditLogs });
});

router.put('/notifications', (req: AuthRequest, res) => {
  const body = req.body as Partial<typeof settingsStore.notifications>;
  settingsStore.notifications = { ...settingsStore.notifications, ...body };
  addAuditLog('Updated Notification Settings', req.user?.email || 'super_admin', 'system');
  res.json({ notifications: settingsStore.notifications, auditLogs: settingsStore.auditLogs });
});

router.put('/company', (req: AuthRequest, res) => {
  const body = req.body as Partial<typeof settingsStore.company>;
  settingsStore.company = { ...settingsStore.company, ...body };
  addAuditLog('Updated Company Settings', req.user?.email || 'super_admin', 'system');
  res.json({ company: settingsStore.company, auditLogs: settingsStore.auditLogs });
});

router.put('/backup', (req: AuthRequest, res) => {
  const body = req.body as Partial<typeof settingsStore.backup>;
  settingsStore.backup = { ...settingsStore.backup, ...body };
  addAuditLog('Updated Backup & Retention Settings', req.user?.email || 'super_admin', 'backup');
  res.json({ backup: settingsStore.backup, auditLogs: settingsStore.auditLogs });
});

router.post('/backup/trigger', (req: AuthRequest, res) => {
  settingsStore.backup.lastBackupAt = new Date().toLocaleString('en-IN', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
  addAuditLog('Manual Database Backup Triggered', req.user?.email || 'super_admin', 'backup');
  res.json({ backup: settingsStore.backup, auditLogs: settingsStore.auditLogs });
});

router.post('/backup/restore', (req: AuthRequest, res) => {
  addAuditLog('Database Restore Initiated', req.user?.email || 'super_admin', 'backup');
  res.json({ success: true, auditLogs: settingsStore.auditLogs });
});

router.get('/export', (_req, res) => {
  res.json({
    exportedAt: new Date().toISOString(),
    data: settingsStore,
  });
});

export default router;
