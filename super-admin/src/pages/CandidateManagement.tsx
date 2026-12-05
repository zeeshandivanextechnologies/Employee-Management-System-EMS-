import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  Download,
  BarChart3,
  History,
  Building2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface CandidateItem {
  id: string;
  name?: string;
  full_name?: string;
  email?: string;
  mobile?: string;
  phone?: string;
  applied_job?: string;
  job_title?: string;
  department?: string;
  stage?: string;
  status?: string;
  details?: Record<string, any>;
  experience?: string;
  skills?: string;
  resume_url?: string;
  avatar_url?: string;
  avatarUrl?: string;
  photo?: string;
  current_location?: string;
  expected_salary?: string;
  notice_period?: string;
  education?: string;
  source?: string;
  updated_at?: string;
  created_at?: string;
}

interface JobItem {
  id: string;
  title: string;
  department: string;
  vacancies: number;
  status: string;
}

type TabKey = 'all' | 'stats' | 'hiring' | 'logs';

function avatarFallback(name: string) {
  const initials = (name || 'C')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="18" fill="#ede9fe"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#6d28d9" font-family="Arial,sans-serif" font-size="28" font-weight="bold">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default function CandidateManagement() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [candidates, setCandidates] = useState<CandidateItem[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [selected, setSelected] = useState<CandidateItem | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/recruitment/candidates`, { headers }),
      fetch(`${baseUrl}/recruitment/jobs`, { headers }),
    ])
      .then(async ([cRes, jRes]) => {
        if (cRes.ok) {
          const cd = await cRes.json();
          setCandidates(cd.candidates || []);
        }
        if (jRes.ok) {
          const jd = await jRes.json();
          setJobs(jd.jobs || []);
        }
      })
      .catch(() => toast.error('Failed to load candidate data'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const getStage = (c: CandidateItem) => (c.stage || c.status || 'Applied').trim();

  const stats = useMemo(() => {
    const total = candidates.length;
    const shortlisted = candidates.filter((c) => getStage(c).toLowerCase().includes('shortlist')).length;
    const selectedCount = candidates.filter((c) => {
      const s = getStage(c).toLowerCase();
      return s.includes('select') || s.includes('hired') || s.includes('offer');
    }).length;
    const rejected = candidates.filter((c) => getStage(c).toLowerCase().includes('reject')).length;
    return { total, shortlisted, selected: selectedCount, rejected };
  }, [candidates]);

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const name = (c.name || c.full_name || '').toLowerCase();
      const email = (c.email || '').toLowerCase();
      const job = (c.job_title || '').toLowerCase();
      if (search && !name.includes(search.toLowerCase()) && !email.includes(search.toLowerCase()) && !job.includes(search.toLowerCase())) {
        return false;
      }
      if (stageFilter !== 'All' && !getStage(c).toLowerCase().includes(stageFilter.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [candidates, search, stageFilter]);

  const deptHiring = useMemo(() => {
    const map: Record<string, { openings: number; vacancies: number }> = {};
    jobs.forEach((j) => {
      const d = j.department || 'General';
      if (!map[d]) map[d] = { openings: 0, vacancies: 0 };
      map[d].openings += 1;
      map[d].vacancies += Number(j.vacancies || 1);
    });
    return Object.entries(map);
  }, [jobs]);

  const handleExportReport = () => {
    const blob = new Blob([JSON.stringify({ stats, candidates: filteredCandidates }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-candidate-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Candidate report exported');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidate Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor all candidates, recruitment statistics, department hiring overview, and HR activity logs.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Download size={16} /> Candidate Reports
        </button>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Candidates', value: stats.total, icon: <Users size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Shortlisted', value: stats.shortlisted, icon: <UserCheck size={20} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Selected', value: stats.selected, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Rejected', value: stats.rejected, icon: <XCircle size={20} />, color: 'text-rose-600 bg-rose-50' },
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'all', label: 'All Candidates', icon: <Users size={14} /> },
          { id: 'stats', label: 'Recruitment Statistics', icon: <BarChart3 size={14} /> },
          { id: 'hiring', label: 'Hiring Overview', icon: <Building2 size={14} /> },
          { id: 'logs', label: 'Candidate Activity Logs', icon: <History size={14} /> },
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

      {/* Tab 1: All Candidates */}
      {tab === 'all' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate name, email, or job..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
            >
              <option value="All">Stage: All</option>
              <option value="Applied">Applied</option>
              <option value="Shortlisted">Shortlisted</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Candidate</th>
                  <th className="px-4 py-3 font-semibold">Applied Role</th>
                  <th className="px-4 py-3 font-semibold">Stage</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading candidates...</td></tr>
                ) : filteredCandidates.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No candidates found.</td></tr>
                ) : (
                  filteredCandidates.map((c, idx) => (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              c.avatar_url ||
                              c.avatarUrl ||
                              c.photo ||
                              c.details?.profilePhoto ||
                              c.details?.avatarUrl ||
                              c.details?.avatar ||
                              avatarFallback(c.name || c.full_name || 'C')
                            }
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = avatarFallback(c.name || c.full_name || 'C');
                            }}
                            alt={c.name || c.full_name || 'Candidate'}
                            className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <div className="font-semibold text-slate-900">{c.name || c.full_name || 'Candidate'}</div>
                            <div className="text-xs text-slate-400">{c.email || '-'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.applied_job || c.job_title || c.details?.appliedJob || '-'}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700">
                          {getStage(c)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(c)}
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

      {/* Tab 2: Recruitment Statistics */}
      {tab === 'stats' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Recruitment Pipeline Breakdown</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100"><span className="text-slate-400 block text-xs">Total</span><strong className="text-xl text-slate-900">{stats.total}</strong></div>
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100"><span className="text-blue-600 block text-xs">Shortlisted</span><strong className="text-xl text-blue-700">{stats.shortlisted}</strong></div>
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100"><span className="text-emerald-600 block text-xs">Selected</span><strong className="text-xl text-emerald-700">{stats.selected}</strong></div>
            <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-100"><span className="text-rose-600 block text-xs">Rejected</span><strong className="text-xl text-rose-700">{stats.rejected}</strong></div>
          </div>
        </div>
      )}

      {/* Tab 3: Hiring Overview */}
      {tab === 'hiring' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Department-wise Hiring Overview</h2>
          {deptHiring.length === 0 ? (
            <p className="text-sm text-slate-400">No active job openings.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {deptHiring.map(([dept, info]) => (
                <div key={dept} className="p-4 rounded-xl border border-slate-200">
                  <div className="font-bold text-slate-900">{dept}</div>
                  <div className="text-xs text-slate-500 mt-1">{info.openings} Job Openings · {info.vacancies} Total Vacancies</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Candidate Activity Logs */}
      {tab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-slate-900">HR Candidate Activity Logs</h2>
          {candidates.length === 0 ? (
            <p className="text-sm text-slate-400">No candidate activity recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {candidates.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900">{c.name || c.full_name || 'Candidate'}</span>{' '}
                    <span className="text-xs text-slate-500">({c.job_title || 'General'})</span>
                    <p className="text-xs text-slate-400 mt-0.5">Current Stage: {getStage(c)}</p>
                  </div>
                  <span className="text-xs text-slate-400">{c.updated_at ? new Date(c.updated_at).toLocaleDateString('en-IN') : 'Recent'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Candidate Details Modal */}
      {selected && (() => {
        const d = (selected.details || {}) as Record<string, any>;
        const name = selected.name || selected.full_name || d.fullName || 'Candidate';
        const phone = selected.mobile || selected.phone || d.mobile || d.phone || '-';
        const appliedJob = selected.applied_job || selected.job_title || d.appliedJob || d.jobTitle || '-';
        const department = selected.department || d.department || 'Recruitment';
        const experience = selected.experience || d.experience || d.totalExperience || 'N/A';
        const skills = selected.skills || d.skills || d.keySkills || 'Not specified';
        const location = selected.current_location || d.currentLocation || d.location || '-';
        const education = selected.education || d.education || d.qualification || '-';
        const expectedSalary = selected.expected_salary || d.expectedSalary || d.expectedCtc || '-';
        const noticePeriod = selected.notice_period || d.noticePeriod || '-';
        const source = selected.source || d.source || '-';
        const resumeUrl = selected.resume_url || d.resumeUrl || d.resume || '';
        const avatar =
          selected.avatar_url ||
          selected.avatarUrl ||
          selected.photo ||
          d.profilePhoto ||
          d.avatarUrl ||
          d.avatar ||
          d.photo;
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              {/* Gradient Banner Header */}
              <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={avatar || avatarFallback(name)}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = avatarFallback(name);
                    }}
                    alt={name}
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white/40 bg-white shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-xl font-bold">{name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white">
                        {getStage(selected)}
                      </span>
                    </div>
                    <p className="text-xs text-violet-100 mt-1">
                      {appliedJob} · {department}
                    </p>
                    <p className="text-xs text-violet-200 mt-0.5">{selected.email || '-'} · {phone}</p>
                  </div>
                </div>
                <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-xs bg-slate-50/50">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Candidate ID</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">{selected.id}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Current Stage</span>
                    <strong className="text-sm text-violet-600 mt-0.5 block">{getStage(selected)}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Experience</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">{experience}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Applied On</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">
                      {selected.created_at ? new Date(selected.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Recent'}
                    </strong>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Candidate Profile</h4>
                    {[
                      ['Full Name', name],
                      ['Email', selected.email],
                      ['Phone', phone],
                      ['Applied Role', appliedJob],
                      ['Department', department],
                      ['Location', location],
                      ['Education', education],
                      ['Expected Salary', expectedSalary],
                      ['Notice Period', noticePeriod],
                      ['Source', source],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between gap-4 py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-400 shrink-0">{k}</span>
                        <span className="text-slate-800 font-medium text-right">{v || '—'}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Skills &amp; Resume</h4>
                    <div className="py-1 border-b border-slate-50">
                      <span className="text-slate-400 block mb-1">Skills</span>
                      <span className="text-slate-800 font-medium">{skills}</span>
                    </div>
                    <div className="flex justify-between gap-4 py-1 border-b border-slate-50">
                      <span className="text-slate-400">Resume</span>
                      {resumeUrl ? (
                        <a href={resumeUrl} target="_blank" rel="noreferrer" className="text-violet-600 font-semibold hover:underline">
                          View Resume
                        </a>
                      ) : (
                        <span className="text-slate-500">Not Uploaded</span>
                      )}
                    </div>
                    <div className="flex justify-between gap-4 py-1">
                      <span className="text-slate-400">Last Updated</span>
                      <span className="text-slate-800 font-medium">
                        {selected.updated_at ? new Date(selected.updated_at).toLocaleDateString('en-IN') : 'Recent'}
                      </span>
                    </div>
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
