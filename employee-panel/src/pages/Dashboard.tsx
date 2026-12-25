import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Chart from 'react-apexcharts';
import {
  Calendar,
  CheckSquare,
  Clock,
  FolderKanban,
  Megaphone,
  Video,
} from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

export default function Dashboard() {
  const navigate = useNavigate();
  const baseUrl = API_BASE;

  const user = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const empCode = user.employeeCode || '';
    Promise.allSettled([
      fetch(`${baseUrl}/tasks`).then((r) => r.json()),
      fetch(`${baseUrl}/projects`).then((r) => r.json()),
      fetch(`${baseUrl}/leaves`).then((r) => r.json()),
      fetch(`${baseUrl}/meetings`).then((r) => r.json()),
      fetch(`${baseUrl}/announcements`).then((r) => r.json()),
    ])
      .then(([tRes, pRes, lRes, mRes, aRes]) => {
        if (!active) return;
        if (tRes.status === 'fulfilled' && Array.isArray(tRes.value?.data || tRes.value?.tasks)) {
          setTasks(tRes.value.data || tRes.value.tasks || []);
        }
        if (pRes.status === 'fulfilled' && Array.isArray(pRes.value?.data || pRes.value?.projects)) {
          setProjects(pRes.value.data || pRes.value.projects || []);
        }
        if (lRes.status === 'fulfilled' && Array.isArray(lRes.value?.data || lRes.value?.leaves)) {
          const allLeaves = lRes.value.data || lRes.value.leaves || [];
          setLeaves(
            empCode
              ? allLeaves.filter((l: any) => !l.employeeId || l.employeeId === empCode)
              : allLeaves
          );
        }
        if (mRes.status === 'fulfilled' && Array.isArray(mRes.value?.data)) {
          setMeetings(mRes.value.data);
        }
        if (aRes.status === 'fulfilled' && Array.isArray(aRes.value?.data)) {
          setAnnouncements(aRes.value.data);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [baseUrl, user.employeeCode]);

  const taskStats = useMemo(() => {
    const pending = tasks.filter((t) => t.status === 'Pending' || t.status === 'To Do').length;
    const inProgress = tasks.filter((t) => t.status === 'In Progress').length;
    const completed = tasks.filter((t) => t.status === 'Completed' || t.status === 'Done').length;
    return { pending, inProgress, completed };
  }, [tasks]);

  const upcomingMeetings = useMemo(
    () => meetings.filter((m) => m.status === 'Scheduled' || m.status === 'In Progress').slice(0, 3),
    [meetings]
  );

  const weeklyHoursOptions: ApexCharts.ApexOptions = {
    chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'inherit' },
    colors: ['#0284c7'],
    plotOptions: { bar: { borderRadius: 6, columnWidth: '45%' } },
    dataLabels: { enabled: false },
    xaxis: { categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] },
    yaxis: { title: { text: 'Hours' } },
    grid: { borderColor: '#f1f5f9' },
  };

  const weeklyHoursSeries = [{ name: 'Worked Hours', data: [8.5, 9.0, 8.2, 8.8, 7.5, 0] }];

  const taskDonutOptions: ApexCharts.ApexOptions = {
    chart: { type: 'donut', fontFamily: 'inherit' },
    labels: ['Pending', 'In Progress', 'Completed'],
    colors: ['#f59e0b', '#0284c7', '#10b981'],
    legend: { position: 'bottom' },
    dataLabels: { enabled: true },
  };

  const taskDonutSeries = [
    taskStats.pending || 1,
    taskStats.inProgress || 1,
    taskStats.completed || 1,
  ];

  if (loading) {
    return <PageLoader text="Loading dashboard..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user.fullName || 'Employee'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {user.designation || 'Software Engineer'} • {user.department || 'Engineering'} •{' '}
            {user.employeeCode || 'EMP001'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/leaves')}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
          >
            Apply Leave
          </button>
          <button
            onClick={() => navigate('/timesheet')}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            Log Work
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => navigate('/tasks')}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 cursor-pointer hover:border-sky-300 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Tasks</span>
            <CheckSquare size={18} className="text-sky-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{tasks.length}</p>
          <p className="text-xs text-amber-600 mt-1">{taskStats.pending} pending</p>
        </div>

        <div
          onClick={() => navigate('/projects')}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 cursor-pointer hover:border-sky-300 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Active Projects</span>
            <FolderKanban size={18} className="text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{projects.length}</p>
          <p className="text-xs text-slate-500 mt-1">Assigned sprints</p>
        </div>

        <div
          onClick={() => navigate('/leaves')}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 cursor-pointer hover:border-sky-300 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Leave Requests</span>
            <Calendar size={18} className="text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{leaves.length}</p>
          <p className="text-xs text-slate-500 mt-1">This year</p>
        </div>

        <div
          onClick={() => navigate('/meetings')}
          className="bg-white rounded-2xl border border-slate-200/80 p-4 cursor-pointer hover:border-sky-300 transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Upcoming Meetings</span>
            <Video size={18} className="text-violet-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{upcomingMeetings.length}</p>
          <p className="text-xs text-slate-500 mt-1">Scheduled calls</p>
        </div>
      </div>

      {/* ApexCharts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold text-slate-900">Weekly Work Hours</h2>
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Clock size={13} /> This Week
            </span>
          </div>
          <Chart options={weeklyHoursOptions} series={weeklyHoursSeries} type="bar" height={250} />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <h2 className="text-base font-bold text-slate-900 mb-2">Task Breakdown</h2>
          <Chart options={taskDonutOptions} series={taskDonutSeries} type="donut" height={250} />
        </div>
      </div>

      {/* Bottom Live Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Upcoming Meetings */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Video size={16} className="text-sky-600" /> Upcoming Meetings
            </h2>
            <button
              onClick={() => navigate('/meetings')}
              className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          {loading ? (
            <p className="text-xs text-slate-500">Loading...</p>
          ) : upcomingMeetings.length === 0 ? (
            <p className="text-xs text-slate-500">No upcoming meetings scheduled.</p>
          ) : (
            upcomingMeetings.map((m) => (
              <div
                key={m.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">{m.title}</p>
                  <p className="text-xs text-slate-500">
                    {m.meetingDate} • {m.startTime} • {m.location}
                  </p>
                </div>
                {m.meetingLink && (
                  <a
                    href={m.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold"
                  >
                    Join
                  </a>
                )}
              </div>
            ))
          )}
        </div>

        {/* Latest Announcements */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Megaphone size={16} className="text-sky-600" /> Latest Announcements
            </h2>
            <button
              onClick={() => navigate('/announcements')}
              className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          {loading ? (
            <p className="text-xs text-slate-500">Loading...</p>
          ) : announcements.length === 0 ? (
            <p className="text-xs text-slate-500">No announcements yet.</p>
          ) : (
            announcements.slice(0, 3).map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-sm font-semibold text-slate-800">{a.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {a.category} • {a.publishDate}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
