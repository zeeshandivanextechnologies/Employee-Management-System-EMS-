import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, Mail, ArrowRight, Eye, EyeOff, Building2, Shield, BarChart3 } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@company.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        throw new Error(data?.error || data?.message || 'Invalid email or password');
      }
      localStorage.setItem('ems_token', data.token);
      if (data.user) {
        localStorage.setItem('ems_user', JSON.stringify(data.user));
      }
      toast.success('Signed in successfully');
      navigate('/');
    } catch (err: any) {
      const msg = err.message || 'Unable to sign in';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-slate-50">
      <div className="hidden lg:flex flex-col justify-between bg-slate-950 text-white p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-violet-500/20 blur-3xl pointer-events-none" />
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500 text-white font-extrabold flex items-center justify-center">
            EM
          </div>
          <div>
            <div className="text-lg font-bold leading-tight">EMS Enterprise</div>
            <div className="text-xs font-medium text-violet-400">Super Admin Control Center</div>
          </div>
        </div>

        <div className="relative space-y-6 max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight">
            Total Control Over <span className="text-violet-400">Your Organization</span>
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Configure branches, departments, granular RBAC permissions, approval workflows, and enterprise analytics.
          </p>
          <div className="space-y-3 pt-2 text-sm text-slate-300">
            <div className="flex items-center gap-3"><Building2 size={16} className="text-violet-400" /> Company, Branches &amp; Departments</div>
            <div className="flex items-center gap-3"><Shield size={16} className="text-violet-400" /> 9 Roles &amp; Granular Permissions</div>
            <div className="flex items-center gap-3"><BarChart3 size={16} className="text-violet-400" /> Executive Reports &amp; Audit Logs</div>
          </div>
        </div>

        <div className="relative text-xs text-slate-500">© 2026 EMS Tech Pvt. Ltd.</div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 p-7 sm:p-9 shadow-sm space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Super Admin Sign In</h2>
            <p className="text-sm text-slate-500 mt-1">Sign in to access the Enterprise Control Center.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Owner Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm" />
                <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold cursor-pointer">
              Sign In to Super Admin <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
