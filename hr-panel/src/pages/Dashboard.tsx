import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactApexChart from 'react-apexcharts';
import {
  Users,
  UserPlus,
  Briefcase,
  CalendarClock,
  CalendarDays,
  GraduationCap,
  UserMinus,
  TrendingUp,
  Megaphone,
  ArrowRight,
} from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface DashboardData {
  kpis: {
    totalEmployees: number;
    activeEmployees: number;
    newJoinings: number;
    totalCandidates: number;
    interviewsScheduled: number;
    pendingLeaves: number;
    activeTrainings: number;
    openResignations: number;
  };
  departmentBreakdown: { department: string; count: number }[];
  recruitmentFunnel: { stage: string; count: number }[];
  recentEmployees: {
    id: string;
    name: string;
    department: string;
    designation: string;
    joining_date: string;
    status: string;
  }[];
  recentCandidates: {
    id: string;
    name: string;
    role: string;
    stage: string;
    status: string;
  }[];
  recentNotices: {
    noticeCode: string;
    title: string;
    category: string;
    publishDate: string;
  }[];
}

const emptyData: DashboardData = {
  kpis: {
    totalEmployees: 0,
    activeEmployees: 0,
    newJoinings: 0,
    totalCandidates: 0,
    interviewsScheduled: 0,
    pendingLeaves: 0,
    activeTrainings: 0,
    openResignations: 0,
  },
  departmentBreakdown: [],
  recruitmentFunnel: [],
  recentEmployees: [],
  recentCandidates: [],
  recentNotices: [],
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>(emptyData);
  const [loading, setLoading] = useState(true);

  const baseUrl = API_BASE;

  useEffect(() => {
    fetch(`${baseUrl}/dashboard/hr-summary`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && res?.data) {
          setData(res.data);
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const { kpis } = data;
  const activeRate =
    kpis.totalEmployees > 0 ? Math.round((kpis.activeEmployees / kpis.totalEmployees) * 100) : 0;

  const kpiCards = [
    {
      label: 'Total Employees',
      value: kpis.totalEmployees,
      sub: `${kpis.activeEmployees} Active`,
      icon: Users,
      to: '/employees',
    },
    {
      label: 'New Joinings',
      value: kpis.newJoinings,
      sub: 'This Month',
      icon: UserPlus,
      to: '/employees',
    },
    {
      label: 'Total Candidates',
      value: kpis.totalCandidates,
      sub: 'In Hiring Pipeline',
      icon: Briefcase,
      to: '/candidates',
    },
    {
      label: 'Interviews Scheduled',
      value: kpis.interviewsScheduled,
      sub: 'Active Rounds',
      icon: CalendarClock,
      to: '/interviews',
    },
    {
      label: 'Leave Approvals',
      value: kpis.pendingLeaves,
      sub: 'Awaiting HR Sign-off',
      icon: CalendarDays,
      to: '/leaves',
    },
    {
      label: 'Active Trainings',
      value: kpis.activeTrainings,
      sub: 'Upcoming & Ongoing',
      icon: GraduationCap,
      to: '/training',
    },
    {
      label: 'Resignation Requests',
      value: kpis.openResignations,
      sub: 'In Notice / Clearance',
      icon: UserMinus,
      to: '/resignations',
    },
    {
      label: 'Retention & Active',
      value: `${activeRate}%`,
      sub: 'Active Workforce Ratio',
      icon: TrendingUp,
      to: '/reports',
    },
  ];

  const barColors = ['#3b82f6', '#4ade80', '#eab308', '#f43f5e', '#8b5cf6', '#64748b', '#14b8a6', '#4f46e5'];

  const deptChartOptions: ApexCharts.ApexOptions = {
    chart: {
      type: 'bar',
      toolbar: { show: true },
      fontFamily: 'inherit',
    },
    plotOptions: {
      bar: {
        columnWidth: '45%',
        distributed: true,
      },
    },
    colors: barColors,
    dataLabels: { enabled: false },
    legend: { show: false },
    xaxis: {
      categories: data.departmentBreakdown.map((d) => d.department),
      labels: {
        style: {
          colors: barColors,
          fontSize: '12px',
          fontWeight: 600,
        },
      },
    },
    yaxis: {
      title: { text: 'Employees', style: { color: '#334155', fontSize: '12px', fontWeight: 600 } },
      labels: { style: { colors: '#475569', fontSize: '11px' } },
    },
    grid: { borderColor: '#e2e8f0', strokeDashArray: 0 },
    tooltip: { theme: 'light' },
  };

  const pipelineChartOptions: ApexCharts.ApexOptions = {
    chart: {
      type: 'bar',
      toolbar: { show: true },
      fontFamily: 'inherit',
    },
    plotOptions: {
      bar: {
        columnWidth: '45%',
        distributed: true,
      },
    },
    colors: barColors,
    dataLabels: { enabled: false },
    legend: { show: false },
    xaxis: {
      categories: data.recruitmentFunnel.map((s) => s.stage),
      labels: {
        style: {
          colors: barColors,
          fontSize: '12px',
          fontWeight: 600,
        },
      },
    },
    yaxis: {
      title: { text: 'Candidates', style: { color: '#334155', fontSize: '12px', fontWeight: 600 } },
      labels: { style: { colors: '#475569', fontSize: '11px' } },
    },
    grid: { borderColor: '#e2e8f0', strokeDashArray: 0 },
    tooltip: { theme: 'light' },
  };

  if (loading) {
    return <PageLoader text="Loading dashboard..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">HR Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time overview of employees, hiring pipeline, trainings, leaves, and exits.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/add-employee"
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition"
          >
            Add Employee
          </Link>
          <Link
            to="/recruitment"
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition"
          >
            Post Job Opening
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-sm hover:border-rose-200 transition block"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {item.label}
                </span>
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Icon size={18} />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold text-slate-900">
                {loading ? '—' : item.value}
              </div>
              <div className="mt-1 text-xs text-slate-500">{item.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Headcount Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Department Headcount</h2>
              <p className="text-xs text-slate-500">Employee distribution across engineering &amp; ops</p>
            </div>
            <Link to="/employees" className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1">
              View All <ArrowRight size={13} />
            </Link>
          </div>
          {data.departmentBreakdown.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">No department data available yet.</div>
          ) : (
            <ReactApexChart
              type="bar"
              height={260}
              options={deptChartOptions}
              series={[{ name: 'Employees', data: data.departmentBreakdown.map((d) => d.count) }]}
            />
          )}
        </div>

        {/* Recruitment Funnel Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Candidate Hiring Pipeline</h2>
              <p className="text-xs text-slate-500">Candidates by current recruitment stage</p>
            </div>
            <Link to="/candidates" className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1">
              View Pipeline <ArrowRight size={13} />
            </Link>
          </div>
          {data.recruitmentFunnel.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">No candidate pipeline data available yet.</div>
          ) : (
            <ReactApexChart
              type="bar"
              height={280}
              options={pipelineChartOptions}
              series={[{ name: 'Candidates', data: data.recruitmentFunnel.map((s) => s.count) }]}
            />
          )}
        </div>
      </div>

      {/* Recent Employees & Candidates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Employees */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Employees</h2>
              <p className="text-xs text-slate-500">Latest onboarded team members</p>
            </div>
            <Link to="/employees" className="text-xs font-semibold text-rose-600 hover:underline">
              See All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Employee</th>
                  <th className="py-2.5 px-4">Department</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {data.recentEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-slate-400">No employees found.</td>
                  </tr>
                ) : (
                  data.recentEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-slate-900">{emp.name}</div>
                        <div className="text-xs text-slate-400">{emp.designation || emp.id}</div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{emp.department || '—'}</td>
                      <td className="py-2.5 px-4">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                          {emp.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Candidates */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Candidates</h2>
              <p className="text-xs text-slate-500">Latest applicants in recruitment</p>
            </div>
            <Link to="/candidates" className="text-xs font-semibold text-rose-600 hover:underline">
              See All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Candidate</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {data.recentCandidates.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-slate-400">No candidates found.</td>
                  </tr>
                ) : (
                  data.recentCandidates.map((cand) => (
                    <tr key={cand.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-medium text-slate-900">{cand.name}</td>
                      <td className="py-2.5 px-4 text-slate-600">{cand.role || '—'}</td>
                      <td className="py-2.5 px-4">
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                          {cand.stage || cand.status || 'Applied'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Latest Announcements */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Megaphone size={18} className="text-rose-600" />
            <h2 className="text-base font-bold text-slate-900">Latest Announcements</h2>
          </div>
          <Link to="/announcements" className="text-xs font-semibold text-rose-600 hover:underline">
            View All
          </Link>
        </div>
        {data.recentNotices.length === 0 ? (
          <p className="text-sm text-slate-400">No published announcements yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.recentNotices.map((n) => (
              <div key={n.noticeCode} className="rounded-xl border border-slate-200/80 p-3.5 bg-slate-50/50">
                <div className="text-[11px] font-semibold text-rose-600">{n.category}</div>
                <div className="mt-1 text-sm font-semibold text-slate-900 line-clamp-1">{n.title}</div>
                <div className="mt-1 text-xs text-slate-400">{n.publishDate}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
