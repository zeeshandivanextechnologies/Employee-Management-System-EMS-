import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function TeamReports() {
  const [loading, setLoading] = useState(true);
  const [empRows, setEmpRows] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    teamSize: 0,
    attRate: 0,
    taskRate: 0,
    totalHours: 0,
    avgRating: '—',
  });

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
      fetch(`${baseUrl}/performance/reviews`, { headers }).then((r) => r.json()).catch(() => ({})),
    ])
      .then(([empJ, attJ, lvJ, projJ, taskJ, tsJ, perfJ]) => {
        const emps: any[] = empJ?.data || empJ?.employees || [];
        const atts: any[] = attJ?.data || attJ?.records || [];
        const leaves: any[] = lvJ?.data || lvJ?.leaves || [];
        const projs: any[] = projJ?.data || projJ?.projects || [];
        const tasks: any[] = taskJ?.data || taskJ?.tasks || [];
        const timesheets: any[] = tsJ?.data || tsJ?.timesheets || [];
        const reviews: any[] = perfJ?.reviews || perfJ?.data || [];

        const presentCount = atts.filter((a) => a.attendance_type === 'Present' || a.status === 'Present').length;
        const attRate = atts.length ? Math.round((presentCount / atts.length) * 100) : 0;
        const completedTasks = tasks.filter((t) => ['done', 'completed'].includes((t.status || '').toLowerCase())).length;
        const taskRate = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
        const totalHours = timesheets.reduce((s, t) => s + Number(t.hours || 0), 0);
        const avgRating = reviews.length
          ? (reviews.reduce((s, r) => s + Number(r.overall_rating || r.rating || 0), 0) / reviews.length).toFixed(1)
          : '—';

        setSummary({
          teamSize: emps.length,
          attRate,
          taskRate,
          totalHours,
          avgRating,
        });

        setProjects(projs);

        setEmpRows(
          emps.map((e) => {
            const name = e.name || e.fullName || e.full_name || 'Employee';
            const code = e.id || e.employeeCode || e.employee_code || '';
            const myTasks = tasks.filter((t) => t.assigneeName === name || t.employeeCode === code);
            const myDone = myTasks.filter((t) => ['done', 'completed'].includes((t.status || '').toLowerCase())).length;
            const myHours = timesheets
              .filter((t) => t.employeeName === name || t.employeeCode === code)
              .reduce((s, t) => s + Number(t.hours || 0), 0);
            const myLeaves = leaves.filter((l) => l.employeeName === name || l.employeeCode === code).length;
            return {
              code,
              name,
              department: e.department || '—',
              designation: e.designation || '—',
              assigned: myTasks.length,
              completed: myDone,
              pct: myTasks.length ? Math.round((myDone / myTasks.length) * 100) : 0,
              hours: myHours,
              leaves: myLeaves,
            };
          })
        );
      })
      .catch(() => toast.error('Unable to load team reports'))
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    const header = 'Code,Name,Department,Designation,Assigned Tasks,Completed Tasks,Completion %,Hours Logged,Leaves\n';
    const rows = empRows
      .map((r) =>
        [r.code, `"${r.name}"`, `"${r.department}"`, `"${r.designation}"`, r.assigned, r.completed, `${r.pct}%`, r.hours, r.leaves].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `team-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Team Reports...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Reports</h1>
          <p className="text-sm text-slate-500 mt-1">
            Software delivery, sprint productivity, attendance &amp; timesheet analytics
          </p>
        </div>
        <button
          onClick={exportCsv}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
        >
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Team Size', val: summary.teamSize },
          { label: 'Attendance Rate', val: `${summary.attRate}%` },
          { label: 'Task Completion', val: `${summary.taskRate}%` },
          { label: 'Logged Hours', val: `${summary.totalHours}h` },
          { label: 'Avg Rating', val: summary.avgRating },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {/* Employee-wise Productivity Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <div className="p-4 border-b border-slate-200 font-bold text-slate-900">
          Employee-wise Productivity &amp; Attendance Report
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3">Employee</th>
              <th className="p-3">Department</th>
              <th className="p-3">Assigned</th>
              <th className="p-3">Completed</th>
              <th className="p-3">Completion %</th>
              <th className="p-3">Hours</th>
              <th className="p-3">Leaves</th>
            </tr>
          </thead>
          <tbody>
            {empRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-500">
                  No team data available.
                </td>
              </tr>
            ) : (
              empRows.map((r) => (
                <tr key={r.code || r.name} className="border-b border-slate-100">
                  <td className="p-3 font-semibold text-slate-900">
                    {r.name} {r.code ? `(${r.code})` : ''}
                  </td>
                  <td className="p-3">{r.department}</td>
                  <td className="p-3">{r.assigned}</td>
                  <td className="p-3 text-emerald-700 font-semibold">{r.completed}</td>
                  <td className="p-3 font-bold text-indigo-600">{r.pct}%</td>
                  <td className="p-3">{r.hours}h</td>
                  <td className="p-3">{r.leaves}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Project Delivery Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 shadow-sm">
        <h2 className="font-bold text-slate-900">Project Delivery Summary</h2>
        {projects.length === 0 ? (
          <p className="text-sm text-slate-500">No projects found.</p>
        ) : (
          projects.map((p, i) => (
            <div key={p.id || i} className="flex justify-between items-center border-b border-slate-100 pb-2 text-sm">
              <span className="font-semibold text-slate-800">{p.projectName || p.title}</span>
              <span className="text-xs text-slate-600">
                {p.status || 'Active'} • {p.progress || 0}% Complete
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
