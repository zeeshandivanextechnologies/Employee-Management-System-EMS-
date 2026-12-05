import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface JobFormState {
  jobTitle: string;
  jobCode: string;
  department: string;
  jobCategory: 'Full Time' | 'Part Time' | 'Internship' | 'Contract';
  employmentType: string;
  vacancies: number;
  experienceRequired: string;
  jobDescription: string;
  requiredSkills: string;
  educationalQualification: string;
  minimumExperience: string;
  preferredSkills: string;
  rolesResponsibilities: string;
  salaryMin: string;
  salaryMax: string;
  workLocation: string;
  branch: string;
  workMode: 'On-site' | 'Remote' | 'Hybrid';
  country: string;
  state: string;
  city: string;
  applicationStartDate: string;
  applicationDeadline: string;
  hiringManager: string;
  hrRecruiter: string;
  interviewProcess: string;
  applicationEmail: string;
  jobVisibility: 'Public' | 'Internal';
  allowResumeUpload: boolean;
  requiredDocuments: string;
  featuredJob: boolean;
  status: 'Draft' | 'Open' | 'Closed';
}

const initialForm: JobFormState = {
  jobTitle: '',
  jobCode: `JOB-${String(Date.now()).slice(-4)}`,
  department: '',
  jobCategory: 'Full Time',
  employmentType: 'Permanent',
  vacancies: 1,
  experienceRequired: '2-4 Years',
  jobDescription: '',
  requiredSkills: '',
  educationalQualification: 'B.Tech / Any Graduate',
  minimumExperience: '2 Years',
  preferredSkills: '',
  rolesResponsibilities: '',
  salaryMin: '',
  salaryMax: '',
  workLocation: '',
  branch: 'Head Office',
  workMode: 'On-site',
  country: 'India',
  state: '',
  city: '',
  applicationStartDate: new Date().toISOString().slice(0, 10),
  applicationDeadline: '',
  hiringManager: '',
  hrRecruiter: '',
  interviewProcess: 'Technical Round -> HR Round',
  applicationEmail: 'careers@company.com',
  jobVisibility: 'Public',
  allowResumeUpload: true,
  requiredDocuments: 'Resume, ID Proof',
  featuredJob: false,
  status: 'Open',
};

export default function JobFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [form, setForm] = useState<JobFormState>(initialForm);
  const [loading, setLoading] = useState(Boolean(id));
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    const token = localStorage.getItem('ems_token');
    fetch(`${baseUrl}/recruitment/jobs/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.job) {
          toast.error('Job opening not found');
          navigate('/recruitment');
          return;
        }
        const j = data.job;
        const d = j.details || {};
        setForm({
          ...initialForm,
          ...d,
          jobTitle: j.title || d.jobTitle || '',
          jobCode: j.id || d.jobCode || '',
          department: j.department || d.department || '',
          vacancies: Number(j.vacancies || d.vacancies || 1),
          employmentType: j.employment_type || d.employmentType || 'Permanent',
          workMode: j.work_mode || d.workMode || 'On-site',
          status: j.status || d.status || 'Open',
        });
      })
      .catch(() => toast.error('Failed to load job opening'))
      .finally(() => setLoading(false));
  }, [id, baseUrl, navigate]);

  const handleSubmit = async (statusOverride?: 'Draft' | 'Open') => {
    if (!form.jobTitle.trim() || !form.department.trim() || !form.jobDescription.trim()) {
      toast.error('Job Title, Department, and Job Description are required');
      return;
    }

    const token = localStorage.getItem('ems_token');
    const payload = {
      ...form,
      rolesResponsibilities: form.rolesResponsibilities.trim() || form.jobDescription.trim(),
      status: statusOverride || form.status,
    };

    const url = id ? `${baseUrl}/recruitment/jobs/${id}` : `${baseUrl}/recruitment/jobs`;
    const method = id ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save job opening');
        return;
      }
      if (statusOverride === 'Draft' && !id && data?.job?.id) {
        await fetch(`${baseUrl}/recruitment/jobs/${data.job.id}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ status: 'Draft' }),
        }).catch(() => { });
      }
      toast.success(id ? 'Job opening updated' : statusOverride === 'Draft' ? 'Saved as draft' : 'Job opening published');
      navigate('/recruitment');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading job opening...</div>;
  }

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/recruitment')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{id ? 'Edit Job Opening' : 'Add Job Opening'}</h1>
          <p className="text-sm text-slate-500">Fill in job details, requirements, location, application settings, and publish.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-8 text-sm">
        {/* 1. Basic Job Information */}
        <section className="space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">1. Basic Job Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Job Title *</label>
              <input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} placeholder="e.g. Senior React Developer" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Job Code (Auto Generate)</label>
              <input value={form.jobCode} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Department *</label>
              <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. Engineering" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Job Category</label>
              <select value={form.jobCategory} onChange={(e) => setForm({ ...form, jobCategory: e.target.value as JobFormState['jobCategory'] })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Employment Type</label>
              <input value={form.employmentType} onChange={(e) => setForm({ ...form, employmentType: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Number of Vacancies *</label>
              <input type="number" min={1} value={form.vacancies} onChange={(e) => setForm({ ...form, vacancies: Number(e.target.value) || 1 })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Experience Required</label>
              <input value={form.experienceRequired} onChange={(e) => setForm({ ...form, experienceRequired: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Job Description *</label>
            <textarea rows={3} value={form.jobDescription} onChange={(e) => setForm({ ...form, jobDescription: e.target.value })} placeholder="Describe the role..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </section>

        {/* 2. Job Requirements */}
        <section className="space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">2. Job Requirements</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Required Skills</label>
              <input value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} placeholder="React, TypeScript, Node.js" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Educational Qualification</label>
              <input value={form.educationalQualification} onChange={(e) => setForm({ ...form, educationalQualification: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Minimum Experience</label>
              <input value={form.minimumExperience} onChange={(e) => setForm({ ...form, minimumExperience: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Preferred Skills</label>
              <input value={form.preferredSkills} onChange={(e) => setForm({ ...form, preferredSkills: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Salary Min</label>
              <input value={form.salaryMin} onChange={(e) => setForm({ ...form, salaryMin: e.target.value })} placeholder="e.g. 8,00,000" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Salary Max</label>
              <input value={form.salaryMax} onChange={(e) => setForm({ ...form, salaryMax: e.target.value })} placeholder="e.g. 14,00,000" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Job Responsibilities</label>
            <textarea rows={2} value={form.rolesResponsibilities} onChange={(e) => setForm({ ...form, rolesResponsibilities: e.target.value })} placeholder="Key responsibilities..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </section>

        {/* 3. Job Location */}
        <section className="space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">3. Job Location</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Work Location</label>
              <input value={form.workLocation} onChange={(e) => setForm({ ...form, workLocation: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Branch</label>
              <input value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Work Mode</label>
              <select value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value as JobFormState['workMode'] })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Country</label>
              <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">State</label>
              <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">City</label>
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>
        </section>

        {/* 4. Application Details */}
        <section className="space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">4. Application Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Application Start Date</label>
              <input type="date" value={form.applicationStartDate} onChange={(e) => setForm({ ...form, applicationStartDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Application Deadline</label>
              <input type="date" value={form.applicationDeadline} onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Hiring Manager</label>
              <input value={form.hiringManager} onChange={(e) => setForm({ ...form, hiringManager: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">HR Recruiter</label>
              <input value={form.hrRecruiter} onChange={(e) => setForm({ ...form, hrRecruiter: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Interview Process</label>
              <input value={form.interviewProcess} onChange={(e) => setForm({ ...form, interviewProcess: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Application Email</label>
              <input type="email" value={form.applicationEmail} onChange={(e) => setForm({ ...form, applicationEmail: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
          </div>
        </section>

        {/* 5. Additional Settings */}
        <section className="space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">5. Additional Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Job Visibility</label>
              <select value={form.jobVisibility} onChange={(e) => setForm({ ...form, jobVisibility: e.target.value as JobFormState['jobVisibility'] })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option value="Public">Public</option>
                <option value="Internal">Internal</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Required Documents</label>
              <input value={form.requiredDocuments} onChange={(e) => setForm({ ...form, requiredDocuments: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Job Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as JobFormState['status'] })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                <option value="Open">Published (Open)</option>
                <option value="Draft">Draft</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.allowResumeUpload} onChange={(e) => setForm({ ...form, allowResumeUpload: e.target.checked })} className="w-4 h-4 accent-violet-600" />
              <span className="text-xs font-semibold text-slate-700">Allow Resume Upload</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.featuredJob} onChange={(e) => setForm({ ...form, featuredJob: e.target.checked })} className="w-4 h-4 accent-violet-600" />
              <span className="text-xs font-semibold text-slate-700">Featured Job</span>
            </label>
          </div>
        </section>

        {/* 6. Bottom Buttons */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button type="button" onClick={() => handleSubmit('Draft')} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
              Save as Draft
            </button>
            <button type="button" onClick={() => setPreviewOpen(true)} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
              Preview Job
            </button>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => navigate('/recruitment')} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="button" onClick={() => handleSubmit('Open')} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer">
              {id ? 'Update Job' : 'Publish Job'}
            </button>
          </div>
        </div>
      </div>

      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-900">{form.jobTitle || 'Untitled Job'}</h3>
              <button onClick={() => setPreviewOpen(false)} className="p-1 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="text-xs space-y-1.5 text-slate-600">
              <p><strong>Code:</strong> {form.jobCode}</p>
              <p><strong>Department:</strong> {form.department || '-'} · {form.jobCategory} · {form.workMode}</p>
              <p><strong>Vacancies:</strong> {form.vacancies}</p>
              <p><strong>Description:</strong> {form.jobDescription || '-'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
