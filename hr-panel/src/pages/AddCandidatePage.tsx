import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { API_BASE } from '../services/api';
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

export default function AddCandidatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(Boolean(editId));

  useEffect(() => {
    if (!editId) return;
    setLoading(true);
    const api = API_BASE;
    fetch(`${api}/recruitment/candidates/${editId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const c = d?.candidate;
        if (c) {
          setForm((prev) => ({
            ...prev,
            ...(c.details || {}),
            fullName: c.full_name || '',
            email: c.email || '',
            mobile: c.mobile || '',
            appliedJob: c.applied_job || prev.appliedJob,
            stage: c.stage || prev.stage,
          }));
          if (typeof c.details?.profilePhoto === 'string' && c.details.profilePhoto.startsWith('data:image/')) {
            setAvatarPreview(c.details.profilePhoto);
          }
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, [editId]);
  const [jobs, setJobs] = useState<{ id: string; title: string }[]>([]);
  const [avatarPreview, setAvatarPreview] = useState('');

  const [form, setForm] = useState({
    // 1. Candidate Registration Form
    fullName: '',
    email: '',
    mobile: '',
    dob: '',
    gender: 'Male',
    address: '',
    cityState: '',
    qualification: '',
    college: '',
    passingYear: '',
    totalExperience: '',
    currentCompany: '',
    currentCtc: '',
    expectedCtc: '',
    noticePeriod: '30 Days',
    skills: '',
    resumeDoc: '',
    profilePhoto: '',
    // 2. Recruitment Management
    stage: 'New Application',
    // 3. Interview Management
    interviewDate: '',
    interviewTime: '',
    interviewMode: 'Online',
    interviewerName: '',
    technicalRound: 'Pending',
    hrRound: 'Pending',
    interviewFeedback: '',
    interviewStatus: 'Scheduled',
    // 4. Job Applied
    appliedJob: '',
    // 5. Offer & Joining Management
    offerLetter: '',
    offeredSalary: '',
    offerAcceptance: 'Pending',
    joiningDate: '',
    documentVerification: 'Pending',
    joiningStatus: 'Pending',
  });

  const baseUrl = API_BASE;

  useEffect(() => {
    fetch(`${baseUrl}/recruitment/jobs`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.jobs)) {
          setJobs(d.jobs);
          if (d.jobs.length > 0) {
            setForm((prev) => ({ ...prev, appliedJob: `${d.jobs[0].id} — ${d.jobs[0].title}` }));
          }
        }
      })
      .catch(() => { });
  }, [baseUrl]);

  const setField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFile = (key: string, file?: File, isAvatar = false) => {
    if (!file) {
      setField(key, '');
      if (isAvatar) setAvatarPreview('');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setField(key, reader.result);
        if (isAvatar) setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/recruitment/candidates/${editId}` : `${baseUrl}/recruitment/candidates`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save candidate');
        return;
      }
      toast.success(
        editId
          ? `Candidate ${editId} updated!`
          : `Candidate ${data?.candidate?.id || ''} registered!`
      );
      navigate('/candidates');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading candidate details..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/candidates')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Edit Candidate (${editId})` : 'Add Candidate'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Register candidate profile, interview schedule, and offer details.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        {/* 1. Candidate Registration Form */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Candidate Registration Form</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Full Name *</label>
              <input type="text" required value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Email ID *</label>
              <input type="email" required value={form.email} onChange={(e) => setField('email', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Mobile Number</label>
              <input type="tel" value={form.mobile} onChange={(e) => setField('mobile', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Date of Birth</label>
              <input type="date" value={form.dob} onChange={(e) => setField('dob', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Gender</label>
              <select value={form.gender} onChange={(e) => setField('gender', e.target.value)} className={inputCls}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>City / State</label>
              <input type="text" value={form.cityState} onChange={(e) => setField('cityState', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Address</label>
              <input type="text" value={form.address} onChange={(e) => setField('address', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Highest Qualification</label>
              <input type="text" value={form.qualification} onChange={(e) => setField('qualification', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>College / University</label>
              <input type="text" value={form.college} onChange={(e) => setField('college', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Passing Year</label>
              <input type="text" value={form.passingYear} onChange={(e) => setField('passingYear', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Total Experience</label>
              <input type="text" value={form.totalExperience} onChange={(e) => setField('totalExperience', e.target.value)} placeholder="e.g. 3 Years" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Current Company</label>
              <input type="text" value={form.currentCompany} onChange={(e) => setField('currentCompany', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Current CTC</label>
              <input type="text" value={form.currentCtc} onChange={(e) => setField('currentCtc', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Expected CTC</label>
              <input type="text" value={form.expectedCtc} onChange={(e) => setField('expectedCtc', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Notice Period</label>
              <input type="text" value={form.noticePeriod} onChange={(e) => setField('noticePeriod', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Skills</label>
              <input type="text" value={form.skills} onChange={(e) => setField('skills', e.target.value)} placeholder="React, Node.js, SQL" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Resume Upload</label>
              <input type="file" onChange={(e) => handleFile('resumeDoc', e.target.files?.[0])} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Profile Photo</label>
              <div className="flex items-center gap-3">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0" />
                ) : null}
                <input type="file" accept="image/*" onChange={(e) => handleFile('profilePhoto', e.target.files?.[0], true)} className={inputCls} />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Job & Recruitment Stage */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Job &amp; Recruitment Stage</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Applied Job</label>
              <select value={form.appliedJob} onChange={(e) => setField('appliedJob', e.target.value)} className={inputCls}>
                {jobs.length === 0 ? (
                  <option value="">No open jobs</option>
                ) : (
                  jobs.map((j) => (
                    <option key={j.id} value={`${j.id} — ${j.title}`}>
                      {j.id} — {j.title}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label className={labelCls}>Candidate Stage</label>
              <select value={form.stage} onChange={(e) => setField('stage', e.target.value)} className={inputCls}>
                <option>New Application</option>
                <option>Shortlisted</option>
                <option>Interview Scheduled</option>
                <option>Interview Completed</option>
                <option>Selected</option>
                <option>On Hold</option>
                <option>Rejected</option>
              </select>
            </div>
          </div>
        </section>

        {/* 3. Interview Management */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">3. Interview Management</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Interview Date</label>
              <input type="date" value={form.interviewDate} onChange={(e) => setField('interviewDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Time</label>
              <input type="time" value={form.interviewTime} onChange={(e) => setField('interviewTime', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Mode</label>
              <select value={form.interviewMode} onChange={(e) => setField('interviewMode', e.target.value)} className={inputCls}>
                <option>Online</option><option>Offline</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Interviewer Name</label>
              <input type="text" value={form.interviewerName} onChange={(e) => setField('interviewerName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Technical Round</label>
              <select value={form.technicalRound} onChange={(e) => setField('technicalRound', e.target.value)} className={inputCls}>
                <option>Pending</option><option>Cleared</option><option>Rejected</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>HR Round</label>
              <select value={form.hrRound} onChange={(e) => setField('hrRound', e.target.value)} className={inputCls}>
                <option>Pending</option><option>Cleared</option><option>Rejected</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Interview Status</label>
              <select value={form.interviewStatus} onChange={(e) => setField('interviewStatus', e.target.value)} className={inputCls}>
                <option>Scheduled</option><option>Completed</option><option>Cancelled</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Interview Feedback</label>
              <input type="text" value={form.interviewFeedback} onChange={(e) => setField('interviewFeedback', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 4. Offer & Joining Management */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">4. Offer &amp; Joining Management</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Offer Letter</label>
              <input type="file" onChange={(e) => handleFile('offerLetter', e.target.files?.[0])} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Offered Salary</label>
              <input type="text" value={form.offeredSalary} onChange={(e) => setField('offeredSalary', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Offer Acceptance</label>
              <select value={form.offerAcceptance} onChange={(e) => setField('offerAcceptance', e.target.value)} className={inputCls}>
                <option>Pending</option><option>Accepted</option><option>Declined</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Joining Date</label>
              <input type="date" value={form.joiningDate} onChange={(e) => setField('joiningDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Document Verification</label>
              <select value={form.documentVerification} onChange={(e) => setField('documentVerification', e.target.value)} className={inputCls}>
                <option>Pending</option><option>Verified</option><option>Rejected</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Joining Status</label>
              <select value={form.joiningStatus} onChange={(e) => setField('joiningStatus', e.target.value)} className={inputCls}>
                <option>Pending</option><option>Joined</option><option>No Show</option>
              </select>
            </div>
          </div>
        </section>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          <UserPlus size={16} />
          {submitting ? 'Saving Candidate...' : editId ? 'Update Candidate' : 'Register Candidate'}
        </button>
      </form>
    </div>
  );
}
