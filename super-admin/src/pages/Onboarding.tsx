import { useEffect, useMemo, useState } from 'react';
import {
  UserPlus,
  Clock,
  CheckCircle2,
  FileWarning,
  Search,
  Eye,
  Download,
  FileCheck,
  TrendingUp,
  History,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface OnboardingItem {
  id: string;
  candidate_id?: string;
  candidate_name?: string;
  employee_code?: string;
  employee_name?: string;
  full_name?: string;
  email?: string;
  department?: string;
  designation?: string;
  joining_date?: string;
  status?: string;
  progress?: number;
  documents_verified?: boolean;
  details?: Record<string, any>;
  checklist?: Record<string, any>;
  updated_at?: string;
  created_at?: string;
}

type TabKey = 'overview' | 'pending' | 'completed' | 'verification' | 'progress' | 'logs';

export default function Onboarding() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [items, setItems] = useState<OnboardingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('overview');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<OnboardingItem | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    fetch(`${baseUrl}/recruitment/onboarding`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.records) setItems(data.records);
        else if (data?.onboarding) setItems(data.onboarding);
        else if (data?.items) setItems(data.items);
      })
      .catch(() => toast.error('Failed to load onboarding data'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const getName = (o: OnboardingItem) =>
    o.candidate_name || o.employee_name || o.full_name || o.details?.fullName || 'New Joiner';
  const getStatus = (o: OnboardingItem) => (o.status || 'Pending').trim();
  const isCompleted = (o: OnboardingItem) => getStatus(o).toLowerCase().includes('complet');
  const isDocsVerified = (o: OnboardingItem) => Boolean(o.documents_verified ?? o.details?.documentsVerified);
  const getProgress = (o: OnboardingItem) => Number(o.progress ?? o.details?.progress ?? (isCompleted(o) ? 100 : 45));

  const stats = useMemo(() => {
    const total = items.length;
    const completed = items.filter(isCompleted).length;
    const pending = total - completed;
    const docsPending = items.filter((o) => !isDocsVerified(o)).length;
    return { total, pending, completed, docsPending };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((o) => {
      if (tab === 'pending' && isCompleted(o)) return false;
      if (tab === 'completed' && !isCompleted(o)) return false;
      const n = getName(o).toLowerCase();
      const dept = (o.department || o.details?.department || '').toLowerCase();
      if (search && !n.includes(search.toLowerCase()) && !dept.includes(search.toLowerCase())) return false;
      return true;
    });
  }, [items, tab, search]);

  const handleExportReport = () => {
    const blob = new Blob([JSON.stringify({ stats, onboarding: items }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-onboarding-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Onboarding report exported');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Onboarding</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor new joiners, pending &amp; completed onboarding, document verification, and HR activity logs.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Download size={16} /> Export Report
        </button>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Onboarding', value: stats.total, icon: <UserPlus size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Pending', value: stats.pending, icon: <Clock size={20} />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Completed', value: stats.completed, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Documents Pending', value: stats.docsPending, icon: <FileWarning size={20} />, color: 'text-rose-600 bg-rose-50' },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">{c.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{String(c.value).padStart(2, '0')}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>{c.icon}</div>
          </div>
        ))}
      </div>

      {/* 6 Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'overview', label: 'Onboarding Overview', icon: <UserPlus size={14} /> },
          { id: 'pending', label: 'Pending Onboarding', icon: <Clock size={14} /> },
          { id: 'completed', label: 'Completed Onboarding', icon: <CheckCircle2 size={14} /> },
          { id: 'verification', label: 'Document Verification', icon: <FileCheck size={14} /> },
          { id: 'progress', label: 'Onboarding Progress', icon: <TrendingUp size={14} /> },
          { id: 'logs', label: 'Onboarding Activity Logs', icon: <History size={14} /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Tabs: Overview / Pending / Completed */}
      {(tab === 'overview' || tab === 'pending' || tab === 'completed') && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <div className="relative max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee or department..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Employee</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Joining Date</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading onboarding records...</td></tr>
                ) : filteredItems.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No onboarding records found.</td></tr>
                ) : (
                  filteredItems.map((o, idx) => (
                    <tr key={o.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{getName(o)}</div>
                        <div className="text-xs text-slate-400">{o.email || o.details?.email || '-'}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{o.department || o.details?.department || '-'}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {o.joining_date ? new Date(o.joining_date).toLocaleDateString('en-IN') : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isCompleted(o) ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {getStatus(o)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(o)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Document Verification */}
      {tab === 'verification' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-slate-900">Document Verification Status</h2>
          {items.length === 0 ? (
            <p className="text-sm text-slate-400">No onboarding records.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {items.map((o) => (
                <div key={o.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900">{getName(o)}</div>
                    <div className="text-xs text-slate-400">{o.department || '-'}</div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    isDocsVerified(o) ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                  }`}>
                    {isDocsVerified(o) ? 'Verified' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Onboarding Progress */}
      {tab === 'progress' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Employee-wise Onboarding Progress</h2>
          {items.length === 0 ? (
            <p className="text-sm text-slate-400">No onboarding records.</p>
          ) : (
            <div className="space-y-4">
              {items.map((o) => {
                const pct = getProgress(o);
                return (
                  <div key={o.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-800">{getName(o)}</span>
                      <span className="text-violet-600">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-violet-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 6: Activity Logs */}
      {tab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-slate-900">HR Onboarding Activity Logs</h2>
          {items.length === 0 ? (
            <p className="text-sm text-slate-400">No activity recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {items.map((o) => (
                <div key={o.id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900">{getName(o)}</span>{' '}
                    <span className="text-xs text-slate-500">({o.department || 'General'})</span>
                    <p className="text-xs text-slate-400 mt-0.5">Status: {getStatus(o)} · Progress: {getProgress(o)}%</p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {o.updated_at ? new Date(o.updated_at).toLocaleDateString('en-IN') : 'Recent'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* View Details Modal (Full Details) */}
      {selected && (() => {
        const d = (selected.details || {}) as Record<string, any>;
        const cl = (selected.checklist || {}) as Record<string, any>;
        const name = getName(selected);
        const email = selected.email || d.email || '-';
        const phone = d.mobile || d.phone || '-';
        const dept = selected.department || d.department || '-';
        const desig = selected.designation || d.designation || '-';
        const empCode = selected.employee_code || d.employeeCode || '-';
        const joinDate = selected.joining_date
          ? new Date(selected.joining_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : d.joiningDate || '-';
        const checklistEntries = Object.entries(cl);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              {/* Gradient Banner Header */}
              <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-xl font-bold">{name}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white">
                      {getStatus(selected)}
                    </span>
                  </div>
                  <p className="text-xs text-violet-100 mt-1">
                    {selected.id} · {desig} · {dept}
                  </p>
                  <p className="text-xs text-violet-200 mt-0.5">{email} · {phone}</p>
                </div>
                <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-xs bg-slate-50/50">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Employee Code</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">{empCode}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Joining Date</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">{joinDate}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Progress</span>
                    <strong className="text-sm text-violet-600 mt-0.5 block">{getProgress(selected)}%</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Documents</span>
                    <strong className={`text-sm mt-0.5 block ${isDocsVerified(selected) ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {isDocsVerified(selected) ? 'Verified' : 'Pending'}
                    </strong>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Onboarding Profile</h4>
                    {[
                      ['Candidate ID', selected.candidate_id],
                      ['Reporting Manager', d.reportingManager],
                      ['Work Location', d.workLocation || d.branch],
                      ['Employment Type', d.employmentType],
                      ['Work Shift', d.workShift],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between gap-4 py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-400 shrink-0">{k}</span>
                        <span className="text-slate-800 font-medium text-right">{v || '—'}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Onboarding Checklist</h4>
                    {checklistEntries.length === 0 ? (
                      <p className="text-slate-400">No checklist items recorded.</p>
                    ) : (
                      checklistEntries.map(([k, v]) => (
                        <div key={k} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
                          <span className="text-slate-600 capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${v ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                            {v ? 'Done' : 'Pending'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end">
                <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer">
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
