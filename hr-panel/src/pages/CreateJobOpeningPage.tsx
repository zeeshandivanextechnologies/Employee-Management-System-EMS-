import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Briefcase, ArrowLeft } from 'lucide-react';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

const benefitOptions = [
  'Health Insurance',
  'Paid Leave',
  'Flexible Working Hours',
  'Work From Home',
  'Performance Bonus',
];

export default function CreateJobOpeningPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editId) return;
    const api =
      (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
      'http://localhost:5000/api/v1';
    fetch(`${api}/recruitment/jobs/${editId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const j = d?.job;
        if (j) {
          setForm((prev) => ({
            ...prev,
            ...(j.details || {}),
            jobId: j.id,
            jobTitle: j.title || '',
            department: j.department || prev.department,
            designation: j.designation || '',
            vacancies: j.vacancies || 1,
            employmentType: j.employment_type || prev.employmentType,
            workMode: j.work_mode || prev.workMode,
          }));
        }
      })
      .catch(() => { });
  }, [editId]);
  const [meta, setMeta] = useState({
    departments: [] as string[],
    branches: [] as string[],
    managers: [] as string[],
  });

  const [form, setForm] = useState({
    // 1. Basic Job Information
    jobId: 'Auto-Generated on Save',
    jobTitle: '',
    department: 'Software Development',
    designation: '',
    vacancies: 1,
    jobCategory: 'Engineering',
    employmentType: 'Full Time',
    workMode: 'On-site',
    jobLocation: '',
    branch: 'Jaipur HQ',
    priority: 'Medium',
    // 2. Job Description
    jobDescription: '',
    rolesResponsibilities: '',
    keyDuties: '',
    requiredSkills: '',
    preferredSkills: '',
    technicalRequirements: '',
    toolsTechnologies: '',
    // 3. Experience & Qualification
    minExp: 1,
    maxExp: 4,
    expLevel: 'Mid-Level',
    minQualification: 'B.Tech / B.E. / MCA',
    preferredQualification: '',
    specialization: 'Computer Science / IT',
    certifications: '',
    // 4. Salary Information
    salaryType: 'Monthly',
    minSalary: '',
    maxSalary: '',
    salaryNegotiable: 'Yes',
    benefits: [] as string[],
    otherBenefits: '',
    // 5. Technical Requirements
    programmingLanguages: '',
    frontendTech: '',
    backendTech: '',
    databaseTech: '',
    frameworks: '',
    versionControl: 'Git / GitHub',
    cloudKnowledge: '',
    devopsKnowledge: '',
    otherTechSkills: '',
    // 6. Hiring & Recruitment Details
    hiringManager: '',
    assignedRecruiter: '',
    interviewRounds: '3 Rounds (Screening, Technical, HR)',
    interviewPanel: '',
    interviewMode: 'Online',
    screeningProcess: 'Resume Screening + Call',
    technicalTestRequired: 'Yes',
    assessmentRequired: 'Yes',
    // 7. Application Settings
    openingDate: '',
    deadline: '',
    visibility: 'Public',
    applicationSource: 'Career Portal / LinkedIn',
    applyThrough: 'Company Website',
    applicationEmail: 'careers@company.com',
    autoClose: 'Yes',
    // 8. Additional Information
    genderPreference: 'Any',
    noticePeriod: 'Immediate / 30 Days',
    travelRequired: 'No',
    bondRequired: 'No',
    additionalInstructions: '',
    internalHrNotes: '',
  });

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  useEffect(() => {
    fetch(`${baseUrl}/employees/meta`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setMeta({ departments: d.departments || [], branches: d.branches || [], managers: d.managers || [] });
      })
      .catch(() => { });
  }, [baseUrl]);

  const setField = (key: string, value: string | number | string[]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleBenefit = (b: string) => {
    setForm((prev) => ({
      ...prev,
      benefits: prev.benefits.includes(b) ? prev.benefits.filter((x) => x !== b) : [...prev.benefits, b],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/recruitment/jobs/${editId}` : `${baseUrl}/recruitment/jobs`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save job opening');
        return;
      }
      toast.success(
        editId
          ? `Job ${editId} updated successfully!`
          : `Job ${data?.job?.id || ''} created successfully!`
      );
      navigate('/recruitment');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">

        <button type="button" onClick={() => navigate('/recruitment')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Edit Job Opening (${editId})` : 'Create Job Opening'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Publish a new job requisition synced with PostgreSQL.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        {/* 1. Basic Job Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Basic Job Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Job ID (Auto Generate)</label>
              <input type="text" readOnly value={form.jobId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Job Title *</label>
              <input type="text" required value={form.jobTitle} onChange={(e) => setField('jobTitle', e.target.value)} placeholder="e.g. Senior React Developer" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Department *</label>
              <select required value={form.department} onChange={(e) => setField('department', e.target.value)} className={inputCls}>
                {(meta.departments.length ? meta.departments : ['Software Development']).map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Designation</label>
              <input type="text" value={form.designation} onChange={(e) => setField('designation', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Number of Vacancies *</label>
              <input type="number" min={1} required value={form.vacancies} onChange={(e) => setField('vacancies', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Job Category</label>
              <input type="text" value={form.jobCategory} onChange={(e) => setField('jobCategory', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Employment Type</label>
              <select value={form.employmentType} onChange={(e) => setField('employmentType', e.target.value)} className={inputCls}>
                <option>Full Time</option><option>Part Time</option><option>Internship</option><option>Contract</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Work Mode</label>
              <select value={form.workMode} onChange={(e) => setField('workMode', e.target.value)} className={inputCls}>
                <option>On-site</option><option>Remote</option><option>Hybrid</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Job Location</label>
              <input type="text" value={form.jobLocation} onChange={(e) => setField('jobLocation', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Branch / Office Location</label>
              <select value={form.branch} onChange={(e) => setField('branch', e.target.value)} className={inputCls}>
                {(meta.branches.length ? meta.branches : ['Jaipur HQ']).map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Job Priority</label>
              <select value={form.priority} onChange={(e) => setField('priority', e.target.value)} className={inputCls}>
                <option>Low</option><option>Medium</option><option>High</option><option>Urgent</option>
              </select>
            </div>
          </div>
        </section>

        {/* 2. Job Description */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Job Description</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelCls}>Job Description *</label>
              <textarea required rows={3} value={form.jobDescription} onChange={(e) => setField('jobDescription', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Roles &amp; Responsibilities *</label>
              <textarea required rows={3} value={form.rolesResponsibilities} onChange={(e) => setField('rolesResponsibilities', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Key Duties</label>
              <input type="text" value={form.keyDuties} onChange={(e) => setField('keyDuties', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Required Skills</label>
              <input type="text" value={form.requiredSkills} onChange={(e) => setField('requiredSkills', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Preferred Skills</label>
              <input type="text" value={form.preferredSkills} onChange={(e) => setField('preferredSkills', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Technical Requirements</label>
              <input type="text" value={form.technicalRequirements} onChange={(e) => setField('technicalRequirements', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Tools &amp; Technologies</label>
              <input type="text" value={form.toolsTechnologies} onChange={(e) => setField('toolsTechnologies', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 3. Experience & Qualification */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">3. Experience &amp; Qualification</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Minimum Experience (Years)</label>
              <input type="number" min={0} value={form.minExp} onChange={(e) => setField('minExp', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Maximum Experience (Years)</label>
              <input type="number" min={0} value={form.maxExp} onChange={(e) => setField('maxExp', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Experience Level</label>
              <select value={form.expLevel} onChange={(e) => setField('expLevel', e.target.value)} className={inputCls}>
                <option>Fresher</option><option>Junior</option><option>Mid-Level</option><option>Senior</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Minimum Qualification</label>
              <input type="text" value={form.minQualification} onChange={(e) => setField('minQualification', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Preferred Qualification</label>
              <input type="text" value={form.preferredQualification} onChange={(e) => setField('preferredQualification', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Required Specialization</label>
              <input type="text" value={form.specialization} onChange={(e) => setField('specialization', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Certifications (Optional)</label>
              <input type="text" value={form.certifications} onChange={(e) => setField('certifications', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 4. Salary Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">4. Salary Information &amp; Benefits</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Salary Type</label>
              <select value={form.salaryType} onChange={(e) => setField('salaryType', e.target.value)} className={inputCls}>
                <option>Monthly</option><option>Annual</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Minimum Salary (₹)</label>
              <input type="number" value={form.minSalary} onChange={(e) => setField('minSalary', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Maximum Salary (₹)</label>
              <input type="number" value={form.maxSalary} onChange={(e) => setField('maxSalary', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Salary Negotiable</label>
              <select value={form.salaryNegotiable} onChange={(e) => setField('salaryNegotiable', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Benefits &amp; Perks</label>
              <div className="flex flex-wrap gap-2">
                {benefitOptions.map((b) => {
                  const active = form.benefits.includes(b);
                  return (
                    <button
                      key={b}
                      type="button"
                      onClick={() => toggleBenefit(b)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${active ? 'bg-rose-50 border-rose-300 text-rose-700' : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                    >
                      {b}
                    </button>
                  );
                })}
              </div>
              <div>
                <label className={labelCls}>Other Benefits</label>
                <input type="text" value={form.otherBenefits} onChange={(e) => setField('otherBenefits', e.target.value)} className={inputCls} />
              </div>
            </div>
          </div>
        </section>

        {/* 5. Technical Requirements */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">5. Technical Requirements (Software Company)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Programming Languages</label>
              <input type="text" value={form.programmingLanguages} onChange={(e) => setField('programmingLanguages', e.target.value)} placeholder="TypeScript, JavaScript, Python" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Frontend Technologies</label>
              <input type="text" value={form.frontendTech} onChange={(e) => setField('frontendTech', e.target.value)} placeholder="React, React Native, Tailwind" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Backend Technologies</label>
              <input type="text" value={form.backendTech} onChange={(e) => setField('backendTech', e.target.value)} placeholder="Node.js, Express.js" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Database</label>
              <input type="text" value={form.databaseTech} onChange={(e) => setField('databaseTech', e.target.value)} placeholder="PostgreSQL, Redis" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Frameworks</label>
              <input type="text" value={form.frameworks} onChange={(e) => setField('frameworks', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Version Control</label>
              <input type="text" value={form.versionControl} onChange={(e) => setField('versionControl', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Cloud Knowledge</label>
              <input type="text" value={form.cloudKnowledge} onChange={(e) => setField('cloudKnowledge', e.target.value)} placeholder="AWS / GCP / Azure" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>DevOps Knowledge</label>
              <input type="text" value={form.devopsKnowledge} onChange={(e) => setField('devopsKnowledge', e.target.value)} placeholder="Docker, CI/CD" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Other Technical Skills</label>
              <input type="text" value={form.otherTechSkills} onChange={(e) => setField('otherTechSkills', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 6. Hiring & Recruitment Details */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">6. Hiring &amp; Recruitment Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Hiring Manager</label>
              <select value={form.hiringManager} onChange={(e) => setField('hiringManager', e.target.value)} className={inputCls}>
                <option value="">Select Manager</option>
                {meta.managers.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Assigned Recruiter</label>
              <input type="text" value={form.assignedRecruiter} onChange={(e) => setField('assignedRecruiter', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Rounds</label>
              <input type="text" value={form.interviewRounds} onChange={(e) => setField('interviewRounds', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Panel</label>
              <input type="text" value={form.interviewPanel} onChange={(e) => setField('interviewPanel', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Mode</label>
              <select value={form.interviewMode} onChange={(e) => setField('interviewMode', e.target.value)} className={inputCls}>
                <option>Online</option><option>Offline</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Screening Process</label>
              <input type="text" value={form.screeningProcess} onChange={(e) => setField('screeningProcess', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Technical Test Required</label>
              <select value={form.technicalTestRequired} onChange={(e) => setField('technicalTestRequired', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Assessment Required</label>
              <select value={form.assessmentRequired} onChange={(e) => setField('assessmentRequired', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
          </div>
        </section>

        {/* 7. Application Settings */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">7. Application Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Job Opening Date</label>
              <input type="date" value={form.openingDate} onChange={(e) => setField('openingDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Application Deadline</label>
              <input type="date" value={form.deadline} onChange={(e) => setField('deadline', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Job Visibility</label>
              <select value={form.visibility} onChange={(e) => setField('visibility', e.target.value)} className={inputCls}>
                <option>Public</option><option>Internal</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Application Source</label>
              <input type="text" value={form.applicationSource} onChange={(e) => setField('applicationSource', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Apply Through</label>
              <select value={form.applyThrough} onChange={(e) => setField('applyThrough', e.target.value)} className={inputCls}>
                <option>Company Website</option><option>Email</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Application Email</label>
              <input type="email" value={form.applicationEmail} onChange={(e) => setField('applicationEmail', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Auto Close Job</label>
              <select value={form.autoClose} onChange={(e) => setField('autoClose', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
          </div>
        </section>

        {/* 8. Additional Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">8. Additional Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Gender Preference (Optional)</label>
              <input type="text" value={form.genderPreference} onChange={(e) => setField('genderPreference', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Notice Period Preference</label>
              <input type="text" value={form.noticePeriod} onChange={(e) => setField('noticePeriod', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Travel Required</label>
              <select value={form.travelRequired} onChange={(e) => setField('travelRequired', e.target.value)} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Bond Required</label>
              <select value={form.bondRequired} onChange={(e) => setField('bondRequired', e.target.value)} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Additional Instructions</label>
              <input type="text" value={form.additionalInstructions} onChange={(e) => setField('additionalInstructions', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Internal HR Notes</label>
              <input type="text" value={form.internalHrNotes} onChange={(e) => setField('internalHrNotes', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          <Briefcase size={16} />
          {submitting ? 'Saving Job...' : editId ? 'Update Job Opening' : 'Publish Job Opening'}
        </button>
      </form>
    </div>
  );
}
