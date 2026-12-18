import { useEffect, useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, XCircle, Users, Plus, Search, Eye, Pencil, Trash2, X, Download, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from '../services/api';

interface InterviewItem {
  id: string;
  interview_code?: string;
  candidate_id?: string;
  candidate_name?: string;
  job_title?: string;
  department?: string;
  round?: string;
  interview_date?: string;
  interview_time?: string;
  interviewer?: string;
  mode?: string;
  meeting_link?: string;
  location?: string;
  status?: string;
  result?: string;
  feedback?: string;
  details?: Record<string, any>;
}

const emptyForm = {
  candidateId: '',
  candidateName: '',
  email: '',
  phone: '',
  jobTitle: '',
  department: '',
  round: 'Technical',
  interviewDate: new Date().toISOString().slice(0, 10),
  startTime: '11:00',
  endTime: '12:00',
  mode: 'Online',
  meetingLink: '',
  location: '',
  interviewer: '',
  instructions: '',
  notes: '',
  status: 'Scheduled',
};

export default function InterviewManagement() {
  const baseUrl = API_BASE;

  const [interviews, setInterviews] = useState<InterviewItem[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all' | 'scheduled' | 'completed' | 'cancelled' | 'analytics'>('all');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [viewItem, setViewItem] = useState<InterviewItem | null>(null);
  const [feedback, setFeedback] = useState('');
  const [resultVal, setResultVal] = useState('Pending');

  const loadData = async () => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const [iRes, cRes, eRes] = await Promise.all([
        fetch(`${baseUrl}/recruitment/interviews`, { headers }),
        fetch(`${baseUrl}/recruitment/candidates`, { headers }),
        fetch(`${baseUrl}/employees`, { headers }),
      ]);
      if (iRes.ok) {
        const idata = await iRes.json();
        setInterviews(idata.interviews || idata.data || []);
      }
      if (cRes.ok) {
        const cdata = await cRes.json();
        setCandidates(cdata.candidates || []);
      }
      if (eRes.ok) {
        const edata = await eRes.json();
        setEmployees(edata.employees || []);
      }
    } catch {
      toast.error('Failed to load interviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return interviews.filter((i) => {
      const st = (i.status || 'Scheduled').toLowerCase();
      if (tab === 'scheduled' && st !== 'scheduled') return false;
      if (tab === 'completed' && st !== 'completed') return false;
      if (tab === 'cancelled' && st !== 'cancelled') return false;
      const name = (i.candidate_name || '').toLowerCase();
      const job = (i.job_title || '').toLowerCase();
      if (search && !name.includes(search.toLowerCase()) && !job.includes(search.toLowerCase())) return false;
      return true;
    });
  }, [interviews, tab, search]);

  const handleCandidateSelect = (cid: string) => {
    const c = candidates.find((x) => String(x.id) === String(cid));
    if (!c) {
      setForm((p) => ({ ...p, candidateId: cid }));
      return;
    }
    const d = c.details || {};
    setForm((p) => ({
      ...p,
      candidateId: String(c.id),
      candidateName: c.full_name || c.name || '',
      email: c.email || '',
      phone: c.mobile || d.mobile || d.phone || '',
      jobTitle: c.applied_job || d.appliedJob || '',
      department: d.department || 'Engineering',
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.candidateName.trim() || !form.interviewDate) {
      toast.error('Candidate and Interview Date are required');
      return;
    }
    const token = localStorage.getItem('ems_token');
    const url = editingId ? `${baseUrl}/recruitment/interviews/${editingId}` : `${baseUrl}/recruitment/interviews`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        toast.error('Failed to save interview');
        return;
      }
      toast.success(editingId ? 'Interview updated' : 'Interview scheduled');
      setModalOpen(false);
      loadData();
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  const handleCancel = async (i: InterviewItem) => {
    if (!window.confirm(`Cancel interview for ${i.candidate_name}?`)) return;
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/recruitment/interviews/${i.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      if (res.ok) {
        toast.success('Interview cancelled');
        loadData();
      }
    } catch {
      toast.error('Failed to cancel interview');
    }
  };

  const handleSaveFeedback = async () => {
    if (!viewItem) return;
    const token = localStorage.getItem('ems_token');
    try {
      await fetch(`${baseUrl}/recruitment/interviews/${viewItem.id}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ feedback, result: resultVal, status: 'Completed' }),
      });
      toast.success('Feedback & result saved');
      setViewItem(null);
      loadData();
    } catch {
      toast.error('Failed to save feedback');
    }
  };

  const deptStats = useMemo(() => {
    const map: Record<string, number> = {};
    interviews.forEach((i) => {
      const d = i.department || 'General';
      map[d] = (map[d] || 0) + 1;
    });
    return Object.entries(map);
  }, [interviews]);

  const handleExportCsv = () => {
    const headers = ['ID', 'Candidate', 'Job Position', 'Department', 'Round', 'Date', 'Interviewer', 'Mode', 'Status', 'Result'];
    const rows = filtered.map((i) => [
      i.interview_code || i.id,
      i.candidate_name || '',
      i.job_title || '',
      i.department || '',
      i.round || '',
      i.interview_date ? i.interview_date.slice(0, 10) : '',
      i.interviewer || '',
      i.mode || '',
      i.status || '',
      i.result || 'Pending',
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ems-interviews-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Interview report exported (CSV)');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Interview Management</h1>
          <p className="text-sm text-slate-500 mt-1">Schedule interviews, assign interviewers, and track candidate feedback &amp; results.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download size={16} /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
          >
            <Plus size={16} /> Schedule Interview
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Interviews', value: interviews.length, icon: <Users size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Scheduled', value: interviews.filter((i) => (i.status || 'Scheduled') === 'Scheduled').length, icon: <CalendarClock size={20} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Completed', value: interviews.filter((i) => i.status === 'Completed').length, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Cancelled', value: interviews.filter((i) => i.status === 'Cancelled').length, icon: <XCircle size={20} />, color: 'text-rose-600 bg-rose-50' },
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
          { id: 'all', label: 'All Interviews' },
          { id: 'scheduled', label: 'Scheduled' },
          { id: 'completed', label: 'Completed' },
          { id: 'cancelled', label: 'Cancelled' },
          { id: 'analytics', label: 'Analytics & Reports' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${tab === t.id ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'analytics' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2"><BarChart3 size={18} /> Department-wise Interview Analytics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {deptStats.map(([dept, count]) => (
              <div key={dept} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">{dept}</span>
                <span className="text-lg font-bold text-violet-600">{count}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <div className="relative max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search candidate or job position..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Candidate</th>
                  <th className="px-4 py-3 font-semibold">Round &amp; Mode</th>
                  <th className="px-4 py-3 font-semibold">Date &amp; Time</th>
                  <th className="px-4 py-3 font-semibold">Interviewer</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading interviews...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No interviews found.</td></tr>
                ) : (
                  filtered.map((i, idx) => (
                    <tr key={i.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{i.candidate_name || 'Candidate'}</div>
                        <div className="text-xs text-slate-400">{i.job_title || '—'} · {i.department || 'General'}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{i.round || 'Technical'} · {i.mode || 'Online'}</td>
                      <td className="px-4 py-3 text-slate-600">{i.interview_date ? i.interview_date.slice(0, 10) : '—'} {i.interview_time || ''}</td>
                      <td className="px-4 py-3 text-slate-600">{i.interviewer || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${i.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : i.status === 'Cancelled' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-blue-700'
                          }`}>
                          {i.status || 'Scheduled'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button onClick={() => { setViewItem(i); setFeedback(i.feedback || ''); setResultVal(i.result || 'Pending'); }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="View"><Eye size={16} /></button>
                          <button onClick={() => { setEditingId(i.id); setForm({ ...emptyForm, candidateName: i.candidate_name || '', jobTitle: i.job_title || '', department: i.department || '', round: i.round || 'Technical', interviewDate: (i.interview_date || '').slice(0, 10), startTime: i.interview_time || '11:00', mode: i.mode || 'Online', interviewer: i.interviewer || '', status: i.status || 'Scheduled' }); setModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="Edit"><Pencil size={16} /></button>
                          <button onClick={() => handleCancel(i)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer" title="Cancel"><Trash2 size={16} /></button>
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

      {/* Schedule / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl p-6 space-y-4 shadow-2xl text-sm max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">{editingId ? 'Edit / Reschedule Interview' : 'Schedule Interview'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Select Candidate</label>
                <select value={form.candidateId} onChange={(e) => handleCandidateSelect(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option value="">-- Select Candidate --</option>
                  {candidates.map((c) => <option key={c.id} value={c.id}>{c.full_name || c.name} ({c.applied_job || 'General'})</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Candidate Name *</label><input value={form.candidateName} onChange={(e) => setForm({ ...form, candidateName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Applied Position</label><input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Interview Round</label>
                <select value={form.round} onChange={(e) => setForm({ ...form, round: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option>HR</option>
                  <option>Technical</option>
                  <option>Practical</option>
                  <option>Managerial</option>
                  <option>Final</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Interviewer</label>
                <select value={form.interviewer} onChange={(e) => setForm({ ...form, interviewer: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option value="">-- Select Interviewer --</option>
                  {employees.map((e) => <option key={e.id} value={e.name}>{e.name} ({e.department})</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Interview Date *</label><input type="date" value={form.interviewDate} onChange={(e) => setForm({ ...form, interviewDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Start Time</label><input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Interview Mode</label>
                <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                </select>
              </div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Meeting Link / Location</label><input value={form.meetingLink || form.location} onChange={(e) => setForm({ ...form, meetingLink: e.target.value, location: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">{editingId ? 'Update' : 'Schedule'}</button>
            </div>
          </form>
        </div>
      )}

      {/* View & Feedback Modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold">{viewItem.candidate_name}</h3>
                <p className="text-xs text-violet-100 mt-1">{viewItem.job_title || '—'} · {viewItem.round || 'Technical'} · {viewItem.mode || 'Online'}</p>
              </div>
              <button onClick={() => setViewItem(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs bg-slate-50/50">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Interview ID</span><strong className="text-slate-900">{viewItem.interview_code || viewItem.id}</strong></div>
                <div className="p-3 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Date &amp; Time</span><strong className="text-slate-900">{viewItem.interview_date ? viewItem.interview_date.slice(0, 10) : '—'} {viewItem.interview_time || ''}</strong></div>
                <div className="p-3 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Round · Mode</span><strong className="text-slate-900">{viewItem.round || 'Technical'} · {viewItem.mode || 'Online'}</strong></div>
                <div className="p-3 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Status</span><strong className="text-violet-600">{viewItem.status || 'Scheduled'}</strong></div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Candidate &amp; Interviewer Details</h4>
                {[
                  ['Candidate Name', viewItem.candidate_name],
                  ['Job Position', viewItem.job_title],
                  ['Department', viewItem.department],
                  ['Interviewer', viewItem.interviewer],
                  ['Location / Link', viewItem.meeting_link || viewItem.location],
                  ['Current Result', viewItem.result || 'Pending'],
                ].map(([k, v]) => (
                  <div key={String(k)} className="flex justify-between gap-3 py-1 border-b border-slate-50 last:border-0">
                    <span className="text-slate-400 shrink-0">{k}</span>
                    <span className="text-slate-800 font-semibold text-right">{v || '—'}</span>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-3">
                <h4 className="font-bold text-slate-900 text-sm">Interviewer Feedback &amp; Result</h4>
                <select value={resultVal} onChange={(e) => setResultVal(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option value="Pending">Pending</option>
                  <option value="Selected">Selected</option>
                  <option value="Rejected">Rejected</option>
                  <option value="On Hold">On Hold</option>
                </select>
                <textarea rows={2} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Add interview feedback..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end gap-2">
              <button onClick={handleSaveFeedback} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Save Feedback &amp; Complete</button>
              <button onClick={() => setViewItem(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
