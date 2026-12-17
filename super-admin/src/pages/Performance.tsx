import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  Award,
  Target,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  MessageSquare,
  Users,
  XCircle,
  Loader2,
} from 'lucide-react';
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

type TabKey = 'dashboard' | 'reviews' | 'goals' | 'top' | 'pip' | 'feedback' | 'appraisals';

export default function Performance() {
  const [tab, setTab] = useState<TabKey>('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({});
  const [reviews, setReviews] = useState<any[]>([]);
  const [appraisals, setAppraisals] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [pips, setPips] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  const [modalType, setModalType] = useState<'goal' | 'pip' | 'feedback' | null>(null);
  const [formEmpId, setFormEmpId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formTarget, setFormTarget] = useState('100');
  const [formDesc, setFormDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/performance/super-admin/overview');
      if (res?.success && res?.data) {
        setStats(res.data.stats || {});
        setReviews(res.data.reviews || []);
        setAppraisals(res.data.appraisals || []);
        setGoals(res.data.goals || []);
        setPips(res.data.pips || []);
        setFeedback(res.data.feedback || []);
        setEmployees(res.data.employees || []);
      }
    } catch {
      toast.error('Failed to load performance data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const departments = useMemo(() => {
    const set = new Set<string>(['All']);
    employees.forEach((e) => {
      if (e.department) set.add(e.department);
    });
    return Array.from(set);
  }, [employees]);

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      const matchQ =
        !q ||
        String(r.employee_name || r.employeeName || '').toLowerCase().includes(q) ||
        String(r.employee_id || r.employeeCode || '').toLowerCase().includes(q);
      const matchDept = deptFilter === 'All' || (r.department || 'General') === deptFilter;
      return matchQ && matchDept;
    });
  }, [reviews, search, deptFilter]);

  const topPerformers = useMemo(
    () => [...filteredReviews].sort((a, b) => Number(b.rating || b.score || 0) - Number(a.rating || a.score || 0)).slice(0, 15),
    [filteredReviews]
  );

  const handleModalSubmit = async () => {
    const emp = employees.find((e) => e.employee_code === formEmpId);
    if (!formEmpId) {
      toast.error('Please select an employee');
      return;
    }
    setSubmitting(true);
    try {
      if (modalType === 'goal') {
        await apiFetch('/performance/goals', {
          method: 'POST',
          body: JSON.stringify({
            employeeId: formEmpId,
            employeeName: emp?.full_name || formEmpId,
            department: emp?.department || 'General',
            goalTitle: formTitle,
            targetValue: Number(formTarget || 100),
          }),
        });
        toast.success('Goal created');
      } else if (modalType === 'pip') {
        await apiFetch('/performance/pip', {
          method: 'POST',
          body: JSON.stringify({
            employeeId: formEmpId,
            employeeName: emp?.full_name || formEmpId,
            department: emp?.department || 'General',
            issue: formTitle,
            improvementGoals: formDesc,
          }),
        });
        toast.success('PIP created');
      } else if (modalType === 'feedback') {
        await apiFetch('/performance/feedback', {
          method: 'POST',
          body: JSON.stringify({
            employeeId: formEmpId,
            employeeName: emp?.full_name || formEmpId,
            description: formDesc || formTitle,
          }),
        });
        toast.success('Feedback saved');
      }
      setModalType(null);
      setFormTitle('');
      setFormDesc('');
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAppraisalStatus = async (id: string, status: string) => {
    try {
      await apiFetch(`/performance/appraisals/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      toast.success(`Appraisal ${status}`);
      loadData();
    } catch {
      toast.error('Failed to update appraisal');
    }
  };

  const handleExportCsv = () => {
    const headers = ['Employee ID', 'Employee Name', 'Department', 'Rating', 'Period', 'Status'];
    const lines = [
      headers.join(','),
      ...filteredReviews.map((r) =>
        [
          r.employee_id || r.employeeCode || '',
          `"${r.employee_name || r.employeeName || ''}"`,
          `"${r.department || 'General'}"`,
          r.rating || r.score || 0,
          `"${r.review_period || r.cycle || 'Current'}"`,
          r.status || 'Pending',
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'reviews', label: `Reviews (${reviews.length})` },
    { key: 'goals', label: `Goals & KPIs (${goals.length})` },
    { key: 'top', label: 'Top Performers' },
    { key: 'pip', label: `PIP (${pips.length})` },
    { key: 'feedback', label: `Feedback (${feedback.length})` },
    { key: 'appraisals', label: `Appraisals (${appraisals.length})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Performance Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor employee reviews, KPIs, top performers, PIPs, feedback & appraisals.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setModalType('goal')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Plus size={16} /> Add Goal
          </button>
          <button
            onClick={() => setModalType('pip')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <AlertTriangle size={16} /> Create PIP
          </button>
          <button
            onClick={() => setModalType('feedback')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <MessageSquare size={16} /> Give Feedback
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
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
                { label: 'Total Employees', value: stats.totalEmployees || 0, icon: <Users size={20} />, color: 'text-violet-600 bg-violet-50' },
                { label: 'Reviews Completed', value: stats.reviewsCompleted || 0, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
                { label: 'Reviews Pending', value: stats.reviewsPending || 0, icon: <Clock size={20} />, color: 'text-amber-600 bg-amber-50' },
                { label: 'Top Performers', value: stats.topPerformers || 0, icon: <Award size={20} />, color: 'text-indigo-600 bg-indigo-50' },
                { label: 'Average Rating', value: `${stats.avgPerformance || 0}/5`, icon: <TrendingUp size={20} />, color: 'text-violet-600 bg-violet-50' },
                { label: 'Employees at Risk', value: stats.atRisk || 0, icon: <AlertTriangle size={20} />, color: 'text-rose-600 bg-rose-50' },
                { label: 'Appraisals Pending', value: stats.appraisalsPending || 0, icon: <Target size={20} />, color: 'text-amber-600 bg-amber-50' },
                { label: 'Active PIPs', value: stats.activePips || 0, icon: <AlertTriangle size={20} />, color: 'text-purple-600 bg-purple-50' },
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

          {(tab === 'dashboard' || tab === 'reviews' || tab === 'top') && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <input
                  type="text"
                  placeholder="Search employee name or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 min-w-[200px] rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>{d === 'All' ? 'All Departments' : d}</option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                    <tr>
                      <th className='p-3'>SR.No.</th>
                      <th className="p-3">Employee</th>
                      <th className="p-3">Department</th>
                      <th className="p-3">Period</th>
                      <th className="p-3">Rating</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(tab === 'top' ? topPerformers : filteredReviews).length === 0 ? (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500">No performance reviews found.</td></tr>
                    ) : (
                      (tab === 'top' ? topPerformers : filteredReviews).map((r, idx) => (
                        <tr key={r.id || idx} className="hover:bg-slate-50">
                          <td className='p-3'>{idx + 1}</td>
                          <td className="p-3 font-semibold text-slate-900">{r.employee_name || r.employeeName || r.employee_id}</td>
                          <td className="p-3 text-slate-600">{r.department || 'General'}</td>
                          <td className="p-3 text-slate-600">{r.review_period || r.cycle || 'Current'}</td>
                          <td className="p-3 font-bold text-violet-700">{r.rating || r.score || '—'} / 5</td>
                          <td className="p-3">
                            <span className="inline-flex rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                              {r.status || 'Completed'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'goals' && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className='p-3'>SR.No.</th>
                    <th className="p-3">Employee</th>
                    <th className="p-3">Goal / KPI</th>
                    <th className="p-3">Target</th>
                    <th className="p-3">Achieved</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {goals.length === 0 ? (
                    <tr><td colSpan={5} className="p-8 text-center text-slate-500">No goals created yet.</td></tr>
                  ) : (
                    goals.map((g, ind) => (
                      <tr key={g.id}>
                        <td className='p-3'>{ind + 1}</td>
                        <td className="p-3 font-semibold text-slate-900">{g.employee_name || g.employee_id}</td>
                        <td className="p-3 text-slate-700">{g.goal_title}</td>
                        <td className="p-3 text-slate-600">{g.target_value}</td>
                        <td className="p-3 font-semibold text-emerald-600">{g.achieved_value}</td>
                        <td className="p-3"><span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">{g.status}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'pip' && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className='p-3'>SR.No.</th>
                    <th className="p-3">PIP ID</th>
                    <th className="p-3">Employee</th>
                    <th className="p-3">Issue</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pips.length === 0 ? (
                    <tr><td colSpan={4} className="p-8 text-center text-slate-500">No active PIPs.</td></tr>
                  ) : (
                    pips.map((p, index) => (
                      <tr key={p.id}>
                        <td className='p-3'>{index + 1}</td>
                        <td className="p-3 font-mono text-xs text-slate-600">{p.pip_code}</td>
                        <td className="p-3 font-semibold text-slate-900">{p.employee_name || p.employee_id}</td>
                        <td className="p-3 text-slate-700">{p.issue}</td>
                        <td className="p-3"><span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">{p.status}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'feedback' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {feedback.length === 0 ? (
                <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">No feedback or recognitions yet.</div>
              ) : (
                feedback.map((f) => (
                  <div key={f.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{f.employee_name || f.employee_id}</span>
                      <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">{f.feedback_type}</span>
                    </div>
                    <p className="text-sm text-slate-600">{f.description}</p>
                    <p className="text-xs text-slate-400">By {f.feedback_by} • {String(f.created_at || '').slice(0, 10)}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'appraisals' && (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="p-3">SR.No.</th>
                    <th className="p-3">Employee</th>
                    <th className="p-3">Increment</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appraisals.length === 0 ? (
                    <tr><td colSpan={4} className="p-8 text-center text-slate-500">No appraisals found.</td></tr>
                  ) : (
                    appraisals.map((a, index) => (
                      <tr key={a.id || a.appraisal_code}>
                        <td className='p-3'>{index + 1}</td>
                        <td className="p-3 font-semibold text-slate-900">{a.employee_name || a.employee_id}</td>
                        <td className="p-3 text-emerald-600 font-semibold">{a.increment_percent ? `${a.increment_percent}%` : '—'}</td>
                        <td className="p-3">{a.status || 'Pending'}</td>
                        <td className="p-3 text-right space-x-2">
                          <button
                            onClick={() => handleAppraisalStatus(a.appraisal_code || a.id, 'Approved')}
                            className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleAppraisalStatus(a.appraisal_code || a.id, 'Rejected')}
                            className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900">
                {modalType === 'goal' ? 'Assign New Goal' : modalType === 'pip' ? 'Create PIP' : 'Give Feedback'}
              </h3>
              <button onClick={() => setModalType(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-600">Employee</label>
                <select
                  value={formEmpId}
                  onChange={(e) => setFormEmpId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">Select Employee</option>
                  {employees.map((e) => (
                    <option key={e.employee_code} value={e.employee_code}>
                      {e.full_name} ({e.employee_code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  {modalType === 'goal' ? 'Goal Title' : modalType === 'pip' ? 'Performance Issue' : 'Feedback Title'}
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              {modalType === 'goal' ? (
                <div>
                  <label className="text-xs font-semibold text-slate-600">Target Value</label>
                  <input
                    type="number"
                    value={formTarget}
                    onChange={(e) => setFormTarget(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              ) : (
                <div>
                  <label className="text-xs font-semibold text-slate-600">Details / Remarks</label>
                  <textarea
                    rows={3}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
              <button
                onClick={() => setModalType(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleModalSubmit}
                disabled={submitting}
                className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
