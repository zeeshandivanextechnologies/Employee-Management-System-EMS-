import { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock, CheckCircle2, XCircle, AlertCircle, Download, Bell, Settings, History, Eye, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api/v1';

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || localStorage.getItem('superAdminToken') || '';
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || 'Request failed');
  return data;
}

type TabKey = 'dashboard' | 'all' | 'pending' | 'overtime' | 'audit' | 'settings';

export default function Timesheet() {
  const [tab, setTab] = useState<TabKey>('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({});
  const [timesheets, setTimesheets] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({
    daily_hours: 8,
    weekly_hours: 40,
    submission_frequency: 'Weekly',
    submission_deadline: 'Friday 6:00 PM',
    overtime_rule: 'Hours > 8h/day require manager approval',
    lock_days: 7,
    weekend_rule: 'Saturday & Sunday Off',
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selected, setSelected] = useState<any>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/timesheets/super-admin/overview');
      if (res?.success && res?.data) {
        setStats(res.data.stats || {});
        setTimesheets(res.data.timesheets || []);
        setAuditLogs(res.data.auditLogs || []);
        if (res.data.settings) setSettings(res.data.settings);
      }
    } catch {
      toast.error('Failed to load timesheets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const departments = useMemo(() => {
    const set = new Set<string>(['All']);
    timesheets.forEach((t) => {
      if (t.department) set.add(t.department);
    });
    return Array.from(set);
  }, [timesheets]);

  const filtered = useMemo(() => {
    return timesheets.filter((t) => {
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        String(t.employee_name || '').toLowerCase().includes(q) ||
        String(t.employee_id || '').toLowerCase().includes(q) ||
        String(t.project_name || '').toLowerCase().includes(q) ||
        String(t.task_name || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || String(t.status || '').toLowerCase() === statusFilter.toLowerCase();
      const matchDept = deptFilter === 'All' || t.department === deptFilter;
      return matchQ && matchStatus && matchDept;
    });
  }, [timesheets, search, statusFilter, deptFilter]);

  const pendingList = useMemo(
    () => filtered.filter((t) => String(t.status || 'Pending').toLowerCase() === 'pending'),
    [filtered]
  );

  const overtimeList = useMemo(
    () => filtered.filter((t) => Number(t.total_hours || 0) > Number(settings.daily_hours || 8)),
    [filtered, settings.daily_hours]
  );

  const handleStatusUpdate = async (id: string | number, status: 'Approved' | 'Rejected') => {
    try {
      await apiFetch(`/timesheets/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success(`Timesheet ${status}`);
      loadData();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSendReminder = async (t: any) => {
    try {
      await apiFetch('/timesheets/super-admin/reminder', {
        method: 'POST',
        body: JSON.stringify({ timesheetId: t.timesheet_code || t.id, employeeName: t.employee_name }),
      });
      toast.success(`Reminder sent for ${t.employee_name || t.employee_id}`);
      loadData();
    } catch {
      toast.error('Failed to send reminder');
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await apiFetch('/timesheets/super-admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      toast.success('Timesheet settings saved');
      loadData();
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Timesheet ID', 'Employee ID', 'Employee Name', 'Department', 'Project', 'Task', 'Date', 'Hours', 'Status'];
    const lines = [
      headers.join(','),
      ...filtered.map((t) =>
        [
          t.timesheet_code || t.id,
          t.employee_id,
          `"${t.employee_name || ''}"`,
          `"${t.department || ''}"`,
          `"${t.project_name || ''}"`,
          `"${t.task_name || ''}"`,
          String(t.work_date || t.created_at || '').slice(0, 10),
          t.total_hours || 0,
          t.status || 'Pending',
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timesheets-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'all', label: 'All Timesheets' },
    { key: 'pending', label: `Pending (${pendingList.length})` },
    { key: 'overtime', label: `Overtime (${overtimeList.length})` },
    { key: 'audit', label: 'Audit Logs' },
    { key: 'settings', label: 'Settings' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Timesheet Management</h1>
          <p className="text-sm text-slate-500">Company-wide work logs, approvals, overtime & configuration</p>
        </div>
        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${tab === t.key ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">Loading Timesheet...</span>
        </div>
      ) : (
        <>
          {tab === 'dashboard' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Employees', value: stats.totalEmployees || 0, icon: <Clock size={20} />, color: 'text-violet-600 bg-violet-50' },
                { label: 'Submitted Timesheets', value: stats.submitted || 0, icon: <CheckCircle2 size={20} />, color: 'text-indigo-600 bg-indigo-50' },
                { label: 'Pending Approvals', value: stats.pending || 0, icon: <AlertCircle size={20} />, color: 'text-amber-600 bg-amber-50' },
                { label: 'Approved Timesheets', value: stats.approved || 0, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
                { label: 'Rejected Timesheets', value: stats.rejected || 0, icon: <XCircle size={20} />, color: 'text-rose-600 bg-rose-50' },
                { label: 'Missing Timesheets', value: stats.missing || 0, icon: <AlertCircle size={20} />, color: 'text-slate-600 bg-slate-100' },
                { label: 'Total Working Hours', value: `${stats.totalHours || 0}h`, icon: <Clock size={20} />, color: 'text-violet-600 bg-violet-50' },
                { label: 'Overtime Hours', value: `${stats.overtimeHours || 0}h`, icon: <History size={20} />, color: 'text-purple-600 bg-purple-50' },
              ].map((c) => (
                <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">{c.label}</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{c.value}</p>
                  </div>
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>{c.icon}</div>
                </div>
              ))}
            </div>
          )}

          {(tab === 'dashboard' || tab === 'all' || tab === 'pending' || tab === 'overtime') && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
                <input
                  type="text"
                  placeholder="Search employee, project, task..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 min-w-[200px] rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>{d === 'All' ? 'All Departments' : d}</option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  {['All', 'Pending', 'Approved', 'Rejected'].map((s) => (
                    <option key={s} value={s}>{s === 'All' ? 'All Status' : s}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                    <tr>
                      <th className='p-3'>SR. No.</th>
                      <th className="p-3">Employee</th>
                      <th className="p-3">Department</th>
                      <th className="p-3">Project / Task</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Hours</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(tab === 'pending' ? pendingList : tab === 'overtime' ? overtimeList : filtered).length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-500">
                          No timesheet records found.
                        </td>
                      </tr>
                    ) : (
                      (tab === 'pending' ? pendingList : tab === 'overtime' ? overtimeList : filtered).map((t, i) => (
                        <tr key={t.id} className="hover:bg-slate-50">
                          <td className='p-3'>{i + 1}</td>
                          <td className="p-3">
                            <div className="font-semibold text-slate-900">{t.employee_name || t.employee_id}</div>
                            <div className="text-xs text-slate-500">{t.employee_id}</div>
                          </td>
                          <td className="p-3 text-slate-600">{t.department || 'General'}</td>
                          <td className="p-3">
                            <div className="font-medium text-slate-800">{t.project_name || '—'}</div>
                            <div className="text-xs text-slate-500">{t.task_name || '—'}</div>
                          </td>
                          <td className="p-3 text-xs text-slate-600">{String(t.work_date || t.created_at || '').slice(0, 10)}</td>
                          <td className="p-3 font-semibold text-slate-900">
                            {t.total_hours || 0}h
                            {Number(t.total_hours || 0) > Number(settings.daily_hours || 8) && (
                              <span className="ml-1 text-xs text-purple-600">(OT)</span>
                            )}
                          </td>
                          <td className="p-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${t.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700'
                                : t.status === 'Rejected'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-amber-50 text-amber-700'
                                }`}
                            >
                              {t.status || 'Pending'}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => setSelected(t)}
                                className="rounded p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
                                title="View Details"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              {String(t.status || 'Pending') === 'Pending' && (
                                <>
                                  <button
                                    onClick={() => handleStatusUpdate(t.id, 'Approved')}
                                    className="rounded p-1.5 text-emerald-600 hover:bg-emerald-50"
                                    title="Approve"
                                  >
                                    <CheckCircle2 className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleStatusUpdate(t.id, 'Rejected')}
                                    className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                                    title="Reject"
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => handleSendReminder(t)}
                                    className="rounded p-1.5 text-amber-600 hover:bg-amber-50"
                                    title="Send Reminder"
                                  >
                                    <Bell className="h-4 w-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'audit' && (
            <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="p-3">Activity</th>
                    <th className="p-3">User</th>
                    <th className="p-3">Details</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500">No audit logs recorded yet.</td>
                    </tr>
                  ) : (
                    auditLogs.map((l) => (
                      <tr key={l.id}>
                        <td className="p-3 font-semibold text-slate-800">{l.activity}</td>
                        <td className="p-3 text-slate-600">{l.user_name} ({l.user_role})</td>
                        <td className="p-3 text-slate-600">{l.remarks || l.new_value || '—'}</td>
                        <td className="p-3 text-xs text-slate-500">{String(l.created_at || '').slice(0, 16).replace('T', ' ')}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'settings' && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 max-w-2xl">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Settings className="h-5 w-5 text-blue-600" /> Timesheet Configuration
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Daily Expected Hours</label>
                  <input
                    type="number"
                    value={settings.daily_hours}
                    onChange={(e) => setSettings({ ...settings, daily_hours: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Weekly Expected Hours</label>
                  <input
                    type="number"
                    value={settings.weekly_hours}
                    onChange={(e) => setSettings({ ...settings, weekly_hours: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Submission Frequency</label>
                  <select
                    value={settings.submission_frequency}
                    onChange={(e) => setSettings({ ...settings, submission_frequency: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Submission Deadline</label>
                  <input
                    type="text"
                    value={settings.submission_deadline}
                    onChange={(e) => setSettings({ ...settings, submission_deadline: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Overtime Rule</label>
                <input
                  type="text"
                  value={settings.overtime_rule}
                  onChange={(e) => setSettings({ ...settings, overtime_rule: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                onClick={handleSaveSettings}
                disabled={savingSettings}
                className="rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50 cursor-pointer"
              >
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          )}
        </>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Timesheet Details</h3>
                <p className="text-xs text-slate-500">{selected.timesheet_code || `TS-${selected.id}`}</p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 p-6 text-sm">
              <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Employee</span><span className="font-semibold text-slate-900">{selected.employee_name || selected.employee_id}</span></div>
              <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Department</span><span className="font-semibold text-slate-900">{selected.department || '—'}</span></div>
              <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Project</span><span className="font-semibold text-slate-900">{selected.project_name || '—'}</span></div>
              <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Task</span><span className="font-semibold text-slate-900">{selected.task_name || '—'}</span></div>
              <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Date</span><span className="font-semibold text-slate-900">{String(selected.work_date || selected.created_at || '').slice(0, 10)}</span></div>
              <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Hours</span><span className="font-semibold text-slate-900">{selected.total_hours || 0}h</span></div>
              <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Billable</span><span className="font-semibold text-slate-900">{selected.billable ? 'Yes' : 'No'}</span></div>
              <div className="rounded-xl bg-slate-50 p-3"><span className="block text-xs text-slate-500">Status</span><span className="font-semibold text-violet-700">{selected.status || 'Pending'}</span></div>
            </div>
            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3">
              <button
                onClick={() => setSelected(null)}
                className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
