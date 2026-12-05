import {
  Users,
  UserCheck,
  Clock,
  Wallet,
  FolderKanban,
  Briefcase,
  ShieldCheck,
  TrendingDown,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const kpis = [
  { label: 'Total Employees', value: '142', sub: '3 Branches • 12 Depts', icon: Users },
  { label: 'Active Employees', value: '138', sub: '4 On Notice Period', icon: UserCheck },
  { label: "Today's Attendance", value: '93%', sub: '129 Present • 9 Leave', icon: Clock },
  { label: 'Monthly Payroll', value: '₹42.85L', sub: 'Dec 2026 Batch', icon: Wallet },
  { label: 'Active Projects', value: '19', sub: '14 Client • 5 Internal', icon: FolderKanban },
  { label: 'Open Positions', value: '6', sub: '39 Active Candidates', icon: Briefcase },
  { label: 'System Roles', value: '9', sub: 'Granular RBAC Active', icon: ShieldCheck },
  { label: 'Monthly Turnover', value: '1.4%', sub: 'Healthy Retention', icon: TrendingDown },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Super Admin Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete enterprise overview across all branches, departments, and panels.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/company"
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition"
          >
            Company Setup
          </Link>
          <Link
            to="/roles"
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition"
          >
            Roles &amp; Permissions
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-sm transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {item.label}
                </span>
                <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Icon size={18} />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold text-slate-900">{item.value}</div>
              <div className="mt-1 text-xs text-slate-500">{item.sub}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
