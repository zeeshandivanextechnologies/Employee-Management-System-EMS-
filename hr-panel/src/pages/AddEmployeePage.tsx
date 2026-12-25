import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserPlus, RefreshCw, X, Eye, ArrowLeft } from 'lucide-react';
import { API_BASE } from '../services/api';
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

function generatePassword() {
  return 'EMS@' + Math.random().toString(36).slice(2, 8).toUpperCase();
}

function getInitialForm() {
  return {
    // 1. Personal Information
    employeeId: 'Auto-Generated on Save',
    fullName: '',
    fatherName: '',
    dob: '',
    gender: '',
    maritalStatus: '',
    bloodGroup: '',
    profilePhoto: '',
    aadhaarNumber: '',
    panNumber: '',
    nationality: '',
    // 2. Contact Information
    mobile: '',
    altMobile: '',
    email: '',
    currentAddress: '',
    permanentAddress: '',
    city: '',
    state: '',
    pinCode: '',
    // 3. Job Information
    joiningDate: '',
    department: '',
    designation: '',
    branch: '',
    employeeType: '',
    reportingManager: '',
    status: 'Active',
    probationPeriod: '',
    workShift: '',
    // 4. Bank Details
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    bankBranch: '',
    // 6. Documents
    aadhaarDoc: '',
    panDoc: '',
    resumeDoc: '',
    educationDoc: '',
    experienceDoc: '',
    joiningLetterDoc: '',
    otherDoc: '',
    // 7. Emergency Contact
    emergencyName: '',
    emergencyRelation: '',
    emergencyMobile: '',
    emergencyAddress: '',
    // 8. Login / Software Access
    username: '',
    systemPassword: generatePassword(),
    userRole: '',
    loginPermission: '',
    moduleAccess: '',
    // 9. Other Information
    skills: '',
    qualification: '',
    previousCompany: '',
    workExperience: '',
    remarks: '',
  };
}

export default function AddEmployeePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [form, setForm] = useState(getInitialForm);

  const [savedId, setSavedId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [previewDoc, setPreviewDoc] = useState<{ label: string; dataUrl: string } | null>(null);
  const [meta, setMeta] = useState({
    departments: [] as string[],
    branches: [] as string[],
    workShifts: [] as string[],
    employeeTypes: [] as string[],
    userRoles: [] as string[],
    managers: [] as string[],
  });

  useEffect(() => {
    const baseUrl = API_BASE;
    setLoading(true);
    const metaPromise = fetch(`${baseUrl}/employees/meta`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setMeta(data);
          if (!editId) {
            setForm((prev) => ({
              ...prev,
              department: prev.department || data.departments?.[0] || '',
              branch: prev.branch || data.branches?.[0] || '',
              employeeType: prev.employeeType || data.employeeTypes?.[0] || '',
              workShift: prev.workShift || data.workShifts?.[0] || '',
              userRole: prev.userRole || data.userRoles?.[0] || '',
            }));
          }
        }
      })
      .catch(() => { });
    metaPromise.finally(() => setLoading(false));

    if (editId) {
      fetch(`${baseUrl}/employees/${editId}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const e = data?.employee;
          if (e) {
            setForm((prev) => ({
              ...prev,
              ...(e.profile_data || {}),
              employeeId: e.id,
              fullName: e.name || '',
              email: e.email || '',
              department: e.department || prev.department,
              designation: e.designation || '',
              joiningDate: e.joining_date ? String(e.joining_date).slice(0, 10) : '',
              status: e.status || 'Active',
            }));
            if (typeof e.profile_data?.profilePhoto === 'string' && e.profile_data.profilePhoto.startsWith('data:image/')) {
              setAvatarPreview(e.profile_data.profilePhoto);
            }
          }
        })
        .catch(() => { });
    }
  }, [editId]);

  const setField = (key: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFileField = (key: string, file?: File) => {
    if (!file) {
      setField(key, '');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setField(key, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedId('');
    setSubmitting(true);
    try {
      const baseUrl =
        API_BASE;
      const token = localStorage.getItem('ems_token');
      const res = await fetch(editId ? `${baseUrl}/employees/${editId}` : `${baseUrl}/employees`, {
        method: editId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data?.error || 'Failed to save employee';
        setError(msg);
        toast.error(msg);
        return;
      }
      const newId = data?.employee?.id || editId || 'Saved';
      setSavedId(newId);
      if (!editId) {
        setForm(getInitialForm());
        setAvatarPreview('');
      }
      toast.success(editId ? `Employee ${newId} updated successfully!` : `Employee ${newId} created successfully!`);
      if (editId) {
        navigate(`/employee-profile/${newId}`);
      }
    } catch {
      const msg = 'Unable to reach backend server';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading employee form..." />;
  }

  return (
    <div className="space-y-6 pb-10">

      <div className="flex items-center gap-3">
        <div>
          <button type="button" onClick={() => navigate('/employees')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
            <ArrowLeft size={16} />
          </button>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">{editId ? `Edit Employee (${editId})` : 'Add Employee'}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Complete employee onboarding form synced with PostgreSQL &amp; Accounts Payroll.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        {/* 1. Personal Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Employee ID (Auto Generate)</label>
              <input type="text" readOnly value={savedId || form.employeeId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Employee Name *</label>
              <input type="text" required value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} placeholder="e.g. Neha Singh" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Father Name</label>
              <input type="text" value={form.fatherName} onChange={(e) => setField('fatherName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Date of Birth</label>
              <input type="date" value={form.dob} onChange={(e) => setField('dob', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Gender</label>
              <select value={form.gender} onChange={(e) => setField('gender', e.target.value)} className={inputCls}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Marital Status</label>
              <select value={form.maritalStatus} onChange={(e) => setField('maritalStatus', e.target.value)} className={inputCls}>
                <option>Single</option>
                <option>Married</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Blood Group</label>
              <select value={form.bloodGroup} onChange={(e) => setField('bloodGroup', e.target.value)} className={inputCls}>
                <option>O+</option><option>O-</option><option>A+</option><option>A-</option>
                <option>B+</option><option>B-</option><option>AB+</option><option>AB-</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Profile Photo / Avatar</label>
              <div className="flex items-center gap-3">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar"
                    className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0">
                    {(form.fullName || 'EM')
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    handleFileField('profilePhoto', file);
                    if (file) setAvatarPreview(URL.createObjectURL(file));
                  }}
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Aadhaar Number</label>
              <input type="text" value={form.aadhaarNumber} onChange={(e) => setField('aadhaarNumber', e.target.value)} placeholder="XXXX-XXXX-XXXX" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>PAN Number</label>
              <input type="text" value={form.panNumber} onChange={(e) => setField('panNumber', e.target.value)} placeholder="ABCDE1234F" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Nationality</label>
              <input type="text" value={form.nationality} onChange={(e) => setField('nationality', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 2. Contact Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Contact Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Mobile Number</label>
              <input type="tel" value={form.mobile} onChange={(e) => setField('mobile', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Alternate Mobile Number</label>
              <input type="tel" value={form.altMobile} onChange={(e) => setField('altMobile', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Email Address *</label>
              <input type="email" required value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="neha@company.com" className={inputCls} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Current Address</label>
              <input type="text" value={form.currentAddress} onChange={(e) => setField('currentAddress', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Permanent Address</label>
              <input type="text" value={form.permanentAddress} onChange={(e) => setField('permanentAddress', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>City</label>
              <input type="text" value={form.city} onChange={(e) => setField('city', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>State</label>
              <input type="text" value={form.state} onChange={(e) => setField('state', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>PIN Code</label>
              <input type="text" value={form.pinCode} onChange={(e) => setField('pinCode', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 3. Job Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">3. Job Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Joining Date</label>
              <input type="date" value={form.joiningDate} onChange={(e) => setField('joiningDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <select value={form.department} onChange={(e) => setField('department', e.target.value)} className={inputCls}>
                {meta.departments.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Designation</label>
              <input type="text" value={form.designation} onChange={(e) => setField('designation', e.target.value)} placeholder="e.g. React Developer" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Branch / Location</label>
              <select value={form.branch} onChange={(e) => setField('branch', e.target.value)} className={inputCls}>
                {meta.branches.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Employee Type</label>
              <select value={form.employeeType} onChange={(e) => setField('employeeType', e.target.value)} className={inputCls}>
                {meta.employeeTypes.map((t) => (
                  <option key={t}>{t}</option>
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
              <label className={labelCls}>Employment Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Probation Period</label>
              <input type="text" value={form.probationPeriod} onChange={(e) => setField('probationPeriod', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Work Shift</label>
              <select value={form.workShift} onChange={(e) => setField('workShift', e.target.value)} className={inputCls}>
                {meta.workShifts.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* 4. Bank Details */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">5. Bank Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Bank Name</label>
              <input type="text" value={form.bankName} onChange={(e) => setField('bankName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Account Holder Name</label>
              <input type="text" value={form.accountHolderName} onChange={(e) => setField('accountHolderName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Account Number</label>
              <input type="text" value={form.accountNumber} onChange={(e) => setField('accountNumber', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>IFSC Code</label>
              <input type="text" value={form.ifscCode} onChange={(e) => setField('ifscCode', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Branch Name</label>
              <input type="text" value={form.bankBranch} onChange={(e) => setField('bankBranch', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 6. Documents */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">6. Documents</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { key: 'aadhaarDoc' as const, label: 'Aadhaar Card Upload' },
              { key: 'panDoc' as const, label: 'PAN Card Upload' },
              { key: 'resumeDoc' as const, label: 'Resume Upload' },
              { key: 'educationDoc' as const, label: 'Education Certificate' },
              { key: 'experienceDoc' as const, label: 'Experience Letter' },
              { key: 'joiningLetterDoc' as const, label: 'Joining Letter' },
              { key: 'otherDoc' as const, label: 'Other Documents' },
            ].map((doc) => {
              const val = form[doc.key];
              return (
                <div key={doc.key} className="space-y-1.5">
                  <label className={labelCls}>{doc.label}</label>
                  <input
                    type="file"
                    onChange={(e) => handleFileField(doc.key, e.target.files?.[0])}
                    className={inputCls}
                  />
                  {val ? (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
                      <div className="flex items-center gap-2 min-w-0">
                        {String(val).startsWith('data:image/') ? (
                          <img src={String(val)} alt={doc.label} className="w-7 h-7 rounded object-cover border border-emerald-200 shrink-0" />
                        ) : null}
                        <span className="font-semibold truncate">✓ Uploaded</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc({ label: doc.label, dataUrl: String(val) })}
                          title="Preview document"
                          className="p-1 rounded hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setField(doc.key, '')}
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

        {/* 7. Emergency Contact */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">7. Emergency Contact</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Contact Person Name</label>
              <input type="text" value={form.emergencyName} onChange={(e) => setField('emergencyName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Relationship</label>
              <input type="text" value={form.emergencyRelation} onChange={(e) => setField('emergencyRelation', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Mobile Number</label>
              <input type="tel" value={form.emergencyMobile} onChange={(e) => setField('emergencyMobile', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Address</label>
              <input type="text" value={form.emergencyAddress} onChange={(e) => setField('emergencyAddress', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 8. Login / Software Access */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">8. Login / Software Access</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Username</label>
              <input type="text" value={form.username} onChange={(e) => setField('username', e.target.value)} placeholder="auto / email" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Password (System Generated)</label>
              <div className="flex gap-2">
                <input type="text" readOnly value={form.systemPassword} className={`${inputCls} bg-slate-50 font-mono`} />
                <button
                  type="button"
                  onClick={() => setField('systemPassword', generatePassword())}
                  className="px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
                  title="Regenerate Password"
                >
                  <RefreshCw size={15} />
                </button>
              </div>
            </div>
            <div>
              <label className={labelCls}>User Role</label>
              <select value={form.userRole} onChange={(e) => setField('userRole', e.target.value)} className={inputCls}>
                <option>Employee</option>
                <option>Team Leader</option>
                <option>Project Manager</option>
                <option>HR Executive</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Login Permission</label>
              <select value={form.loginPermission} onChange={(e) => setField('loginPermission', e.target.value)} className={inputCls}>
                <option>Allowed</option>
                <option>Blocked</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Module Access</label>
              <input type="text" value={form.moduleAccess} onChange={(e) => setField('moduleAccess', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 9. Other Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">9. Other Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Skills</label>
              <input type="text" value={form.skills} onChange={(e) => setField('skills', e.target.value)} placeholder="React, Node.js, PostgreSQL" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Qualification</label>
              <input type="text" value={form.qualification} onChange={(e) => setField('qualification', e.target.value)} placeholder="B.Tech / MCA" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Previous Company</label>
              <input type="text" value={form.previousCompany} onChange={(e) => setField('previousCompany', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Work Experience</label>
              <input type="text" value={form.workExperience} onChange={(e) => setField('workExperience', e.target.value)} placeholder="e.g. 3.5 Years" className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Notes / Remarks</label>
              <input type="text" value={form.remarks} onChange={(e) => setField('remarks', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
          >
            <UserPlus size={16} />
            {submitting ? 'Saving Employee...' : editId ? 'Update Employee' : 'Create Employee'}
          </button>
          {savedId && (
            <span className="text-sm font-semibold text-emerald-600">
              Employee {savedId} created &amp; synced to PostgreSQL + Payroll Register!
            </span>
          )}
          {error && <span className="text-sm font-semibold text-rose-600">{error}</span>}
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
