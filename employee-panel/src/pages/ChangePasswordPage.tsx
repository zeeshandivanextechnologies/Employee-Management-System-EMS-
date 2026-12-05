import { Lock } from 'lucide-react';

export default function ChangePasswordPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Change Password</h1>
        <p className="text-sm text-slate-500 mt-1">Update your Employee Portal login password.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 max-w-md space-y-4">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <Lock size={18} className="text-sky-600" /> Security
        </div>
        <input type="password" placeholder="Current Password" className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
        <input type="password" placeholder="New Password" className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
        <input type="password" placeholder="Confirm New Password" className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
        <button className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer">
          Update Password
        </button>
      </div>
    </div>
  );
}
