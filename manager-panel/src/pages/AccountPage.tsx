import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Bell,
  Shield,
  Sliders,
  HelpCircle,
  Eye,
  EyeOff,
  Camera,
  LogOut,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"

type TabKey = 'profile' | 'password' | 'notifications' | 'security' | 'preferences' | 'support';

export default function AccountPage() {
  const navigate = useNavigate();
  const baseUrl = API_BASE;

  const [tab, setTab] = useState<TabKey>('profile');

  // 1. Profile Settings
  const [fullName, setFullName] = useState('Project Manager');
  const [email, setEmail] = useState('manager@company.com');
  const [mobile, setMobile] = useState('+91 98765 43210');
  const [employeeId, setEmployeeId] = useState('EMP-1003');
  const [department, setDepartment] = useState('Engineering');
  const [designation, setDesignation] = useState('Project Manager');
  const [avatarUrl, setAvatarUrl] = useState('');

  // 2. Change Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // 3. Notifications
  const [notifs, setNotifs] = useState({
    leaveRequests: true,
    attendance: true,
    tasks: true,
    email: true,
    push: true,
  });

  // 4. Security
  const [twoFactor, setTwoFactor] = useState(false);
  const [sessions, setSessions] = useState<
    Array<{ id: string; device: string; location: string; lastActive: string; current: boolean }>
  >([]);

  // 5. Preferences
  const [prefs, setPrefs] = useState({
    language: 'English (US)',
    theme: 'Light',
    dateFormat: 'DD/MM/YYYY',
    timezone: 'Asia/Kolkata (IST)',
  });

  useEffect(() => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token');
    if (!token) {
      toast.error('Session expired — please login again');
      return;
    }
    if (token) {
      const headers = { Authorization: `Bearer ${token}` };
      fetch(`${baseUrl}/auth/me`, { headers })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.user) {
            setFullName(data.user.fullName || 'Project Manager');
            setEmail(data.user.email || 'manager@company.com');
            if (data.user.employeeId) setEmployeeId(data.user.employeeId);
            if (data.user.mobile) setMobile(data.user.mobile);
            if (data.user.department) setDepartment(data.user.department);
            if (data.user.designation) setDesignation(data.user.designation);
            if (typeof data.user.avatarUrl === 'string') setAvatarUrl(data.user.avatarUrl);
          }
        })
        .catch(() => { });

      fetch(`${baseUrl}/super-admin/settings`, { headers })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          if (data.security) {
            setTwoFactor(Boolean(data.security.twoFactorEnabled));
            if (Array.isArray(data.security.sessions)) setSessions(data.security.sessions);
          }
          if (data.notifications) {
            setNotifs((p) => ({ ...p, ...data.notifications }));
          }
          if (data.preferences) {
            setPrefs((p) => ({ ...p, ...data.preferences }));
            const isDark = String(data.preferences.theme || '').toLowerCase() === 'dark';
            document.documentElement.classList.toggle('dark', isDark);
            document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
          }
        })
        .catch(() => { });
    }
    try {
      const savedUser = JSON.parse(localStorage.getItem('ems_user') || '{}');
      if (savedUser.avatarUrl) setAvatarUrl(savedUser.avatarUrl);
      if (savedUser.mobile) setMobile(savedUser.mobile);
      if (savedUser.department) setDepartment(savedUser.department);
      if (savedUser.designation) setDesignation(savedUser.designation);
      const savedNotifs = localStorage.getItem('mgr_notifs');
      if (savedNotifs) setNotifs(JSON.parse(savedNotifs));
      const savedPrefs = localStorage.getItem('mgr_prefs');
      if (savedPrefs) setPrefs(JSON.parse(savedPrefs));
    } catch { }
  }, [baseUrl]);

  const handleSaveProfile = async () => {
    if (!fullName.trim() || !email.trim()) {
      toast.error('Manager Name and Email are required');
      return;
    }
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token');
    if (!token) {
      toast.error('Session expired — please login again');
      return;
    }
    try {
      const res = await fetch(`${baseUrl}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          mobile,
          department,
          designation,
          avatarUrl,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d?.error || 'Failed to update profile');
        return;
      }
      const existing = JSON.parse(localStorage.getItem('ems_user') || '{}');
      localStorage.setItem(
        'ems_user',
        JSON.stringify({ ...existing, fullName: fullName.trim(), email: email.trim(), mobile, department, designation, avatarUrl })
      );
      window.dispatchEvent(new Event('manager-profile-updated'));
      toast.success('Profile updated');
    } catch {
      toast.error('Unable to reach backend server');
    }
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
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token');
    if (!token) {
      toast.error('Session expired — please login again');
      return;
    }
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

  const handleLogout = async () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token');
    if (!token) {
      toast.error('Session expired — please login again');
      return;
    }
    if (token) {
      await fetch(`${baseUrl}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => { });
    }
    localStorage.removeItem('ems_token');
    localStorage.removeItem('ems_user');
    toast.success('Logged out');
    navigate('/login');
  };

  const initials = fullName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'PM';

  const isHi = prefs.language === 'Hindi';
  const labels = {
    title: isHi ? 'अकाउंट सेटिंग्स' : 'Account Settings',
    subtitle: isHi
      ? 'अपनी मैनेजर प्रोफ़ाइल, पासवर्ड, नोटिफिकेशन, सुरक्षा और प्राथमिकताएँ प्रबंधित करें।'
      : 'Manage your Manager profile, password, notifications, security, and preferences.',
    profile: isHi ? 'मेरी प्रोफ़ाइल' : 'My Profile',
    password: isHi ? 'पासवर्ड बदलें' : 'Change Password',
    notifications: isHi ? 'नोटिफिकेशन' : 'Notifications',
    security: isHi ? 'सुरक्षा' : 'Security',
    preferences: isHi ? 'प्राथमिकताएँ' : 'Preferences',
    support: isHi ? 'सहायता' : 'Help & Support',
  };

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{labels.title}</h1>
        <p className="text-sm text-slate-500 mt-1">{labels.subtitle}</p>
      </div>

      {/* 6 Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'profile', label: labels.profile, icon: <User size={14} /> },
          { id: 'password', label: labels.password, icon: <Lock size={14} /> },
          { id: 'notifications', label: labels.notifications, icon: <Bell size={14} /> },
          { id: 'security', label: labels.security, icon: <Shield size={14} /> },
          { id: 'preferences', label: labels.preferences, icon: <Sliders size={14} /> },
          { id: 'support', label: labels.support, icon: <HelpCircle size={14} /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* 1. Profile Settings */}
      {tab === 'profile' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 text-sm">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              <img src={avatarUrl} alt={fullName} className="w-16 h-16 rounded-2xl object-cover border border-slate-200" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white font-bold text-xl flex items-center justify-center">{initials}</div>
            )}
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Camera size={14} /> Upload Photo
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
                          const existing = JSON.parse(localStorage.getItem('ems_user') || '{}');
                          localStorage.setItem('ems_user', JSON.stringify({ ...existing, avatarUrl: val }));
                        } catch {
                          // ignore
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
                    try {
                      const existing = JSON.parse(localStorage.getItem('ems_user') || '{}');
                      localStorage.setItem('ems_user', JSON.stringify({ ...existing, avatarUrl: '' }));
                      window.dispatchEvent(new Event('manager-profile-updated'));
                    } catch { }
                    toast.success('Profile photo removed');
                  }}
                  className="px-3.5 py-2 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">Manager Name</label><input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">Email Address</label><input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">Mobile Number</label><input value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">Employee ID</label><input value={employeeId} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500" /></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">Department</label><input value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
            <div><label className="block text-xs font-semibold text-slate-500 mb-1">Designation</label><input value={designation} onChange={(e) => setDesignation(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
          </div>
          <button type="button" onClick={handleSaveProfile} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
            <Save size={14} /> Update Profile
          </button>
        </div>
      )}

      {/* 2. Change Password */}
      {tab === 'password' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 w-full text-sm">
          {[
            { label: 'Current Password', val: currentPassword, set: setCurrentPassword, show: showCurrent, toggle: () => setShowCurrent((p) => !p) },
            { label: 'New Password', val: newPassword, set: setNewPassword, show: showNew, toggle: () => setShowNew((p) => !p) },
            { label: 'Confirm Password', val: confirmPassword, set: setConfirmPassword, show: showConfirm, toggle: () => setShowConfirm((p) => !p) },
          ].map((f) => (
            <div key={f.label}>
              <label className="block text-xs font-semibold text-slate-500 mb-1">{f.label}</label>
              <div className="relative">
                <input type={f.show ? 'text' : 'password'} value={f.val} onChange={(e) => f.set(e.target.value)} className="w-full px-3 py-2 pr-10 rounded-xl border border-slate-200" />
                <button type="button" onClick={f.toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer">
                  {f.show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          ))}
          <button type="button" onClick={handleUpdatePassword} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
            Update Password
          </button>
        </div>
      )}

      {/* 3. Notifications */}
      {tab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 text-sm">
          {[
            ['leaveRequests', 'Leave Request Notifications'],
            ['attendance', 'Attendance Notifications'],
            ['tasks', 'Task Notifications'],
            ['email', 'Email Notifications'],
            ['push', 'Push Notifications'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0 cursor-pointer">
              <span className="font-medium text-slate-700">{label}</span>
              <input
                type="checkbox"
                checked={notifs[key as keyof typeof notifs]}
                onChange={(e) => setNotifs((p) => ({ ...p, [key]: e.target.checked }))}
                className="w-4 h-4 accent-indigo-600"
              />
            </label>
          ))}
          <button
            type="button"
            onClick={async () => {
              const token = localStorage.getItem('ems_token') || localStorage.getItem('token');
              if (!token) {
                toast.error('Session expired — please login again');
                return;
              }
              const res = await fetch(`${baseUrl}/super-admin/settings/notifications`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                body: JSON.stringify(notifs),
              }).catch(() => null);
              if (res?.ok) toast.success('Notification settings saved');
              else toast.error('Failed to save notifications');
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
          >
            Save Notifications
          </button>
        </div>
      )}

      {/* 4. Security */}
      {tab === 'security' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 text-sm">
          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 cursor-pointer">
            <div>
              <div className="font-semibold text-slate-900">Two-Factor Authentication (2FA)</div>
              <div className="text-xs text-slate-500">Add an extra layer of security to your Manager account</div>
            </div>
            <input
              type="checkbox"
              checked={twoFactor}
              onChange={async (e) => {
                const next = e.target.checked;
                setTwoFactor(next);
                const token = localStorage.getItem('ems_token') || localStorage.getItem('token');
                if (!token) {
                  toast.error('Session expired — please login again');
                  return;
                }
                await fetch(`${baseUrl}/super-admin/settings/security`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                  body: JSON.stringify({ twoFactorEnabled: next }),
                }).catch(() => { });
                toast.success('2FA setting updated');
              }}
              className="w-4 h-4 accent-indigo-600"
            />
          </label>
          <div className="space-y-2">
            <h4 className="font-bold text-slate-900 text-xs uppercase">Active Sessions &amp; Login History</h4>
            {sessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 text-xs">
                <div><strong>{s.device}</strong> · {s.location}</div>
                <span className="text-slate-500">{s.lastActive}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={async () => {
              const token = localStorage.getItem('ems_token') || localStorage.getItem('token');
              if (!token) {
                toast.error('Session expired — please login again');
                return;
              }
              const res = await fetch(`${baseUrl}/super-admin/settings/security/logout-all`, {
                method: 'POST',
                headers: token ? { Authorization: `Bearer ${token}` } : {},
              }).catch(() => null);
              if (res?.ok) {
                const d = await res.json();
                if (Array.isArray(d.sessions)) setSessions(d.sessions);
              } else {
                setSessions((p) => p.filter((s) => s.current));
              }
              toast.success('Logged out from all other devices');
            }}
            className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
          >
            Logout From All Devices
          </button>
        </div>
      )}

      {/* 5. Preferences */}
      {tab === 'preferences' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Language Selection</label>
              <select
                value={prefs.language}
                onChange={(e) => {
                  const nextLang = e.target.value;
                  setPrefs({ ...prefs, language: nextLang });
                  document.documentElement.lang = nextLang === 'Hindi' ? 'hi' : 'en';
                  toast.success(`Language switched to ${nextLang}`);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                <option>English (US)</option>
                <option>English (IN)</option>
                <option>Hindi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Theme</label>
              <select
                value={prefs.theme}
                onChange={(e) => {
                  const nextTheme = e.target.value;
                  setPrefs({ ...prefs, theme: nextTheme });
                  const isDark = nextTheme.toLowerCase() === 'dark';
                  document.documentElement.classList.toggle('dark', isDark);
                  document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                <option>Light</option>
                <option>Dark</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Date Format</label>
              <select value={prefs.dateFormat} onChange={(e) => setPrefs({ ...prefs, dateFormat: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option>DD/MM/YYYY</option>
                <option>MM/DD/YYYY</option>
                <option>YYYY-MM-DD</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Time Zone</label>
              <select value={prefs.timezone} onChange={(e) => setPrefs({ ...prefs, timezone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option>Asia/Kolkata (IST)</option>
                <option>UTC</option>
                <option>America/New_York</option>
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              const token = localStorage.getItem('ems_token') || localStorage.getItem('token');
              if (!token) {
                toast.error('Session expired — please login again');
                return;
              }
              const res = await fetch(`${baseUrl}/super-admin/settings/preferences`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                body: JSON.stringify(prefs),
              }).catch(() => null);
              if (res?.ok) {
                localStorage.setItem('mgr_prefs', JSON.stringify(prefs));
                window.dispatchEvent(new Event('manager-preferences-updated'));
                toast.success('Preferences saved');
              } else toast.error('Failed to save preferences');
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      )}

      {/* 6. Support & Account */}
      {tab === 'support' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200"><strong>Help &amp; Support</strong><p className="text-slate-500 mt-1">Contact IT / HR Helpdesk at support@company.com</p></div>
            <div className="p-4 rounded-xl border border-slate-200"><strong>Privacy Policy</strong><p className="text-slate-500 mt-1">EMS Enterprise Data &amp; Privacy Guidelines 2026</p></div>
            <div className="p-4 rounded-xl border border-slate-200"><strong>Terms &amp; Conditions</strong><p className="text-slate-500 mt-1">Standard Employee &amp; Manager Portal Usage Terms</p></div>
          </div>
          <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer">
            <LogOut size={14} /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
