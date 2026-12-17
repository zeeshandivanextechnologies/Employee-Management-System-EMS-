import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bell,
  Building2,
  Camera,
  Database,
  Eye,
  EyeOff,
  History,
  Info,
  Lock,
  Save,
  Settings,
  Shield,
  Trash2,
  User,
} from 'lucide-react';

type TabKey = 'profile' | 'system' | 'company' | 'backup';

export default function AccountPage() {
  const navigate = useNavigate();
  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  const [tab, setTab] = useState<TabKey>('profile');

  // 1. Profile
  const [fullName, setFullName] = useState('Super Admin');
  const [email, setEmail] = useState('admin@company.com');
  const [mobile, setMobile] = useState('+91 98765 00001');
  const [designation, setDesignation] = useState('Chief System Administrator');
  const [username, setUsername] = useState('superadmin');
  const [avatarUrl, setAvatarUrl] = useState(() => localStorage.getItem('superadmin_avatar') || '');

  // 2. Security
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [twoFa, setTwoFa] = useState(true);

  // 3. System Preferences
  const [prefs, setPrefs] = useState({
    language: 'English (India)',
    timezone: 'Asia/Kolkata (IST +05:30)',
    dateFormat: 'DD-MM-YYYY',
    timeFormat: '12 Hours',
    theme: 'Light',
    defaultDashboard: 'Executive Overview',
  });

  // 4. Notifications
  const [notifs, setNotifs] = useState({
    email: true,
    sms: false,
    push: true,
    employeeActivity: true,
    attendance: true,
    leave: true,
    payroll: true,
    system: true,
  });

  // 5. Company Settings
  const [company, setCompany] = useState({
    name: 'EMS Tech Pvt. Ltd.',
    address: 'Bengaluru, Karnataka, India',
    contact: '+91 80 4000 1234',
    email: 'contact@emstech.com',
    website: 'https://emstech.com',
    gst: '29AABCU9603R1ZM',
    financialYear: 'FY 2026-27',
  });

  // 7. Backup
  const [autoBackup, setAutoBackup] = useState(true);
  const [retention, setRetention] = useState('365 Days');

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };

    fetch(`${baseUrl}/auth/me`, { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) {
          setFullName(data.user.fullName || 'Super Admin');
          setEmail(data.user.email || 'admin@company.com');
        }
      })
      .catch(() => { });

    fetch(`${baseUrl}/super-admin/settings`, { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.security) {
          setTwoFa(Boolean(data.security.twoFactorEnabled));
        }
        if (data.preferences) {
          setLanguage(data.preferences.language || 'English');
          setTimezone(data.preferences.timezone || 'Asia/Kolkata (IST)');
          setDateFormat(data.preferences.dateFormat || 'DD/MM/YYYY');
          setDateFormat(data.preferences.timeFormat || '12h');
          setTheme(data.preferences.theme || 'Light');
          setDefaultDashboard(data.preferences.defaultDashboard || 'Dashboard Overview');
        }
        if (data.notifications) {
          setNotifs((prev) => ({ ...prev, ...data.notifications }));
        }
        if (data.company) {
          setCompany((prev) => ({ ...prev, ...data.company }));
        }
        if (data.backup) {
          setAutoBackup(Boolean(data.backup.autoBackup));
          setRetention(data.backup.retentionDays ? `${data.backup.retentionDays} Days` : '365 Days');
        }
      })
      .catch(() => { });
  }, [baseUrl]);

  const callSettingsApi = async (
    path: string,
    method: 'PUT' | 'POST' | 'GET',
    body?: unknown,
    successMsg?: string
  ) => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/settings${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to update settings');
        return null;
      }
      if (successMsg) toast.success(successMsg);
      return data;
    } catch {
      toast.error('Unable to reach backend server');
      return null;
    }
  };

  const handleSaveProfile = async () => {
    if (!fullName.trim() || !email.trim()) {
      toast.error('Full name and email are required');
      return;
    }
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ fullName: fullName.trim(), email: email.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.error || 'Failed to update profile');
        return;
      }
    } catch {
      toast.error('Unable to reach backend server');
      return;
    }
    const existing = (() => {
      try {
        return JSON.parse(localStorage.getItem('ems_user') || '{}');
      } catch {
        return {};
      }
    })();
    localStorage.setItem(
      'ems_user',
      JSON.stringify({ ...existing, fullName: fullName.trim(), email: email.trim(), avatarUrl })
    );
    window.dispatchEvent(new Event('superadmin-updated'));
    toast.success('Profile updated');
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword) {
      toast.error('Please enter current and new password');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirm password do not match');
      return;
    }
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to update password');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success(data?.message || 'Password updated successfully');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  const initials =
    fullName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'SA';

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account &amp; System Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Complete Super Admin profile, security, preferences, company, backup, and audit controls.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'profile', label: '1-2. Profile & Security' },
            { key: 'system', label: '3-4. System & Notifications' },
            { key: 'company', label: '5-6. Company & Roles' },
            { key: 'backup', label: '7-9. Backup, Audit & About' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${tab === t.key ? 'bg-violet-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="space-y-6">
          {/* 1. Profile Settings */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <User size={17} className="text-violet-600" /> 1. Profile Settings
            </div>

            <div className="flex items-center gap-4">
              {avatarUrl ? (
                <img src={avatarUrl} alt={fullName} className="w-16 h-16 rounded-full object-cover border border-slate-200" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-violet-600 text-white font-bold flex items-center justify-center text-lg">
                  {initials}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                  <Camera size={14} /> Upload Avatar
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const img = new Image();
                        img.onload = () => {
                          const canvas = document.createElement('canvas');
                          const max = 256;
                          const scale = Math.min(max / img.width, max / img.height, 1);
                          canvas.width = Math.round(img.width * scale);
                          canvas.height = Math.round(img.height * scale);
                          const ctx = canvas.getContext('2d');
                          ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                          const val = canvas.toDataURL('image/jpeg', 0.8);
                          setAvatarUrl(val);
                          try {
                            localStorage.setItem('superadmin_avatar', val);
                          } catch {
                            // ignore quota
                          }
                        };
                        img.src = String(reader.result || '');
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarUrl('');
                      localStorage.removeItem('superadmin_avatar');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Full Name</label>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Email Address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Mobile Number</label>
                <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Designation</label>
                <input value={designation} onChange={(e) => setDesignation(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Username</label>
                <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
            </div>
            <button type="button" onClick={handleSaveProfile} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer">
              <Save size={15} /> Update Profile
            </button>
          </div>

          {/* 2. Security Settings */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <Lock size={17} className="text-violet-600" /> 2. Security Settings
              </div>
              <button
                type="button"
                onClick={() => callSettingsApi('/security/logout-all', 'POST', undefined, 'Logged out from all other devices')}
                className="px-3 py-1.5 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 cursor-pointer"
              >
                Logout from All Devices
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Current Password</label>
                <div className="relative">
                  <input type={showCurrent ? 'text' : 'password'} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3.5 py-2 pr-10 rounded-xl border border-slate-200 text-sm" />
                  <button type="button" onClick={() => setShowCurrent((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer">
                    {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">New Password</label>
                <div className="relative">
                  <input type={showNew ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3.5 py-2 pr-10 rounded-xl border border-slate-200 text-sm" />
                  <button type="button" onClick={() => setShowNew((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer">
                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input type={showConfirm ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3.5 py-2 pr-10 rounded-xl border border-slate-200 text-sm" />
                  <button type="button" onClick={() => setShowConfirm((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer">
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input type="checkbox" checked={twoFa} onChange={(e) => setTwoFa(e.target.checked)} className="w-4 h-4 accent-violet-600" />
                Two-Factor Authentication (2FA)
              </label>
              <button type="button" onClick={handleUpdatePassword} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer">
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'system' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Settings size={17} className="text-violet-600" /> 3. System Preferences
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              {[
                { key: 'language', label: 'Language Selection' },
                { key: 'timezone', label: 'Time Zone' },
                { key: 'dateFormat', label: 'Date Format' },
                { key: 'timeFormat', label: 'Time Format' },
                { key: 'theme', label: 'Theme' },
                { key: 'defaultDashboard', label: 'Default Dashboard' },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">{f.label}</label>
                  <input value={(prefs as any)[f.key]} onChange={(e) => setPrefs({ ...prefs, [f.key]: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200" />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                callSettingsApi('/preferences', 'PUT', { language, timezone, setDateFormat, timeFormat, theme, setDefaultDashboard });
                callSettingsApi('/notifications', 'PUT', notifs, 'System preferences & notifications saved');
              }}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer"
            >
              Save Preferences
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Bell size={17} className="text-violet-600" /> 4. Notification Settings
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {[
                { key: 'email', label: 'Email Notifications' },
                { key: 'sms', label: 'SMS Notifications' },
                { key: 'push', label: 'Push Notifications' },
                { key: 'employeeActivity', label: 'Employee Activity Alerts' },
                { key: 'attendance', label: 'Attendance Alerts' },
                { key: 'leave', label: 'Leave Request Alerts' },
                { key: 'payroll', label: 'Payroll Alerts' },
                { key: 'system', label: 'System Alerts' },
              ].map((n) => (
                <label key={n.key} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 cursor-pointer">
                  <span className="font-medium text-slate-700">{n.label}</span>
                  <input type="checkbox" checked={(notifs as any)[n.key]} onChange={(e) => setNotifs({ ...notifs, [n.key]: e.target.checked })} className="w-4 h-4 accent-violet-600" />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'company' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Building2 size={17} className="text-violet-600" /> 5. Company Settings
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              {[
                { key: 'name', label: 'Company Name' },
                { key: 'contact', label: 'Contact Number' },
                { key: 'email', label: 'Company Email' },
                { key: 'website', label: 'Website' },
                { key: 'gst', label: 'GST Number' },
                { key: 'financialYear', label: 'Financial Year' },
              ].map((c) => (
                <div key={c.key}>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">{c.label}</label>
                  <input value={(company as any)[c.key]} onChange={(e) => setCompany({ ...company, [c.key]: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200" />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Company Address</label>
                <input value={company.address} onChange={(e) => setCompany({ ...company, address: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <button type="button" onClick={() => callSettingsApi('/company', 'PUT', company, 'Company settings saved')} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer">
              Save Company Settings
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Shield size={17} className="text-violet-600" /> 6. User &amp; Role Settings
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => navigate('/roles')} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                Manage Roles &amp; Permissions
              </button>
              <button onClick={() => navigate('/employees')} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                Manage Admin &amp; HR Accounts
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'backup' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <Database size={17} className="text-violet-600" /> 7. Backup &amp; Data Settings
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input type="checkbox" checked={autoBackup} onChange={(e) => setAutoBackup(e.target.checked)} className="w-4 h-4 accent-violet-600" />
                Automatic Daily Backup ({retention} retention)
              </label>
              <div className="flex gap-2">
                <button onClick={() => callSettingsApi('/backup/trigger', 'POST', undefined, 'Database backup started')} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">
                  Backup Now
                </button>
                <button
                  onClick={async () => {
                    const data = await callSettingsApi('/export', 'GET', undefined, 'System data exported');
                    if (data) {
                      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `ems-settings-export-${Date.now()}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Export Data
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <History size={17} className="text-violet-600" /> 8. Activity &amp; Audit Logs
            </div>
            <p className="text-xs text-slate-500">Last Super Admin login: Today • Failed attempts: 0</p>
            <button onClick={() => navigate('/audit-logs')} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
              Open Full Audit Logs
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-2 text-sm">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <Info size={17} className="text-violet-600" /> 9. Support &amp; About
            </div>
            <p className="text-xs text-slate-500">EMS Enterprise Edition • Version 2.4.0 • Support: support@emstech.com</p>
          </div>
        </div>
      )}
    </div>
  );
}

function setLanguage(arg0: any) {
  throw new Error('Function not implemented.');
}
function setTimezone(arg0: any) {
  throw new Error('Function not implemented.');
}

function setDateFormat(arg0: any) {
  throw new Error('Function not implemented.');
}

function setTheme(arg0: any) {
  throw new Error('Function not implemented.');
}

function setDefaultDashboard(arg0: any) {
  throw new Error('Function not implemented.');
}

