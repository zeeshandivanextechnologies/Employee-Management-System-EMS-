import {
  Users,
  Clock,
  CalendarDays,
  FolderKanban,
  CheckSquare,
  CheckCircle2,
  Award,
  Timer,
  ArrowUpRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const kpis = [
  { label: 'My Team', value: '16', sub: '14 Devs • 2 QA', icon: Users },
  { label: 'Team Attendance', value: '94%', sub: '15 Present Today', icon: Clock },
  { label: 'Team Leaves', value: '3', sub: '2 Pending Approval', icon: CalendarDays },
  { label: 'Assigned Projects', value: '5', sub: '3 Active Sprints', icon: FolderKanban },
  { label: 'Pending Tasks', value: '24', sub: '6 High Priority', icon: CheckSquare },
  { label: 'Completed Tasks', value: '68', sub: 'This Sprint', icon: CheckCircle2 },
  { label: 'Team Performance', value: '4.4 / 5', sub: 'Q4 Average', icon: Award },
  { label: 'Timesheet Approvals', value: '7', sub: 'Due Today', icon: Timer },
];

const approvalQueue = [
  { id: 'LV-204', title: 'Casual Leave (2 Days) — Amit Verma', type: 'Leave', date: '05–06 Dec', status: 'Pending', path: '/leave-approvals' },
  { id: 'TS-881', title: 'Weekly Timesheet (40h) — Mohit Rao', type: 'Timesheet', date: 'Week 48', status: 'Pending', path: '/timesheet-approvals' },
  { id: 'TSK-312', title: 'PR Review: Payment Gateway API', type: 'Task Review', date: 'Today', status: 'In Review', path: '/task-reviews' },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manager Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track team attendance, active projects, task delivery, and pending approvals.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/assign-tasks"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition"
          >
            Assign Task
          </Link>
          <Link
            to="/meetings"
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition"
          >
            Schedule Meeting
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-sm transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {item.label}
                </span>
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Icon size={18} />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold text-slate-900">{item.value}</div>
              <div className="mt-1 text-xs text-slate-500">{item.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Pending Manager Approvals</h2>
          <Link to="/leave-approvals" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            View All <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <th className="py-3 px-5 font-semibold">Ref ID</th>
                <th className="py-3 px-5 font-semibold">Request</th>
                <th className="py-3 px-5 font-semibold">Type</th>
                <th className="py-3 px-5 font-semibold">Period</th>
                <th className="py-3 px-5 font-semibold">Status</th>
                <th className="py-3 px-5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {approvalQueue.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5 font-semibold text-slate-800">{row.id}</td>
                  <td className="py-3.5 px-5 text-slate-700">{row.title}</td>
                  <td className="py-3.5 px-5 text-slate-500">{row.type}</td>
                  <td className="py-3.5 px-5 text-slate-600">{row.date}</td>
                  <td className="py-3.5 px-5">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <Link to={row.path} className="text-xs font-semibold text-indigo-600 hover:underline">
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
