import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Users,
  CheckCircle2,
  Clock,
  Award,
  Plus,
  Download,
  GraduationCap,
  FileText,
  XCircle,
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

type TabKey = 'dashboard' | 'programs' | 'categories' | 'trainers' | 'enrollments' | 'materials' | 'certificates';

export default function Training() {
  const [tab, setTab] = useState<TabKey>('dashboard');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({});
  const [programs, setPrograms] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [trainers, setTrainers] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const [modal, setModal] = useState<'program' | 'category' | 'trainer' | 'enroll' | 'material' | 'assessment' | 'certificate' | null>(null);
  const [fTitle, setFTitle] = useState('');
  const [fSub, setFSub] = useState('');
  const [fExtra, setFExtra] = useState('');
  const [fEmpId, setFEmpId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/trainings/super-admin/overview');
      if (res?.success && res?.data) {
        setStats(res.data.stats || {});
        setPrograms(res.data.programs || []);
        setEnrollments(res.data.enrollments || []);
        setCategories(res.data.categories || []);
        setTrainers(res.data.trainers || []);
        setMaterials(res.data.materials || []);
        setAssessments(res.data.assessments || []);
        setCertificates(res.data.certificates || []);
        setEmployees(res.data.employees || []);
      }
    } catch {
      toast.error('Failed to load training data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredPrograms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return programs.filter(
      (p) =>
        !q ||
        String(p.title || p.course_name || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.trainer || '').toLowerCase().includes(q)
    );
  }, [programs, search]);

  const handleCreate = async () => {
    setSubmitting(true);
    try {
      if (modal === 'program') {
        await apiFetch('/trainings', {
          method: 'POST',
          body: JSON.stringify({ title: fTitle, category: fSub || 'Technical', trainer: fExtra || 'Internal Trainer', status: 'Active' }),
        });
        toast.success('Training program created');
      } else if (modal === 'category') {
        await apiFetch('/trainings/categories', { method: 'POST', body: JSON.stringify({ name: fTitle, description: fSub }) });
        toast.success('Category saved');
      } else if (modal === 'trainer') {
        await apiFetch('/trainings/trainers', { method: 'POST', body: JSON.stringify({ name: fTitle, email: fSub, skills: fExtra }) });
        toast.success('Trainer added');
      } else if (modal === 'enroll') {
        const emp = employees.find((e) => e.employee_code === fEmpId);
        await apiFetch('/trainings/enroll', {
          method: 'POST',
          body: JSON.stringify({ employeeId: fEmpId, employeeName: emp?.full_name || fEmpId, trainingId: fTitle, trainingName: fTitle }),
        });
        toast.success('Employee enrolled');
      } else if (modal === 'material') {
        await apiFetch('/trainings/materials', { method: 'POST', body: JSON.stringify({ title: fTitle, materialType: fSub || 'PDF', resourceUrl: fExtra }) });
        toast.success('Material added');
      } else if (modal === 'assessment') {
        await apiFetch('/trainings/assessments', { method: 'POST', body: JSON.stringify({ title: fTitle, assessmentType: fSub || 'MCQ Test', totalMarks: Number(fExtra || 100) }) });
        toast.success('Assessment created');
      } else if (modal === 'certificate') {
        const emp = employees.find((e) => e.employee_code === fEmpId);
        await apiFetch('/trainings/certificates', {
          method: 'POST',
          body: JSON.stringify({ employeeId: fEmpId, employeeName: emp?.full_name || fEmpId, trainingName: fTitle, trainerName: fSub }),
        });
        toast.success('Certificate issued');
      }
      setModal(null);
      setFTitle('');
      setFSub('');
      setFExtra('');
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Action failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Title', 'Category', 'Trainer', 'Status'];
    const lines = [
      headers.join(','),
      ...filteredPrograms.map((p) => [`"${p.title || p.course_name || ''}"`, `"${p.category || ''}"`, `"${p.trainer || ''}"`, p.status || 'Active'].join(',')),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `training-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'programs', label: `Programs (${programs.length})` },
    { key: 'categories', label: `Categories (${categories.length})` },
    { key: 'trainers', label: `Trainers (${trainers.length})` },
    { key: 'enrollments', label: `Enrollments (${enrollments.length})` },
    { key: 'materials', label: 'Materials & Quiz' },
    { key: 'certificates', label: `Certificates (${certificates.length})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Training Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage courses, trainers, enrollments, learning materials, assessments & certificates.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setModal('program')}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer"
          >
            <Plus size={16} /> Create Training
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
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
            className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
              tab === t.key ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading training data...
        </div>
      ) : (
        <>
          {tab === 'dashboard' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Programs', value: stats.totalPrograms || 0, icon: <BookOpen size={20} />, color: 'text-violet-600 bg-violet-50' },
                { label: 'Active Trainings', value: stats.activeTrainings || 0, icon: <Clock size={20} />, color: 'text-indigo-600 bg-indigo-50' },
                { label: 'Upcoming Trainings', value: stats.upcomingTrainings || 0, icon: <Clock size={20} />, color: 'text-amber-600 bg-amber-50' },
                { label: 'Completed Trainings', value: stats.completedTrainings || 0, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
                { label: 'Total Enrolled', value: stats.totalEnrolled || 0, icon: <Users size={20} />, color: 'text-violet-600 bg-violet-50' },
                { label: 'Pending Enrollments', value: stats.pendingEnrollments || 0, icon: <Clock size={20} />, color: 'text-amber-600 bg-amber-50' },
                { label: 'Completion Rate', value: `${stats.completionRate || 0}%`, icon: <GraduationCap size={20} />, color: 'text-emerald-600 bg-emerald-50' },
                { label: 'Total Trainers', value: stats.totalTrainers || 0, icon: <Award size={20} />, color: 'text-purple-600 bg-purple-50' },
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

          {(tab === 'dashboard' || tab === 'programs') && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <input
                  type="text"
                  placeholder="Search training programs, category, trainer..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                    <tr>
                      <th className="p-3">Training Title</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Trainer</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPrograms.length === 0 ? (
                      <tr><td colSpan={4} className="p-8 text-center text-slate-500">No training programs found.</td></tr>
                    ) : (
                      filteredPrograms.map((p, idx) => (
                        <tr key={p.id || idx} className="hover:bg-slate-50">
                          <td className="p-3 font-semibold text-slate-900">{p.title || p.course_name || 'Training'}</td>
                          <td className="p-3 text-slate-600">{p.category || 'Technical'}</td>
                          <td className="p-3 text-slate-600">{p.trainer || 'Internal'}</td>
                          <td className="p-3">
                            <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                              {p.status || 'Active'}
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

          {tab === 'categories' && (
            <div className="space-y-4">
              <button onClick={() => setModal('category')} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer">
                <Plus size={16} /> Add Category
              </button>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {categories.length === 0 ? (
                  <div className="col-span-3 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">No categories yet.</div>
                ) : (
                  categories.map((c) => (
                    <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="font-bold text-slate-900">{c.name}</div>
                      <p className="text-sm text-slate-500 mt-1">{c.description || '—'}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'trainers' && (
            <div className="space-y-4">
              <button onClick={() => setModal('trainer')} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer">
                <Plus size={16} /> Add Trainer
              </button>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                    <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Skills</th><th className="p-3">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {trainers.length === 0 ? (
                      <tr><td colSpan={4} className="p-8 text-center text-slate-500">No trainers added yet.</td></tr>
                    ) : (
                      trainers.map((t) => (
                        <tr key={t.id}>
                          <td className="p-3 font-semibold text-slate-900">{t.name}</td>
                          <td className="p-3 text-slate-600">{t.email || '—'}</td>
                          <td className="p-3 text-slate-600">{t.skills || '—'}</td>
                          <td className="p-3"><span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">{t.status}</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'enrollments' && (
            <div className="space-y-4">
              <button onClick={() => setModal('enroll')} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer">
                <Plus size={16} /> Enroll Employee
              </button>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                    <tr><th className="p-3">Employee</th><th className="p-3">Training</th><th className="p-3">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enrollments.length === 0 ? (
                      <tr><td colSpan={3} className="p-8 text-center text-slate-500">No enrollments yet.</td></tr>
                    ) : (
                      enrollments.map((e, idx) => (
                        <tr key={e.id || idx}>
                          <td className="p-3 font-semibold text-slate-900">{e.employee_name || e.employee_id}</td>
                          <td className="p-3 text-slate-600">{e.training_name || e.training_id}</td>
                          <td className="p-3"><span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">{e.status || 'Enrolled'}</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'materials' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <button onClick={() => setModal('material')} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer">
                  <FileText size={16} /> Add Material
                </button>
                <button onClick={() => setModal('assessment')} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  <Plus size={16} /> Create Assessment
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
                  <h3 className="font-bold text-slate-900">Learning Materials ({materials.length})</h3>
                  {materials.length === 0 ? <p className="text-sm text-slate-500">No materials uploaded.</p> : materials.map((m) => (
                    <div key={m.id} className="flex justify-between text-sm border-b border-slate-100 py-2">
                      <span className="font-medium text-slate-800">{m.title}</span>
                      <span className="text-xs text-violet-600 font-semibold">{m.material_type}</span>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
                  <h3 className="font-bold text-slate-900">Assessments / Quizzes ({assessments.length})</h3>
                  {assessments.length === 0 ? <p className="text-sm text-slate-500">No assessments created.</p> : assessments.map((a) => (
                    <div key={a.id} className="flex justify-between text-sm border-b border-slate-100 py-2">
                      <span className="font-medium text-slate-800">{a.title}</span>
                      <span className="text-xs text-emerald-600 font-semibold">{a.total_marks} Marks</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'certificates' && (
            <div className="space-y-4">
              <button onClick={() => setModal('certificate')} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer">
                <Award size={16} /> Issue Certificate
              </button>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                    <tr><th className="p-3">Cert No</th><th className="p-3">Employee</th><th className="p-3">Training</th><th className="p-3">Issued</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {certificates.length === 0 ? (
                      <tr><td colSpan={4} className="p-8 text-center text-slate-500">No certificates issued yet.</td></tr>
                    ) : (
                      certificates.map((c) => (
                        <tr key={c.id}>
                          <td className="p-3 font-mono text-xs text-slate-600">{c.certificate_no}</td>
                          <td className="p-3 font-semibold text-slate-900">{c.employee_name || c.employee_id}</td>
                          <td className="p-3 text-slate-600">{c.training_name}</td>
                          <td className="p-3 text-xs text-slate-500">{String(c.issue_date || '').slice(0, 10)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900 capitalize">Add {modal}</h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {(modal === 'enroll' || modal === 'certificate') && (
                <div>
                  <label className="text-xs font-semibold text-slate-600">Employee</label>
                  <select value={fEmpId} onChange={(e) => setFEmpId(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                    <option value="">Select Employee</option>
                    {employees.map((e) => (
                      <option key={e.employee_code} value={e.employee_code}>{e.full_name} ({e.employee_code})</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="text-xs font-semibold text-slate-600">Title / Name</label>
                <input type="text" value={fTitle} onChange={(e) => setFTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Category / Type / Email</label>
                <input type="text" value={fSub} onChange={(e) => setFSub(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Trainer / Skills / URL / Marks</label>
                <input type="text" value={fExtra} onChange={(e) => setFExtra(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
              <button onClick={() => setModal(null)} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
                Cancel
              </button>
              <button onClick={handleCreate} disabled={submitting} className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50 cursor-pointer">
                {submitting ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
