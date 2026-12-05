import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { User, Lock, Bell, ShieldCheck, Save, Camera, Trash2, Eye, EyeOff } from 'lucide-react';

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

export default function AccountPage() {
  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [fullName, setFullName] = useState('HR Manager');
  const [email, setEmail] = useState('hr@company.com');
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('HR Manager');
  const [department, setDepartment] = useState('Human Resources');
  const [timezone, setTimezone] = useState('Asia/Kolkata (IST)');
  const [workLocation, setWorkLocation] = useState('Jaipur HQ');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [slackNotifications, setSlackNotifications] = useState(true);
  const [leaveAlerts, setLeaveAlerts] = useState(true);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  useEffect(() => {
    fetch(`${baseUrl}/account`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && res?.data) {
          const d = res.data;
          setFullName(d.fullName || 'HR Manager');
          setEmail(d.email || 'hr@company.com');
          setPhone(d.phone || '');
          setDesignation(d.designation || 'HR Manager');
          setDepartment(d.department || 'Human Resources');
          setTimezone(d.timezone || 'Asia/Kolkata (IST)');
          setWorkLocation(d.workLocation || 'Jaipur HQ');
          setAvatarUrl(d.avatarUrl || '');
          setTwoFactorEnabled(Boolean(d.twoFactorEnabled));
          setEmailNotifications(Boolean(d.emailNotifications));
          setSlackNotifications(Boolean(d.slackNotifications));
          setLeaveAlerts(Boolean(d.leaveAlerts));
        }
      })
      .catch(() => toast.error('Failed to load account settings'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      toast.error('Full Name and Email are required');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await fetch(`${baseUrl}/account/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          designation: designation.trim(),
          department: department.trim(),
          timezone,
          workLocation,
          avatarUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed');
      window.dispatchEvent(new Event('account-updated'));
      toast.success('Profile updated');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTogglePreference = async (key: string, value: boolean) => {
    try {
      const res = await fetch(`${baseUrl}/account/preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error();
      toast.success('Preference saved');
    } catch {
      toast.error('Failed to update preference');
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error('Enter current and new password');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      const res = await fetch(`${baseUrl}/account/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated');
    } catch (err: any) {
      toast.error(err.message || 'Failed to update password');
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading account settings...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your HR profile, security preferences, and notification channels.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Information */}
        <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-bold">
            <User size={18} className="text-rose-600" />
            <h2>Profile Information</h2>
          </div>
          <div className="flex items-center gap-4 pb-2">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName}
                className="w-16 h-16 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-rose-600 text-white font-bold flex items-center justify-center text-lg">
                {fullName
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase() || 'HR'}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                <Camera size={14} />
                Upload Avatar
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setAvatarUrl(String(reader.result || ''));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 size={13} /> Remove
                </button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Full Name *</label>
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Work Email *</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Phone Number</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Designation</label>
              <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <input type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Work Location</label>
              <select value={workLocation} onChange={(e) => setWorkLocation(e.target.value)} className={inputCls}>
                <option>Jaipur HQ</option>
                <option>Bengaluru Branch</option>
                <option>Delhi NCR</option>
                <option>Remote</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Timezone</label>
              <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className={inputCls}>
                <option>Asia/Kolkata (IST)</option>
                <option>UTC</option>
                <option>America/New_York (EST)</option>
                <option>Europe/London (GMT)</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            <Save size={16} /> {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Security & Password */}
        <div className="space-y-6">
          <form onSubmit={handleUpdatePassword} className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold">
              <Lock size={18} className="text-rose-600" />
              <h2>Change Password</h2>
            </div>
            <div className="space-y-3">
              <div className="relative">
                <input
                  type={showCurrentPwd ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current Password"
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPwd((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showCurrentPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showNewPwd ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password (min 6 characters)"
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showNewPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showConfirmPwd ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={savingPassword}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          {/* Security & Notifications */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold">
              <Bell size={18} className="text-rose-600" />
              <h2>Security &amp; Notifications</h2>
            </div>
            <div className="space-y-3 text-sm">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2 text-slate-700 font-medium">
                  <ShieldCheck size={16} className="text-emerald-600" />
                  Two-Factor Authentication (2FA)
                </span>
                <input
                  type="checkbox"
                  checked={twoFactorEnabled}
                  onChange={(e) => {
                    setTwoFactorEnabled(e.target.checked);
                    handleTogglePreference('twoFactorEnabled', e.target.checked);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-slate-700 font-medium">Email Notifications</span>
                <input
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => {
                    setEmailNotifications(e.target.checked);
                    handleTogglePreference('emailNotifications', e.target.checked);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-slate-700 font-medium">Slack / Teams Alerts</span>
                <input
                  type="checkbox"
                  checked={slackNotifications}
                  onChange={(e) => {
                    setSlackNotifications(e.target.checked);
                    handleTogglePreference('slackNotifications', e.target.checked);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-slate-700 font-medium">Leave &amp; Resignation Alerts</span>
                <input
                  type="checkbox"
                  checked={leaveAlerts}
                  onChange={(e) => {
                    setLeaveAlerts(e.target.checked);
                    handleTogglePreference('leaveAlerts', e.target.checked);
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
