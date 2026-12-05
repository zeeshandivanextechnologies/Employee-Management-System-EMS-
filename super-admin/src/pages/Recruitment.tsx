import { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Users,
  UserCheck,
  Search,
  Eye,
  Download,
  BarChart3,
  Building2,
  History,
  FileSpreadsheet,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface JobItem {
  id: string;
  title: string;
  department: string;
  vacancies: number;
  employment_type?: string;
  work_mode?: string;
  status: string;
  created_at?: string;
  details?: Record<string, any>;
}

interface CandidateItem {
  id: string;
  full_name?: string;
  name?: string;
  applied_job?: string;
  stage?: string;
  status?: string;
  created_at?: string;
}

type TabKey = 'jobs' | 'stats' | 'departments' | 'logs' | 'reports';

export default function Recruitment() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [candidates, setCandidates] = useState<CandidateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('jobs');
  const [search, setSearch] = useState('');
  const [viewJob, setViewJob] = useState<JobItem | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/recruitment/jobs`, { headers }),
      fetch(`${baseUrl}/recruitment/candidates`, { headers }),
    ])
      .then(async ([jRes, cRes]) => {
        if (jRes.ok) {
          const jd = await jRes.json();
          setJobs(jd.jobs || []);
        }
        if (cRes.ok) {
          const cd = await cRes.json();
          setCandidates(cd.candidates || []);
        }
      })
      .catch(() => toast.error('Failed to load recruitment data'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const getStage = (c: CandidateItem) => (c.stage || c.status || 'Applied').toLowerCase();

  const stats = useMemo(() => {
    const totalJobs = jobs.length;
    const activeJobs = jobs.filter((j) => j.status === 'Open' || j.status === 'Active').length;
    const totalApplications = candidates.length;
    const totalHired = candidates.filter((c) => {
      const s = getStage(c);
      return s.includes('select') || s.includes('hired') || s.includes('offer');
    }).length;
    const shortlisted = candidates.filter((c) => getStage(c).includes('shortlist')).length;
    const rejected = candidates.filter((c) => getStage(c).includes('reject')).length;
    const totalVacancies = jobs.reduce((sum, j) => sum + Number(j.vacancies || 1), 0);
    return { totalJobs, activeJobs, totalApplications, totalHired, shortlisted, rejected, totalVacancies };
  }, [jobs, candidates]);

  const deptHiring = useMemo(() => {
    const map: Record<string, { openings: number; vacancies: number; active: number }> = {};
    jobs.forEach((j) => {
      const d = j.department || 'General';
      if (!map[d]) map[d] = { openings: 0, vacancies: 0, active: 0 };
      map[d].openings += 1;
      map[d].vacancies += Number(j.vacancies || 1);
      if (j.status === 'Open' || j.status === 'Active') map[d].active += 1;
    });
    return Object.entries(map);
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter(
      (j) =>
        !search ||
        j.title.toLowerCase().includes(search.toLowerCase()) ||
        j.department.toLowerCase().includes(search.toLowerCase())
    );
  }, [jobs, search]);

  const handleExportReport = () => {
    const blob = new Blob([JSON.stringify({ stats, deptHiring, jobs }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-recruitment-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Recruitment report exported');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Recruitment</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor company-wide job openings, hiring statistics, department vacancies, and recruitment reports.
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
          { label: 'Total Job Openings', value: stats.totalJobs, icon: <Briefcase size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Active Jobs', value: stats.activeJobs, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Total Applications', value: stats.totalApplications, icon: <Users size={20} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Total Hired', value: stats.totalHired, icon: <UserCheck size={20} />, color: 'text-amber-600 bg-amber-50' },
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

      {/* 5 Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'jobs', label: 'Job Opening Overview', icon: <Users size={14} /> },
          { id: 'stats', label: 'Hiring Statistics', icon: <BarChart3 size={14} /> },
          { id: 'departments', label: 'Department-wise Hiring', icon: <Building2 size={14} /> },
          { id: 'logs', label: 'Recruitment Activity Logs', icon: <History size={14} /> },
          { id: 'reports', label: 'Recruitment Reports', icon: <FileSpreadsheet size={14} /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${tab === t.id ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Job Opening Overview */}
      {tab === 'jobs' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <div className="relative max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search job title or department..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Job Title</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Vacancies</th>
                  <th className="px-4 py-3 font-semibold">Work Mode</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading job openings...</td></tr>
                ) : filteredJobs.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No job openings found.</td></tr>
                ) : (
                  filteredJobs.map((job, idx) => (
                    <tr key={job.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{job.title}</div>
                        <div className="text-xs text-slate-400">{job.id}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{job.department}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{job.vacancies}</td>
                      <td className="px-4 py-3 text-slate-600">{job.work_mode || 'On-site'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${job.status === 'Open' || job.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : job.status === 'Draft'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}>
                          {job.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setViewJob(job)}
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

      {/* Tab 3: Hiring Statistics */}
      {tab === 'stats' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Hiring Statistics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100">
              <span className="text-xs font-semibold text-blue-600">Shortlisted</span>
              <p className="text-2xl font-bold text-blue-700 mt-1">{stats.shortlisted}</p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100">
              <span className="text-xs font-semibold text-emerald-600">Selected / Hired</span>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{stats.totalHired}</p>
            </div>
            <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-100">
              <span className="text-xs font-semibold text-rose-600">Rejected</span>
              <p className="text-2xl font-bold text-rose-700 mt-1">{stats.rejected}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Department-wise Hiring */}
      {tab === 'departments' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Department-wise Hiring</h2>
          {deptHiring.length === 0 ? (
            <p className="text-sm text-slate-400">No departments found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {deptHiring.map(([dept, info]) => (
                <div key={dept} className="p-4 rounded-xl border border-slate-200">
                  <div className="font-bold text-slate-900">{dept}</div>
                  <div className="text-xs text-slate-500 mt-1">
                    {info.openings} Openings · {info.vacancies} Vacancies · {info.active} Active
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Recruitment Activity Logs */}
      {tab === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-slate-900">HR Recruitment Activity Logs</h2>
          {jobs.length === 0 ? (
            <p className="text-sm text-slate-400">No recruitment activity recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {jobs.map((j) => (
                <div key={j.id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900">{j.title}</span>{' '}
                    <span className="text-xs text-slate-500">({j.department})</span>
                    <p className="text-xs text-slate-400 mt-0.5">Status: {j.status} · Vacancies: {j.vacancies}</p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {j.created_at ? new Date(j.created_at).toLocaleDateString('en-IN') : 'Recent'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 6: Recruitment Reports */}
      {tab === 'reports' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-900">Complete Recruitment Report</h2>
            <p className="text-xs text-slate-500 mt-1">
              Includes {stats.totalJobs} job openings, {stats.totalVacancies} vacancies, and {stats.totalApplications} candidate applications.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer"
          >
            <Download size={14} /> Download JSON Report
          </button>
        </div>
      )}

      {/* View Job Modal (Read-Only, Full Details) */}
      {viewJob && (() => {
        const d = (viewJob.details || {}) as Record<string, any>;
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              {/* Gradient Banner Header */}
              <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-xl font-bold">{viewJob.title}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white">
                      {viewJob.status}
                    </span>
                    {d.featuredJob && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-400/20 text-amber-100">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-violet-100 mt-1">
                    {viewJob.id} · {viewJob.department} · {d.jobCategory || viewJob.employment_type || 'Full Time'} · {viewJob.work_mode || d.workMode || 'On-site'}
                  </p>
                </div>
                <button onClick={() => setViewJob(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer">
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-xs bg-slate-50/50">
                {/* Key Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Vacancies</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">{viewJob.vacancies}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Experience</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">{d.experienceRequired || d.minimumExperience || '—'}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Salary Range</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">
                      {d.salaryMin || d.salaryMax ? `${d.salaryMin || '0'} - ${d.salaryMax || 'N/A'}` : 'Not Disclosed'}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80">
                    <span className="text-slate-400 block">Visibility</span>
                    <strong className="text-sm text-slate-900 mt-0.5 block">{d.jobVisibility || 'Public'}</strong>
                  </div>
                </div>

                {/* Description & Responsibilities */}
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-3">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm mb-1">Job Description</h4>
                    <p className="text-slate-600 leading-relaxed whitespace-pre-line">{d.jobDescription || 'No description provided.'}</p>
                  </div>
                  {d.rolesResponsibilities && (
                    <div className="pt-2 border-t border-slate-100">
                      <h4 className="font-bold text-slate-900 text-sm mb-1">Responsibilities</h4>
                      <p className="text-slate-600 leading-relaxed whitespace-pre-line">{d.rolesResponsibilities}</p>
                    </div>
                  )}
                </div>

                {/* Requirements & Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Requirements</h4>
                    {[
                      ['Education', d.educationalQualification],
                      ['Required Skills', d.requiredSkills],
                      ['Preferred Skills', d.preferredSkills],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between gap-4 py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-400 shrink-0">{k}</span>
                        <span className="text-slate-800 font-medium text-right">{v || '—'}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Location &amp; Branch</h4>
                    {[
                      ['Work Location', d.workLocation],
                      ['Branch', d.branch],
                      ['City / State / Country', [d.city, d.state, d.country].filter(Boolean).join(', ')],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="flex justify-between gap-4 py-1 border-b border-slate-50 last:border-0">
                        <span className="text-slate-400 shrink-0">{k}</span>
                        <span className="text-slate-800 font-medium text-right">{v || '—'}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Application Details */}
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div><span className="text-slate-400 block">Start Date</span><strong className="text-slate-800">{d.applicationStartDate || '—'}</strong></div>
                  <div><span className="text-slate-400 block">Deadline</span><strong className="text-slate-800">{d.applicationDeadline || '—'}</strong></div>
                  <div><span className="text-slate-400 block">Hiring Manager</span><strong className="text-slate-800">{d.hiringManager || '—'}</strong></div>
                  <div><span className="text-slate-400 block">HR Recruiter</span><strong className="text-slate-800">{d.hrRecruiter || '—'}</strong></div>
                  <div><span className="text-slate-400 block">Interview Process</span><strong className="text-slate-800">{d.interviewProcess || '—'}</strong></div>
                  <div><span className="text-slate-400 block">Application Email</span><strong className="text-slate-800">{d.applicationEmail || '—'}</strong></div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end">
                <button onClick={() => setViewJob(null)} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer">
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
