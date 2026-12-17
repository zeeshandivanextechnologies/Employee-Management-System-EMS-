import { Router } from 'express';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth';
import { pool } from '../config/db';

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
        id: 'sess-current',
        device: 'Current Browser Session',
        location: 'Active Session',
        ip: '127.0.0.1',
        lastActive: 'Active now',
        current: true,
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

let settingsTableReady = false;
async function ensureSettingsLoaded() {
  if (settingsTableReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ems_super_admin_settings (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    const res = await pool.query('SELECT data FROM ems_super_admin_settings WHERE id = $1', ['default']);
    if (res.rows.length > 0 && res.rows[0].data) {
      const saved = res.rows[0].data;
      if (saved.security) settingsStore.security = saved.security;
      if (saved.preferences) settingsStore.preferences = saved.preferences;
      if (saved.notifications) settingsStore.notifications = saved.notifications;
      if (saved.company) settingsStore.company = saved.company;
      if (saved.backup) settingsStore.backup = saved.backup;
      if (Array.isArray(saved.auditLogs)) settingsStore.auditLogs = saved.auditLogs;
    } else {
      await pool.query('INSERT INTO ems_super_admin_settings (id, data) VALUES ($1, $2) ON CONFLICT DO NOTHING', [
        'default',
        JSON.stringify(settingsStore),
      ]);
    }
    settingsTableReady = true;
  } catch {
    // fallback to in-memory
  }
}

function saveSettingsToDb() {
  if (!settingsTableReady) return;
  pool
    .query(
      'INSERT INTO ems_super_admin_settings (id, data, updated_at) VALUES ($1, $2, NOW()) ON CONFLICT (id) DO UPDATE SET data = $2, updated_at = NOW()',
      ['default', JSON.stringify(settingsStore)]
    )
    .catch(() => {});
}

router.get('/public-onboarding', (_req, res) => {
  res.json({
    companyName: settingsStore.company?.name || 'EMS Workspace',
    onboardingSlides: (settingsStore as any).onboardingSlides || null,
    onboardingButtonText: (settingsStore as any).onboardingButtonText || 'Continue',
    onboardingStartText: (settingsStore as any).onboardingStartText || 'Get Started',
  });
});

router.get('/public-legal', async (_req, res) => {
  await ensureSettingsLoaded();
  const legal = (settingsStore as any).legal || {};
  const defaultSections = [
    {
      id: 'terms',
      title: 'Terms of Use',
      content:
        legal.termsOfService ||
        'By accessing the Employee Management System (EMS), you agree to comply with company IT security, attendance, and confidentiality policies. Unauthorized sharing of company data or credentials is strictly prohibited.',
    },
    {
      id: 'privacy',
      title: 'Privacy Policy',
      content:
        legal.privacyPolicy ||
        'Your personal, attendance, payroll, and document records are stored securely and accessed strictly on a need-to-know basis by authorized HR, Manager, and Accounts personnel in accordance with applicable data privacy laws.',
    },
  ];
  res.json({
    success: true,
    data: {
      termsOfService: defaultSections[0].content,
      privacyPolicy: defaultSections[1].content,
      sections: Array.isArray(legal.sections) && legal.sections.length > 0 ? legal.sections : defaultSections,
      updatedAt: legal.updatedAt || null,
    },
  });
});

router.use(authenticate, requireRole('super_admin', 'manager', 'admin'));

router.get('/', async (req, res) => {
  await ensureSettingsLoaded();
  const ua = String(req.headers['user-agent'] || 'Browser');
  const device = ua.includes('Chrome')
    ? 'Chrome'
    : ua.includes('Firefox')
      ? 'Firefox'
      : ua.includes('Safari')
        ? 'Safari'
        : 'Browser';
  const os = ua.includes('Windows')
    ? 'Windows'
    : ua.includes('Mac')
      ? 'macOS'
      : ua.includes('Linux')
        ? 'Linux'
        : ua.includes('Android')
          ? 'Android'
          : 'Device';
  const ip = String(req.headers['x-forwarded-for'] || req.ip || '127.0.0.1').split(',')[0].trim();
  const currentSess = settingsStore.security.sessions.find((s) => s.current);
  if (currentSess) {
    currentSess.device = `${device} on ${os}`;
    currentSess.location = `IP: ${ip}`;
    currentSess.ip = ip;
  }
  res.json(settingsStore);
});

router.put('/onboarding', (req: AuthRequest, res) => {
  const { onboardingSlides, onboardingButtonText, onboardingStartText } = req.body as any;
  if (Array.isArray(onboardingSlides)) {
    (settingsStore as any).onboardingSlides = onboardingSlides;
  }
  if (typeof onboardingButtonText === 'string') {
    (settingsStore as any).onboardingButtonText = onboardingButtonText;
  }
  if (typeof onboardingStartText === 'string') {
    (settingsStore as any).onboardingStartText = onboardingStartText;
  }
  addAuditLog('Updated Employee App Onboarding', req.user?.email || 'super_admin', 'system');
  res.json({ success: true, settings: settingsStore });
});

router.put('/legal', (req: AuthRequest, res) => {
  const { termsOfService, privacyPolicy, sections } = req.body || {};
  (settingsStore as any).legal = {
    termsOfService: String(termsOfService || ''),
    privacyPolicy: String(privacyPolicy || ''),
    sections: Array.isArray(sections) ? sections : undefined,
    updatedAt: new Date().toISOString(),
  };
  addAuditLog('Updated Terms & Privacy Policy', req.user?.email || 'super_admin', 'system');
  res.json({ success: true, data: (settingsStore as any).legal });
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
  saveSettingsToDb();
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
