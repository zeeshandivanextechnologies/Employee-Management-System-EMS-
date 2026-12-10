import { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const fmt = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function Dashboard() {
  const [period, setPeriod] = useState('This Month');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({});
  const [activities, setActivities] = useState<string[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/employees`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/super-admin/departments`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/squads`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/attendance/records`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/leaves`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/payroll/accounts-dashboard`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/recruitment/jobs`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/recruitment/candidates`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/projects`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/tasks`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/performance/reviews`, { headers }).then((r) => r.json()).catch(() => ({})),
    ])
      .then(([empJ, deptJ, squadJ, attJ, lvJ, payJ, jobJ, candJ, projJ, taskJ, perfJ]) => {
        const emps: any[] = empJ?.data || empJ?.employees || [];
        const depts: any[] = deptJ?.data || deptJ?.departments || [];
        const squads: any[] = squadJ?.data || squadJ?.squads || [];
        const atts: any[] = attJ?.data || attJ?.records || [];
        const leaves: any[] = lvJ?.data || lvJ?.leaves || [];
        const paySummary = payJ?.summary || {};
        const jobs: any[] = jobJ?.data || jobJ?.jobs || [];
        const cands: any[] = candJ?.data || candJ?.candidates || [];
        const projs: any[] = projJ?.data || projJ?.projects || [];
        const tasks: any[] = taskJ?.data || taskJ?.tasks || [];
        const reviews: any[] = perfJ?.reviews || perfJ?.data || [];

        const activeEmps = emps.filter((e) => (e.status || 'Active').toLowerCase() === 'active').length;
        const inactiveEmps = emps.length - activeEmps;
        const managers = emps.filter((e) => (e.designation || '').toLowerCase().includes('manager')).length;
        const hrs = emps.filter((e) => (e.department || '').toLowerCase().includes('hr')).length;

        const present = atts.filter((a) => a.attendance_type === 'Present' || a.status === 'Present').length;
        const absent = atts.filter((a) => a.attendance_type === 'Absent' || a.status === 'Absent').length;
        const late = atts.filter((a) => a.status === 'Late').length;
        const wfh = atts.filter((a) => a.work_mode === 'WFH' || a.status === 'WFH').length;
        const attPct = atts.length ? Math.round((present / atts.length) * 100) : 0;

        const pendingLeaves = leaves.filter((l) => (l.status || '').toLowerCase() === 'pending').length;
        const approvedLeaves = leaves.filter((l) => (l.status || '').toLowerCase() === 'approved').length;
        const rejectedLeaves = leaves.filter((l) => (l.status || '').toLowerCase() === 'rejected').length;

        const activeProjs = projs.filter((p) => !(p.status || '').toLowerCase().includes('complete')).length;
        const completedProjs = projs.filter((p) => (p.status || '').toLowerCase().includes('complete')).length;
        const holdProjs = projs.filter((p) => (p.status || '').toLowerCase().includes('hold')).length;

        const pendingTasks = tasks.filter((t) => (t.status || '').toLowerCase() === 'pending').length;
        const inProgressTasks = tasks.filter((t) => (t.status || '').toLowerCase().includes('progress')).length;
        const reviewTasks = tasks.filter((t) => (t.status || '').toLowerCase().includes('review')).length;
        const overdueTasks = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && !['done', 'completed'].includes((t.status || '').toLowerCase())).length;

        const pendingReviews = reviews.filter((r) => (r.status || '').toLowerCase() === 'pending').length;
        const completedReviews = reviews.length - pendingReviews;
        const avgRating = reviews.length
          ? (reviews.reduce((s, r) => s + Number(r.overall_rating || r.rating || 0), 0) / reviews.length).toFixed(1)
          : '—';

        setStats({
          totalEmps: emps.length,
          activeEmps,
          inactiveEmps,
          depts: depts.length,
          squads: squads.length,
          managers,
          hrs,
          present,
          absent,
          late,
          wfh,
          attPct,
          totalLeaves: leaves.length,
          pendingLeaves,
          approvedLeaves,
          rejectedLeaves,
          monthlyPayroll: paySummary.monthlyPayroll || 0,
          salaryPaid: paySummary.salaryPaid || 0,
          pendingSalary: paySummary.pendingSalary || 0,
          reimbursements: paySummary.reimbursements || 0,
          jobs: jobs.length,
          cands: cands.length,
          interviews: cands.filter((c) => (c.status || '').toLowerCase().includes('interview')).length,
          selectedCands: cands.filter((c) => (c.status || '').toLowerCase().includes('select') || (c.status || '').toLowerCase().includes('hired')).length,
          totalProjs: projs.length,
          activeProjs,
          completedProjs,
          holdProjs,
          totalTasks: tasks.length,
          pendingTasks,
          inProgressTasks,
          overdueTasks,
          reviewTasks,
          pendingReviews,
          completedReviews,
          avgRating,
        });

        setActivities([
          ...emps.slice(0, 2).map((e) => `Employee: ${e.name || e.full_name} (${e.department || 'Staff'})`),
          ...projs.slice(0, 2).map((p) => `Project: ${p.projectName || p.title} (${p.status || 'Active'})`),
          ...tasks.slice(0, 2).map((t) => `Task: ${t.title || t.taskTitle} (${t.status || 'Pending'})`),
        ]);

        setAlerts([
          `${pendingLeaves} Leave requests awaiting approval`,
          `${reviewTasks} Tasks awaiting manager review`,
          `${pendingReviews} Performance reviews pending`,
        ]);
      })
      .finally(() => setLoading(false));
  }, [period]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Super Admin Dashboard...</span>
      </div>
    );
  }

  return (
    <div className=" space-y-6 ">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Super Admin Dashboard</h1>
          <p className="text-sm text-slate-500">
            Enterprise-wide workforce, attendance, payroll, recruitment &amp; delivery overview
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['Today', 'This Week', 'This Month', 'This Quarter', 'This Year'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${period === p
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Overview Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {[
          { label: 'Total Employees', val: stats.totalEmps ?? 0 },
          { label: 'Active', val: stats.activeEmps ?? 0 },
          { label: 'Inactive', val: stats.inactiveEmps ?? 0 },
          { label: 'Departments', val: stats.depts ?? 0 },
          { label: 'Teams / Squads', val: stats.squads ?? 0 },
          { label: 'Managers', val: stats.managers ?? 0 },
          { label: 'HR Members', val: stats.hrs ?? 0 },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {/* 2. Attendance & 3. Leave Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Attendance Overview</h2>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="p-3 bg-emerald-50 rounded-lg"><div className="font-bold text-emerald-700">{stats.present}</div><div className="text-xs text-emerald-700">Present</div></div>
            <div className="p-3 bg-rose-50 rounded-lg"><div className="font-bold text-rose-700">{stats.absent}</div><div className="text-xs text-rose-700">Absent</div></div>
            <div className="p-3 bg-amber-50 rounded-lg"><div className="font-bold text-amber-700">{stats.late}</div><div className="text-xs text-amber-700">Late</div></div>
            <div className="p-3 bg-blue-50 rounded-lg"><div className="font-bold text-blue-700">{stats.wfh}</div><div className="text-xs text-blue-700">WFH</div></div>
            <div className="p-3 bg-indigo-50 rounded-lg col-span-2"><div className="font-bold text-indigo-700">{stats.attPct}%</div><div className="text-xs text-indigo-700">Attendance Rate</div></div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Leave Overview</h2>
          <div className="grid grid-cols-4 gap-3 text-center text-sm">
            <div className="p-3 bg-slate-50 rounded-lg"><div className="font-bold">{stats.totalLeaves}</div><div className="text-xs text-slate-500">Total</div></div>
            <div className="p-3 bg-amber-50 rounded-lg"><div className="font-bold text-amber-700">{stats.pendingLeaves}</div><div className="text-xs text-amber-700">Pending</div></div>
            <div className="p-3 bg-emerald-50 rounded-lg"><div className="font-bold text-emerald-700">{stats.approvedLeaves}</div><div className="text-xs text-emerald-700">Approved</div></div>
            <div className="p-3 bg-rose-50 rounded-lg"><div className="font-bold text-rose-700">{stats.rejectedLeaves}</div><div className="text-xs text-rose-700">Rejected</div></div>
          </div>
        </div>
      </div>

      {/* 4. Payroll & 5. Recruitment Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Payroll Overview</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 bg-slate-50 rounded-lg">Monthly Payroll: <span className="font-bold">{fmt(stats.monthlyPayroll)}</span></div>
            <div className="p-3 bg-emerald-50 rounded-lg">Salary Paid: <span className="font-bold text-emerald-700">{fmt(stats.salaryPaid)}</span></div>
            <div className="p-3 bg-amber-50 rounded-lg">Pending Salary: <span className="font-bold text-amber-700">{fmt(stats.pendingSalary)}</span></div>
            <div className="p-3 bg-slate-50 rounded-lg">Reimbursements: <span className="font-bold">{fmt(stats.reimbursements)}</span></div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Recruitment Overview</h2>
          <div className="grid grid-cols-4 gap-3 text-center text-sm">
            <div className="p-3 bg-slate-50 rounded-lg"><div className="font-bold">{stats.jobs}</div><div className="text-xs text-slate-500">Jobs</div></div>
            <div className="p-3 bg-blue-50 rounded-lg"><div className="font-bold text-blue-700">{stats.cands}</div><div className="text-xs text-blue-700">Candidates</div></div>
            <div className="p-3 bg-amber-50 rounded-lg"><div className="font-bold text-amber-700">{stats.interviews}</div><div className="text-xs text-amber-700">Interviews</div></div>
            <div className="p-3 bg-emerald-50 rounded-lg"><div className="font-bold text-emerald-700">{stats.selectedCands}</div><div className="text-xs text-emerald-700">Selected</div></div>
          </div>
        </div>
      </div>

      {/* 6. Project & Task Overview & 7. Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Project &amp; Task Overview</h2>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="p-3 bg-slate-50 rounded-lg"><div className="font-bold">{stats.totalProjs}</div><div className="text-xs text-slate-500">Projects</div></div>
            <div className="p-3 bg-indigo-50 rounded-lg"><div className="font-bold text-indigo-700">{stats.activeProjs}</div><div className="text-xs text-indigo-700">Active Proj.</div></div>
            <div className="p-3 bg-emerald-50 rounded-lg"><div className="font-bold text-emerald-700">{stats.completedProjs}</div><div className="text-xs text-emerald-700">Completed</div></div>
            <div className="p-3 bg-amber-50 rounded-lg"><div className="font-bold text-amber-700">{stats.pendingTasks}</div><div className="text-xs text-amber-700">Pending Tasks</div></div>
            <div className="p-3 bg-blue-50 rounded-lg"><div className="font-bold text-blue-700">{stats.inProgressTasks}</div><div className="text-xs text-blue-700">In Progress</div></div>
            <div className="p-3 bg-rose-50 rounded-lg"><div className="font-bold text-rose-700">{stats.overdueTasks}</div><div className="text-xs text-rose-700">Overdue</div></div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Performance Overview</h2>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="p-3 bg-amber-50 rounded-lg"><div className="font-bold text-amber-700">{stats.pendingReviews}</div><div className="text-xs text-amber-700">Pending Reviews</div></div>
            <div className="p-3 bg-emerald-50 rounded-lg"><div className="font-bold text-emerald-700">{stats.completedReviews}</div><div className="text-xs text-emerald-700">Completed</div></div>
            <div className="p-3 bg-indigo-50 rounded-lg"><div className="font-bold text-indigo-700">{stats.avgRating}</div><div className="text-xs text-indigo-700">Avg Rating</div></div>
          </div>
        </div>
      </div>

      {/* 8. ApexCharts & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Workforce &amp; Delivery Overview</h2>
          <Chart
            type="area"
            height={260}
            series={[
              {
                name: 'Count',
                data: [
                  stats.totalEmps ?? 0,
                  stats.totalProjs ?? 0,
                  stats.totalTasks ?? 0,
                  stats.cands ?? 0,
                ],
              },
            ]}
            options={{
              chart: { toolbar: { show: false } },
              xaxis: { categories: ['Employees', 'Projects', 'Tasks', 'Candidates'] },
              colors: ['#4F46E5'],
              dataLabels: { enabled: false },
              stroke: { curve: 'smooth', width: 2 },
            }}
          />
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Attendance Overview (Donut)</h2>
          <Chart
            type="donut"
            height={260}
            series={[
              stats.present ?? 0,
              stats.absent ?? 0,
              stats.late ?? 0,
              stats.wfh ?? 0,
            ]}
            options={{
              labels: ['Present', 'Absent', 'Late', 'WFH'],
              colors: ['#10B981', '#EF4444', '#F59E0B', '#3B82F6'],
              legend: { position: 'bottom' },
            }}
          />
        </div>
      </div>

      {/* 9. Recent Activities & 10. System Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">Recent Activities</h2>
          <ul className="space-y-2 text-sm text-slate-700">
            {activities.length === 0 ? (
              <li className="text-slate-500">No recent activities.</li>
            ) : (
              activities.map((a, i) => <li key={i} className="border-b border-slate-100 pb-1.5">{a}</li>)
            )}
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-slate-900 mb-3">System Alerts &amp; Notifications</h2>
          <ul className="space-y-2 text-sm text-amber-800">
            {alerts.map((a, i) => (
              <li key={i} className="p-2.5 rounded-lg bg-amber-50">{a}</li>
            ))}
          </ul>
        </div>
      </div>


    </div>
  );
}
