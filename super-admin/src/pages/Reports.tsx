import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

type CategoryId =
  | 'employee'
  | 'attendance'
  | 'leave'
  | 'payroll'
  | 'recruitment'
  | 'performance'
  | 'training'
  | 'project'
  | 'team'
  | 'audit';

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'employee', label: '1. Employee Reports' },
  { id: 'attendance', label: '2. Attendance Reports' },
  { id: 'leave', label: '3. Leave Reports' },
  { id: 'payroll', label: '4. Payroll Reports' },
  { id: 'recruitment', label: '5. Recruitment Reports' },
  { id: 'performance', label: '6. Performance Reports' },
  { id: 'training', label: '7. Training Reports' },
  { id: 'project', label: '8. Project & Task' },
  { id: 'team', label: '9. Team Reports' },
  { id: 'audit', label: '10. System & Audit' },
];

export default function Reports() {
  const [cat, setCat] = useState<CategoryId>('employee');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  const [data, setData] = useState<{
    employees: any[];
    attendance: any[];
    leaves: any[];
    payroll: any[];
    candidates: any[];
    reviews: any[];
    training: any[];
    projects: any[];
    tasks: any[];
    audits: any[];
  }>({
    employees: [],
    attendance: [],
    leaves: [],
    payroll: [],
    candidates: [],
    reviews: [],
    training: [],
    projects: [],
    tasks: [],
    audits: [],
  });

  useEffect(() => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/employees`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/attendance/records`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/leaves`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/payroll/runs`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/recruitment/candidates`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/performance/reviews`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/training`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/projects`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/tasks`, { headers }).then((r) => r.json()).catch(() => ({})),
      fetch(`${baseUrl}/super-admin/roles`, { headers }).then((r) => r.json()).catch(() => ({})),
    ])
      .then(([empJ, attJ, lvJ, payJ, candJ, perfJ, trJ, projJ, taskJ, roleJ]) => {
        setData({
          employees: empJ?.data || empJ?.employees || [],
          attendance: attJ?.data || attJ?.records || [],
          leaves: lvJ?.data || lvJ?.leaves || [],
          payroll: payJ?.runs || payJ?.data || [],
          candidates: candJ?.data || candJ?.candidates || [],
          reviews: perfJ?.reviews || perfJ?.data || [],
          training: trJ?.data || trJ?.courses || [],
          projects: projJ?.data || projJ?.projects || [],
          tasks: taskJ?.data || taskJ?.tasks || [],
          audits: roleJ?.auditLogs || [],
        });
      })
      .catch(() => toast.error('Unable to load reports'))
      .finally(() => setLoading(false));
  }, []);

  const departments = useMemo(() => {
    const set = new Set<string>();
    data.employees.forEach((e) => {
      if (e.department) set.add(e.department);
    });
    return ['All', ...Array.from(set)];
  }, [data.employees]);

  const activeRows = useMemo(() => {
    let rows: Record<string, any>[] = [];
    switch (cat) {
      case 'employee':
        rows = data.employees.map((e) => ({
          ID: e.id || e.employee_code || '—',
          Name: e.name || e.full_name || '—',
          Department: e.department || '—',
          Designation: e.designation || '—',
          Status: e.status || 'Active',
        }));
        break;
      case 'attendance':
        rows = data.attendance.map((a) => ({
          Employee: a.employee_name || a.employee_id || '—',
          Department: a.department || '—',
          Date: a.attendance_date || '—',
          Type: a.attendance_type || a.status || '—',
          Mode: a.work_mode || 'Office',
        }));
        break;
      case 'leave':
        rows = data.leaves.map((l) => ({
          Employee: l.employeeName || l.employeeCode || '—',
          Type: l.leaveType || 'Leave',
          From: l.startDate || l.fromDate || '—',
          To: l.endDate || l.toDate || '—',
          Status: l.status || 'Pending',
        }));
        break;
      case 'payroll':
        rows = data.payroll.map((p) => ({
          PayrollID: p.id || '—',
          Month: p.month || '—',
          Employees: p.totalEmployees ?? 0,
          NetSalary: `₹${Number(p.netSalary || 0).toLocaleString('en-IN')}`,
          Status: p.status || 'Draft',
        }));
        break;
      case 'recruitment':
        rows = data.candidates.map((c) => ({
          Name: c.name || c.fullName || '—',
          Role: c.position || c.jobTitle || '—',
          Email: c.email || '—',
          Stage: c.status || 'Applied',
        }));
        break;
      case 'performance':
        rows = data.reviews.map((r) => ({
          ReviewID: r.id || '—',
          Employee: r.employee_name || r.employee_id || '—',
          Cycle: r.cycle_name || r.review_period || '—',
          Rating: r.overall_rating ?? '—',
          Status: r.status || 'Pending',
        }));
        break;
      case 'training':
        rows = data.training.map((t) => ({
          Course: t.title || t.courseName || '—',
          Category: t.category || 'Technical',
          Progress: `${t.progress || 0}%`,
          Status: t.status || 'Assigned',
        }));
        break;
      case 'project':
        rows = data.projects.map((p) => ({
          Project: p.projectName || p.title || '—',
          Client: p.clientName || 'Internal',
          Progress: `${p.progress || 0}%`,
          Status: p.status || 'Active',
        }));
        break;
      case 'team':
        rows = data.employees.map((e) => {
          const name = e.name || e.full_name || 'Employee';
          const myTasks = data.tasks.filter((t) => t.assigneeName === name);
          return {
            Employee: name,
            Department: e.department || '—',
            Tasks: myTasks.length,
            Completed: myTasks.filter((t) => ['done', 'completed'].includes((t.status || '').toLowerCase())).length,
          };
        });
        break;
      case 'audit':
        rows = data.audits.map((a) => ({
          Timestamp: a.timestamp ? new Date(a.timestamp).toLocaleString() : '—',
          Actor: a.actor || 'Admin',
          Module: a.module || 'roles',
          Action: a.action || '—',
        }));
        break;
    }

    const q = search.toLowerCase().trim();
    return rows.filter((row) => {
      const matchDept =
        deptFilter === 'All' || !row.Department || row.Department === deptFilter;
      const matchSearch =
        !q || Object.values(row).some((v) => String(v).toLowerCase().includes(q));
      return matchDept && matchSearch;
    });
  }, [cat, data, search, deptFilter]);

  const exportCsv = () => {
    if (activeRows.length === 0) return;
    const cols = Object.keys(activeRows[0]);
    const header = cols.join(',') + '\n';
    const body = activeRows
      .map((r) => cols.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cat}-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Enterprise Reports...</span>
      </div>
    );
  }

  const cols = activeRows.length > 0 ? Object.keys(activeRows[0]) : [];

  return (
    <div className=" space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-500 mt-1">
            Generate, preview &amp; export live reports across all EMS modules
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            Print / PDF
          </button>
          <button
            onClick={exportCsv}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* 10 Report Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition ${cat === c.id
              ? 'bg-indigo-600 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 shadow-sm">
        <input
          type="text"
          placeholder="Search report records..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        />
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
        >
          {departments.map((d) => (
            <option key={d} value={d}>
              {d === 'All' ? 'All Departments' : d}
            </option>
          ))}
        </select>
      </div>

      {/* Preview Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              {cols.map((col) => (
                <th key={col} className="p-3">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activeRows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(1, cols.length)} className="p-6 text-center text-slate-500">
                  No records found for this report.
                </td>
              </tr>
            ) : (
              activeRows.map((row, idx) => (
                <tr key={idx} className="border-b border-slate-100">
                  {cols.map((col) => (
                    <td key={col} className="p-3 text-slate-800">
                      {row[col]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
