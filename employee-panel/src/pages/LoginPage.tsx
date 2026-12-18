import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, Mail, ArrowRight, Eye, EyeOff, Clock, Wallet, CheckSquare } from 'lucide-react';
import { API_BASE } from "../services/api"

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('rahul@company.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'login' | 'forgot' | 'otp' | 'reset'>('login');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const baseUrl = API_BASE;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/account/employee-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Invalid credentials');
      }
      localStorage.setItem('token', data.token);
      const userToStore = { ...(data.user || {}) };
      if (typeof userToStore.avatarUrl === 'string' && userToStore.avatarUrl.length > 50000) {
        userToStore.avatarUrl = '';
      }
      if (userToStore.profileData && typeof userToStore.profileData === 'object') {
        userToStore.profileData = { ...userToStore.profileData };
        if (typeof userToStore.profileData.profilePhoto === 'string' && userToStore.profileData.profilePhoto.length > 50000) {
          userToStore.profileData.profilePhoto = '';
        }
        if (typeof userToStore.profileData.avatarUrl === 'string' && userToStore.profileData.avatarUrl.length > 50000) {
          userToStore.profileData.avatarUrl = '';
        }
      }
      try {
        localStorage.setItem('employeeUser', JSON.stringify(userToStore));
      } catch {
        localStorage.setItem(
          'employeeUser',
          JSON.stringify({
            employeeCode: userToStore.employeeCode,
            fullName: userToStore.fullName,
            email: userToStore.email,
            department: userToStore.department,
            designation: userToStore.designation,
          })
        );
      }
      toast.success(`Welcome back, ${data.user.fullName}`);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/account/employee-forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed to send OTP');
      toast.success(data.devOtp ? `OTP sent (Dev OTP: ${data.devOtp})` : '6-digit OTP sent to your email');
      setMode('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
      toast.error(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/account/employee-verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Invalid or expired OTP');
      toast.success('OTP verified');
      setMode('reset');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
      toast.error(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      toast.error('Passwords do not match');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/account/employee-reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim(), newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed to reset password');
      toast.success('Password reset successfully! Please sign in.');
      setPassword('');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('login');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password');
      toast.error(err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50">
      <div className="hidden lg:flex flex-col justify-between bg-slate-950 text-white p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-sky-500/20 blur-3xl pointer-events-none" />
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500 text-slate-950 font-extrabold flex items-center justify-center">
            EM
          </div>
          <div>
            <div className="text-lg font-bold leading-tight">EMS Portal</div>
            <div className="text-xs font-medium text-sky-400">Employee Self-Service</div>
          </div>
        </div>

        <div className="relative space-y-6 max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight">
            Your Workday, <span className="text-sky-400">Simplified</span>
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Check in, apply for leaves, log timesheets, download payslips, and manage your tasks in one place.
          </p>
          <div className="space-y-3 pt-2 text-sm text-slate-300">
            <div className="flex items-center gap-3"><Clock size={16} className="text-sky-400" /> Daily Attendance &amp; Leave Balance</div>
            <div className="flex items-center gap-3"><CheckSquare size={16} className="text-sky-400" /> Tasks, Projects &amp; Timesheets</div>
            <div className="flex items-center gap-3"><Wallet size={16} className="text-sky-400" /> Payslips, Expenses &amp; Documents</div>
          </div>
        </div>

        <div className="relative text-xs text-slate-500">© 2026 EMS Tech Pvt. Ltd.</div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 p-7 sm:p-9 shadow-sm space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Employee Sign In</h2>
            <p className="text-sm text-slate-500 mt-1">Sign in to access your self-service portal.</p>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Work Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => { setError(''); setMode('forgot'); }}
                  className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Signing In...' : 'Sign In'} <ArrowRight size={16} />
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Forgot Password</h3>
                <p className="text-xs text-slate-500 mt-1">Enter your registered email to receive a 6-digit OTP.</p>
              </div>
              {error && <div className="px-3 py-2 rounded-xl bg-rose-50 text-xs text-rose-700">{error}</div>}
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Work Email" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold cursor-pointer">
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
              <button type="button" onClick={() => { setError(''); setMode('login'); }} className="w-full text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer">
                Back to Sign In
              </button>
            </form>
          )}

          {mode === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">OTP Verification</h3>
                <p className="text-xs text-slate-500 mt-1">Enter the 6-digit code sent to {email}</p>
              </div>
              {error && <div className="px-3 py-2 rounded-xl bg-rose-50 text-xs text-rose-700">{error}</div>}
              <input type="text" required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter 6-digit OTP" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tracking-widest text-center font-bold" />
              <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold cursor-pointer">
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button type="button" onClick={() => { setError(''); setMode('forgot'); }} className="w-full text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer">
                Resend / Change Email
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Set New Password</h3>
                <p className="text-xs text-slate-500 mt-1">Create a new password for {email}</p>
              </div>
              {error && <div className="px-3 py-2 rounded-xl bg-rose-50 text-xs text-rose-700">{error}</div>}
              <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm New Password" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              <button type="submit" disabled={loading} className="w-full py-2.5 rounded-xl bg-sky-600 text-white text-sm font-semibold cursor-pointer">
                {loading ? 'Updating...' : 'Set Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
