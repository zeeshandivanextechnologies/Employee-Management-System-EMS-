import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, ClipboardCheck, Eye, X } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

const checklistItems = [
  { key: 'personalVerified', label: 'Personal Details Verification' },
  { key: 'documentVerified', label: 'Document Verification' },
  { key: 'educationalVerified', label: 'Educational Verification' },
  { key: 'backgroundVerified', label: 'Background Verification' },
  { key: 'bankVerified', label: 'Bank Details Verification' },
  { key: 'offerAccepted', label: 'Offer Letter Acceptance' },
  { key: 'appointmentSigned', label: 'Appointment Letter Signed' },
  { key: 'policiesAccepted', label: 'Company Policies Acceptance' },
  { key: 'itAssetsAllocated', label: 'IT Assets Allocation (Laptop, ID Card)' },
  { key: 'accountCreated', label: 'Employee Account Creation' },
];

export default function StartOnboardingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [candidates, setCandidates] = useState<{ id: string; full_name: string; email: string; mobile: string; applied_job: string }[]>([]);
  const [meta, setMeta] = useState({ departments: [] as string[], managers: [] as string[] });
  const [documentFields, setDocumentFields] = useState<{ key: string; label: string }[]>([]);

  const [form, setForm] = useState({
    onboardingId: '',
    candidateId: '',
    candidateName: '',
    employeeId: '',
    personalEmail: '',
    officialEmail: '',
    mobile: '',
    designation: '',
    department: '',
    reportingManager: '',
    employmentType: '',
    workLocation: '',
    joiningDate: '',
    offerLetterDoc: '',
    appointmentLetterDoc: '',
    aadhaarDoc: '',
    panDoc: '',
    photoDoc: '',
    educationDoc: '',
    experienceDoc: '',
    relievingDoc: '',
    bankAccountNumber: '',
    bankName: '',
    ifscCode: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    status: '',
  });

  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [previewDoc, setPreviewDoc] = useState<{ label: string; dataUrl: string } | null>(null);

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    const promises: Promise<any>[] = [
      fetch(`${baseUrl}/recruitment/candidates`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.candidates)) setCandidates(d.candidates);
        })
        .catch(() => { }),
      fetch(`${baseUrl}/employees/meta`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setMeta({ departments: d.departments || [], managers: d.managers || [] });
        })
        .catch(() => { }),
      fetch(`${baseUrl}/recruitment/onboarding/config`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.documentFields)) setDocumentFields(d.documentFields);
        })
        .catch(() => { }),
    ];

    if (editId) {
      promises.push(
        fetch(`${baseUrl}/recruitment/onboarding/${editId}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            const rec = d?.record;
            if (rec) {
              setForm((prev) => ({
                ...prev,
                ...(rec.details || {}),
                onboardingId: rec.id,
                candidateId: rec.candidate_id || '',
                candidateName: rec.candidate_name || '',
                employeeId: rec.employee_code || prev.employeeId,
                department: rec.department || prev.department,
                designation: rec.designation || '',
                joiningDate: rec.joining_date ? String(rec.joining_date).slice(0, 10) : '',
                status: rec.status || prev.status,
              }));
              if (rec.checklist) setChecklist(rec.checklist);
            }
          })
          .catch(() => { })
      );
    }

    Promise.all(promises).finally(() => setLoading(false));
  }, [baseUrl, editId]);

  const setField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFile = (key: string, file?: File) => {
    if (!file) {
      setField(key, '');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setField(key, reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCandidateSelect = (cid: string) => {
    const c = candidates.find((x) => x.id === cid);
    if (!c) {
      setField('candidateId', cid);
      return;
    }
    setForm((prev) => ({
      ...prev,
      candidateId: c.id,
      candidateName: c.full_name,
      personalEmail: c.email,
      mobile: c.mobile || '',
      designation: c.applied_job ? c.applied_job.split('—').pop()?.trim() || '' : prev.designation,
    }));
  };

  const submitOnboarding = async (overrideStatus?: string) => {
    setSubmitting(true);
    const payload = {
      ...form,
      status: overrideStatus || form.status,
      checklist,
    };
    try {
      const res = await fetch(
        editId ? `${baseUrl}/recruitment/onboarding/${editId}` : `${baseUrl}/recruitment/onboarding`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save onboarding');
        return;
      }
      toast.success(
        editId
          ? `Onboarding ${editId} updated (${payload.status})!`
          : `Onboarding ${data?.record?.id || ''} started!`
      );
      navigate('/onboarding');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading onboarding form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">

        <div>
          <button type="button" onClick={() => navigate('/onboarding')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
            <ArrowLeft size={16} />
          </button>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Manage Onboarding (${editId})` : 'Start Onboarding'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Verify documents, assign employee ID, and complete onboarding checklist.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitOnboarding();
        }}
        className="space-y-6 w-full"
      >
        {/* 1. Candidate & Employment Details */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Onboarding &amp; Employment Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Onboarding ID</label>
              <input type="text" readOnly value={form.onboardingId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Select Candidate</label>
              <select value={form.candidateId} onChange={(e) => handleCandidateSelect(e.target.value)} className={inputCls}>
                <option value="">Select Candidate</option>
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>{c.id} — {c.full_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Candidate Name *</label>
              <input type="text" required value={form.candidateName} onChange={(e) => setField('candidateName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Employee ID (Auto Generated)</label>
              <input type="text" readOnly value={form.employeeId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Personal Email ID</label>
              <input type="email" value={form.personalEmail} onChange={(e) => setField('personalEmail', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Official Email ID</label>
              <input type="email" value={form.officialEmail} onChange={(e) => setField('officialEmail', e.target.value)} placeholder="name@company.com" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Mobile Number</label>
              <input type="tel" value={form.mobile} onChange={(e) => setField('mobile', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Job Title / Designation</label>
              <input type="text" value={form.designation} onChange={(e) => setField('designation', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <select value={form.department} onChange={(e) => setField('department', e.target.value)} className={inputCls}>
                {(meta.departments.length ? meta.departments : ['Software Development']).map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Reporting Manager</label>
              <select value={form.reportingManager} onChange={(e) => setField('reportingManager', e.target.value)} className={inputCls}>
                <option value="">Select Manager</option>
                {meta.managers.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Employment Type</label>
              <select value={form.employmentType} onChange={(e) => setField('employmentType', e.target.value)} className={inputCls}>
                <option>Full-Time</option><option>Part-Time</option><option>Contract</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Work Location</label>
              <input type="text" value={form.workLocation} onChange={(e) => setField('workLocation', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Date of Joining</label>
              <input type="date" value={form.joiningDate} onChange={(e) => setField('joiningDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Onboarding Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Not Started</option>
                <option>In Progress</option>
                <option>Documents Pending</option>
                <option>Verification Pending</option>
                <option>Completed</option>
                <option>On Hold</option>
              </select>
            </div>
          </div>
        </section>

        {/* 2. Documents Upload */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Onboarding Documents</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {documentFields.map((d) => {
              const val = (form as Record<string, string>)[d.key];
              return (
                <div key={d.key} className="space-y-1.5">
                  <label className={labelCls}>{d.label}</label>
                  <input type="file" onChange={(e) => handleFile(d.key, e.target.files?.[0])} className={inputCls} />
                  {val ? (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
                      <div className="flex items-center gap-2 min-w-0">
                        {val.startsWith('data:image/') ? (
                          <img src={val} alt={d.label} className="w-7 h-7 rounded object-cover border border-emerald-200 shrink-0" />
                        ) : null}
                        <span className="font-semibold truncate">✓ Uploaded</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc({ label: d.label, dataUrl: val })}
                          title="Preview document"
                          className="p-1 rounded hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setField(d.key, '')}
                          title="Remove uploaded file"
                          className="p-1 rounded hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Bank & Emergency Contact */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">3. Bank &amp; Emergency Contact</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Bank Account Number</label>
              <input type="text" value={form.bankAccountNumber} onChange={(e) => setField('bankAccountNumber', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Bank Name</label>
              <input type="text" value={form.bankName} onChange={(e) => setField('bankName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>IFSC Code</label>
              <input type="text" value={form.ifscCode} onChange={(e) => setField('ifscCode', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Emergency Contact Name</label>
              <input type="text" value={form.emergencyContactName} onChange={(e) => setField('emergencyContactName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Emergency Contact Number</label>
              <input type="tel" value={form.emergencyContactNumber} onChange={(e) => setField('emergencyContactNumber', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 4. Onboarding Checklist */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">4. Onboarding Checklist</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {checklistItems.map((item) => (
              <label key={item.key} className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200/80 bg-slate-50/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(checklist[item.key])}
                  onChange={(e) => setChecklist((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                  className="w-4 h-4 accent-rose-600"
                />
                <span className="text-xs font-semibold text-slate-700">{item.label}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            <ClipboardCheck size={16} />
            {editId ? 'Update Details' : 'Start Onboarding'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/onboarding')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
          >
            <X size={16} />
            Cancel
          </button>
        </div>
      </form>

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">{previewDoc.label}</h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center max-h-[65vh] overflow-auto">
              {previewDoc.dataUrl.startsWith('data:image/') ? (
                <img src={previewDoc.dataUrl} alt={previewDoc.label} className="max-h-[55vh] mx-auto rounded-lg object-contain" />
              ) : previewDoc.dataUrl.startsWith('data:application/pdf') ? (
                <iframe src={previewDoc.dataUrl} title={previewDoc.label} className="w-full h-[55vh] rounded-lg border-0" />
              ) : (
                <div className="text-sm text-slate-600">Preview not available for this file type.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
