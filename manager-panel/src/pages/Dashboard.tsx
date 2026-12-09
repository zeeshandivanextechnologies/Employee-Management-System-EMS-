import { useEffect, useState } from 'react';
import {
  Users,
  Clock,
  CalendarDays,
  FolderKanban,
  CheckSquare,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [summaryCards, setSummaryCards] = useState<any[]>([]);
  const [attOverview, setAttOverview] = useState<any>({});
  const [teamList, setTeamList] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [taskStats, setTaskStats] = useState<any>({});
  const [leaveStats, setLeaveStats] = useState<any>({});
  const [approvalQueue, setApprovalQueue] = useState<any[]>([]);
  const [perfStats, setPerfStats] = useState<any>({});
  const [workload, setWorkload] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [activities, setActivities] = useState<string[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    Promise.all([
      fetch(`${baseUrl}/employees`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/attendance/records`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/leaves`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/projects`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/tasks`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/timesheets`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/performance`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/meetings`, { headers }).then((r) => r.json()).catch(() => ({})),
    ])
      .then(([empJ, attJ, lvJ, projJ, taskJ, tsJ, perfJ, meetJ]) => {
        const emps: any[] = empJ?.data || empJ?.employees || [];
        const atts: any[] = attJ?.data || attJ?.records || [];
        const leaves: any[] = lvJ?.data || lvJ?.leaves || [];
        const projs: any[] = projJ?.data || projJ?.projects || [];
        const tasks: any[] = taskJ?.data || taskJ?.tasks || [];
        const timesheets: any[] = tsJ?.data || tsJ?.timesheets || [];
        const reviews: any[] = perfJ?.data || perfJ?.reviews || [];
        const meets: any[] = meetJ?.data || meetJ?.meetings || [];

        const presentCount = atts.filter((a) => a.attendance_type === 'Present' || a.status === 'Present').length;
        const absentCount = atts.filter((a) => a.attendance_type === 'Absent' || a.status === 'Absent').length;
        const wfhCount = atts.filter((a) => a.work_mode === 'WFH' || a.status === 'WFH').length;
        const halfDayCount = atts.filter((a) => a.attendance_type === 'Half Day').length;
        const attPct = atts.length ? Math.round((presentCount / atts.length) * 100) : 0;

        const pendingLeaves = leaves.filter((l) => (l.status || '').toLowerCase() === 'pending');
        const approvedLeaves = leaves.filter((l) => (l.status || '').toLowerCase() === 'approved');
        const rejectedLeaves = leaves.filter((l) => (l.status || '').toLowerCase() === 'rejected');

        const completedTasks = tasks.filter((t) => ['done', 'completed'].includes((t.status || '').toLowerCase()));
        const inProgressTasks = tasks.filter((t) => (t.status || '').toLowerCase().includes('progress'));
        const pendingTasks = tasks.filter((t) => !['done', 'completed'].includes((t.status || '').toLowerCase()) && !(t.status || '').toLowerCase().includes('progress'));
        const highPriority = tasks.filter((t) => (t.priority || '').toLowerCase() === 'high' || (t.priority || '').toLowerCase() === 'urgent');
        const overdueTasks = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && !['done', 'completed'].includes((t.status || '').toLowerCase()));

        const activeProjects = projs.filter((p) => !(p.status || '').toLowerCase().includes('complete'));
        const completedProjects = projs.filter((p) => (p.status || '').toLowerCase().includes('complete'));

        setSummaryCards([
          { label: 'My Team Members', value: emps.length, sub: 'Assigned employees', icon: Users },
          { label: 'Present Today', value: presentCount, sub: `${attPct}% Attendance`, icon: Clock },
          { label: 'Absent Today', value: absentCount, sub: `${wfhCount} WFH`, icon: Users },
          { label: 'Pending Leaves', value: pendingLeaves.length, sub: 'Awaiting approval', icon: CalendarDays },
          { label: 'Active Tasks', value: pendingTasks.length + inProgressTasks.length, sub: `${highPriority.length} High Priority`, icon: CheckSquare },
          { label: 'Active Projects', value: activeProjects.length, sub: `${projs.length} Total`, icon: FolderKanban },
          { label: 'Completed Tasks', value: completedTasks.length, sub: 'Delivered', icon: CheckCircle2 },
          { label: 'Overdue Tasks', value: overdueTasks.length, sub: 'Require attention', icon: AlertTriangle },
        ]);

        setAttOverview({
          total: emps.length,
          present: presentCount,
          absent: absentCount,
          onLeave: approvedLeaves.length,
          halfDay: halfDayCount,
          wfh: wfhCount,
          pct: attPct,
        });

        setTeamList(emps.slice(0, 6));
        setProjects(projs.slice(0, 5));
        setTaskStats({
          total: tasks.length,
          pending: pendingTasks.length,
          inProgress: inProgressTasks.length,
          completed: completedTasks.length,
          overdue: overdueTasks.length,
          highPriority: highPriority.length,
        });
        setLeaveStats({
          pending: pendingLeaves.length,
          approved: approvedLeaves.length,
          rejected: rejectedLeaves.length,
        });

        const pendingTs = timesheets.filter((t) => (t.status || '').toLowerCase() === 'pending');
        setApprovalQueue([
          ...pendingLeaves.slice(0, 3).map((l, i) => ({
            id: l.id || `LV-${i + 1}`,
            title: `${l.leaveType || 'Leave'} — ${l.employeeName || l.employeeCode || 'Employee'}`,
            type: 'Leave',
            status: 'Pending',
            path: '/leave-approvals',
          })),
          ...pendingTs.slice(0, 2).map((t, i) => ({
            id: t.id || `TS-${i + 1}`,
            title: `${t.task || t.project || 'Timesheet'} — ${t.employeeName || 'Employee'}`,
            type: 'Timesheet',
            status: 'Pending',
            path: '/timesheet-approvals',
          })),
        ]);

        const avgRating = reviews.length
          ? (reviews.reduce((s, r) => s + Number(r.rating || r.score || 0), 0) / reviews.length).toFixed(1)
          : '—';
        setPerfStats({
          avgRating,
          taskRate: tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0,
          projRate: projs.length ? Math.round((completedProjects.length / projs.length) * 100) : 0,
        });

        setWorkload(
          emps.slice(0, 5).map((e) => {
            const empTasks = tasks.filter((t) => t.assigneeName === e.full_name || t.employeeCode === e.employee_code);
            const empDone = empTasks.filter((t) => ['done', 'completed'].includes((t.status || '').toLowerCase())).length;
            return {
              name: e.full_name,
              total: empTasks.length,
              completed: empDone,
              pending: empTasks.length - empDone,
            };
          })
        );

        setMeetings(meets.slice(0, 4));
        setActivities([
          ...tasks.slice(0, 3).map((t) => `Task: ${t.title || t.taskTitle || 'Updated'} (${t.status || 'Open'})`),
          ...leaves.slice(0, 2).map((l) => `Leave: ${l.employeeName || 'Employee'} (${l.status || 'Pending'})`),
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Manager Dashboard...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manager Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Team attendance, projects, task delivery, performance &amp; approvals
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

      {/* 1. Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
                <span>{item.label}</span>
                <Icon size={16} className="text-indigo-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900 mt-1">{item.value}</div>
              <div className="text-xs text-slate-400 mt-1">{item.sub}</div>
            </div>
          );
        })}
      </div>

      {/* 2. Team Attendance Overview & 3. My Team Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Team Attendance Overview</h2>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="p-3 bg-slate-50 rounded-lg"><div className="font-bold">{attOverview.total}</div><div className="text-xs text-slate-500">Total</div></div>
            <div className="p-3 bg-emerald-50 rounded-lg"><div className="font-bold text-emerald-700">{attOverview.present}</div><div className="text-xs text-emerald-700">Present</div></div>
            <div className="p-3 bg-rose-50 rounded-lg"><div className="font-bold text-rose-700">{attOverview.absent}</div><div className="text-xs text-rose-700">Absent</div></div>
            <div className="p-3 bg-amber-50 rounded-lg"><div className="font-bold text-amber-700">{attOverview.onLeave}</div><div className="text-xs text-amber-700">On Leave</div></div>
            <div className="p-3 bg-blue-50 rounded-lg"><div className="font-bold text-blue-700">{attOverview.wfh}</div><div className="text-xs text-blue-700">WFH</div></div>
            <div className="p-3 bg-indigo-50 rounded-lg"><div className="font-bold text-indigo-700">{attOverview.pct}%</div><div className="text-xs text-indigo-700">Rate</div></div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">My Team Overview</h2>
          {teamList.length === 0 ? (
            <p className="text-sm text-slate-500">No team members found.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {teamList.map((e) => (
                <div key={e.employee_code} className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <div>
                    <div className="font-semibold text-slate-800">{e.full_name}</div>
                    <div className="text-xs text-slate-500">{e.designation || e.department || 'Team Member'}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 font-semibold">
                    {e.employee_code}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. Project Overview & 5. Task Management Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h2 className="text-base font-bold text-slate-900">Project Overview</h2>
          {projects.length === 0 ? (
            <p className="text-sm text-slate-500">No projects assigned.</p>
          ) : (
            projects.map((p, idx) => (
              <div key={p.id || idx} className="space-y-1 text-xs">
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>{p.projectName || p.title || 'Project'}</span>
                  <span>{p.progress || 0}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full" style={{ width: `${Math.min(100, Number(p.progress || 0))}%` }} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Task Management Overview</h2>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="p-3 bg-slate-50 rounded-lg"><div className="font-bold">{taskStats.total}</div><div className="text-xs text-slate-500">Total</div></div>
            <div className="p-3 bg-amber-50 rounded-lg"><div className="font-bold text-amber-700">{taskStats.pending}</div><div className="text-xs text-amber-700">Pending</div></div>
            <div className="p-3 bg-blue-50 rounded-lg"><div className="font-bold text-blue-700">{taskStats.inProgress}</div><div className="text-xs text-blue-700">In Progress</div></div>
            <div className="p-3 bg-emerald-50 rounded-lg"><div className="font-bold text-emerald-700">{taskStats.completed}</div><div className="text-xs text-emerald-700">Completed</div></div>
            <div className="p-3 bg-rose-50 rounded-lg"><div className="font-bold text-rose-700">{taskStats.overdue}</div><div className="text-xs text-rose-700">Overdue</div></div>
            <div className="p-3 bg-indigo-50 rounded-lg"><div className="font-bold text-indigo-700">{taskStats.highPriority}</div><div className="text-xs text-indigo-700">High Priority</div></div>
          </div>
        </div>
      </div>

      {/* 6. Leave Management & 7. Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-bold text-slate-900">Leave Management Overview</h2>
            <Link to="/leave-approvals" className="text-xs font-semibold text-indigo-600 hover:underline">
              Manage Leaves →
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="p-3 bg-amber-50 rounded-lg"><div className="font-bold text-amber-700">{leaveStats.pending}</div><div className="text-xs text-amber-700">Pending</div></div>
            <div className="p-3 bg-emerald-50 rounded-lg"><div className="font-bold text-emerald-700">{leaveStats.approved}</div><div className="text-xs text-emerald-700">Approved</div></div>
            <div className="p-3 bg-rose-50 rounded-lg"><div className="font-bold text-rose-700">{leaveStats.rejected}</div><div className="text-xs text-rose-700">Rejected</div></div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Pending Approvals</h2>
          {approvalQueue.length === 0 ? (
            <p className="text-sm text-slate-500">No pending approvals.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {approvalQueue.map((item) => (
                <Link key={item.id} to={item.path} className="flex justify-between items-center p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100">
                  <div>
                    <div className="font-semibold text-slate-800">{item.title}</div>
                    <div className="text-xs text-slate-500">{item.type} • {item.status}</div>
                  </div>
                  <ArrowUpRight size={16} className="text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 8. Team Performance & 9. Workload Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Team Performance Overview</h2>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="p-3 bg-indigo-50 rounded-lg"><div className="font-bold text-indigo-700">{perfStats.avgRating}</div><div className="text-xs text-indigo-700">Avg Rating</div></div>
            <div className="p-3 bg-emerald-50 rounded-lg"><div className="font-bold text-emerald-700">{perfStats.taskRate}%</div><div className="text-xs text-emerald-700">Task Rate</div></div>
            <div className="p-3 bg-blue-50 rounded-lg"><div className="font-bold text-blue-700">{perfStats.projRate}%</div><div className="text-xs text-blue-700">Project Rate</div></div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Workload Distribution</h2>
          {workload.length === 0 ? (
            <p className="text-sm text-slate-500">No workload data available.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {workload.map((w) => (
                <div key={w.name} className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="font-medium text-slate-800">{w.name}</span>
                  <span className="text-xs text-slate-600">{w.total} Total • {w.completed} Done • {w.pending} Pending</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 10. Upcoming Events & 11. Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Upcoming Events &amp; Meetings</h2>
          {meetings.length === 0 ? (
            <p className="text-sm text-slate-500">No upcoming meetings scheduled.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {meetings.map((m, i) => (
                <div key={m.id || i} className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="font-medium text-slate-800">{m.title}</span>
                  <span className="text-xs text-slate-500">{m.date || m.location || 'Scheduled'}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">Recent Activities</h2>
          {activities.length === 0 ? (
            <p className="text-sm text-slate-500">No recent activities.</p>
          ) : (
            <ul className="space-y-2 text-sm text-slate-700">
              {activities.map((a, i) => (
                <li key={i} className="border-b border-slate-100 pb-1.5">{a}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* 12. Quick Actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-2.5">
          {[
            { label: 'Add Squad', path: '/add-squad' },
            { label: 'Add Team Member', path: '/add-member' },
            { label: 'Assign Task', path: '/assign-tasks' },
            { label: 'Schedule Meeting', path: '/meetings' },
            { label: 'View Attendance', path: '/team-attendance' },
            { label: 'Review Performance', path: '/performance-reviews' },
            { label: 'Approve Leave', path: '/leave-approvals' },
          ].map((btn) => (
            <Link
              key={btn.label}
              to={btn.path}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition"
            >
              {btn.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
