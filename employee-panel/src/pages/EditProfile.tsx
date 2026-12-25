import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Pencil, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

type Perm = 'edit' | 'request' | 'none';

interface FieldSpec {
  key: string;
  label: string;
  perm: Perm;
  type?: string;
}

export default function EditProfile() {
  const navigate = useNavigate();
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeCode = stored.employeeCode || 'EMP001';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState(stored.fullName || '');
  const [avatarUrl, setAvatarUrl] = useState('');

  const [form, setForm] = useState<Record<string, string>>({
    employeeCode,
    fullName: '',
    dob: '',
    gender: '',
    phone: '',
    altMobile: '',
    email: '',
    currentAddress: '',
    permanentAddress: '',
    emergencyContactName: '',
    designation: '',
    department: '',
    joiningDate: '',
    employeeType: '',
    reportingManager: '',
    branch: '',
    workShift: '',
    probationPeriod: '',
    status: '',
    qualification: '',
    skills: '',
    previousCompany: '',
    workExperience: '',
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    panNumber: '',
    aadhaarNumber: '',
    loginId: '',
    role: 'Employee',
    portalAccess: 'Enabled',
  });

  useEffect(() => {
    let active = true;
    fetch(`${baseUrl}/account/employee-profile?employeeCode=${encodeURIComponent(employeeCode)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.success || !data.user) return;
        const u = data.user;
        const pd = u.profileData || {};
        setFullName(u.fullName || 'Employee');
        setAvatarUrl(u.avatarUrl || pd.avatarUrl || pd.profilePhoto || '');
        setForm({
          employeeCode: u.employeeCode || employeeCode,
          fullName: u.fullName || '',
          dob: pd.dob || '',
          gender: pd.gender || '',
          phone: u.phone || pd.mobile || '',
          altMobile: pd.altMobile || '',
          email: u.email || '',
          currentAddress: pd.currentAddress || pd.address || '',
          permanentAddress: pd.permanentAddress || '',
          emergencyContactName: pd.emergencyContactName || pd.emergencyContact || '',
          designation: u.designation || pd.designation || '',
          department: u.department || pd.department || '',
          joiningDate: u.joiningDate || pd.joiningDate || '',
          employeeType: pd.employeeType || 'Full-Time',
          reportingManager: pd.reportingManager || '',
          branch: pd.branch || '',
          workShift: pd.workShift || '',
          probationPeriod: pd.probationPeriod || '',
          status: u.status || 'Active',
          qualification: pd.qualification || pd.education || '',
          skills: Array.isArray(pd.skills) ? pd.skills.join(', ') : (pd.skills || ''),
          previousCompany: pd.previousCompany || '',
          workExperience: pd.workExperience || '',
          bankName: pd.bankName || '',
          accountHolderName: pd.accountHolderName || '',
          accountNumber: pd.accountNumber || '',
          ifscCode: pd.ifscCode || '',
          panNumber: pd.panNumber || pd.pan || '',
          aadhaarNumber: pd.aadhaarNumber || pd.aadhaar || '',
          loginId: u.email || u.employeeCode || '',
          role: 'Employee',
          portalAccess: u.status === 'Inactive' ? 'Disabled' : 'Enabled',
        });
      })
      .catch(() => toast.error('Unable to load profile'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [baseUrl, employeeCode]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email.trim()) {
      toast.error('Email Address is required');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${baseUrl}/account/employee-profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode,
          fullName,
          email: form.email.trim(),
          phone: form.phone.trim(),
          avatarUrl: avatarUrl.trim(),
          profileData: {
            altMobile: form.altMobile.trim(),
            currentAddress: form.currentAddress.trim(),
            permanentAddress: form.permanentAddress.trim(),
            emergencyContactName: form.emergencyContactName.trim(),
            qualification: form.qualification.trim(),
            skills: form.skills.trim(),
            previousCompany: form.previousCompany.trim(),
            bankName: form.bankName.trim(),
            ifscCode: form.ifscCode.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed to update');
      toast.success('Profile updated');
      navigate('/profile');
    } catch (err: any) {
      toast.error(err.message || 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  };

  const initials =
    fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p: string) => p[0]?.toUpperCase())
      .join('') || 'EM';

  const sections: { title: string; fields: FieldSpec[] }[] = [
    {
      title: '1. Personal Information',
      fields: [
        { key: 'employeeCode', label: 'Employee ID', perm: 'none' },
        { key: 'fullName', label: 'Full Name', perm: 'request' },
        { key: 'dob', label: 'Date of Birth', perm: 'request' },
        { key: 'gender', label: 'Gender', perm: 'request' },
        { key: 'phone', label: 'Mobile Number', perm: 'edit' },
        { key: 'altMobile', label: 'Alternate Mobile', perm: 'edit' },
        { key: 'email', label: 'Email Address', perm: 'edit', type: 'email' },
        { key: 'currentAddress', label: 'Current Address', perm: 'edit' },
        { key: 'permanentAddress', label: 'Permanent Address', perm: 'edit' },
        { key: 'emergencyContactName', label: 'Emergency Contact', perm: 'edit' },
      ],
    },
    {
      title: '2. Professional Information',
      fields: [
        { key: 'designation', label: 'Designation', perm: 'none' },
        { key: 'department', label: 'Department', perm: 'none' },
        { key: 'joiningDate', label: 'Joining Date', perm: 'none' },
        { key: 'employeeType', label: 'Employment Type', perm: 'none' },
        { key: 'reportingManager', label: 'Reporting Manager', perm: 'none' },
        { key: 'branch', label: 'Work Location', perm: 'request' },
        { key: 'workShift', label: 'Work Shift', perm: 'request' },
        { key: 'probationPeriod', label: 'Probation Period', perm: 'none' },
        { key: 'status', label: 'Employee Status', perm: 'none' },
      ],
    },
    {
      title: '3. Education & Skills',
      fields: [
        { key: 'qualification', label: 'Highest Qualification', perm: 'edit' },
        { key: 'skills', label: 'Technical Skills', perm: 'edit' },
        { key: 'previousCompany', label: 'Previous Company', perm: 'edit' },
        { key: 'workExperience', label: 'Total Experience', perm: 'request' },
      ],
    },
    {
      title: '4. Bank & Statutory Details',
      fields: [
        { key: 'bankName', label: 'Bank Name', perm: 'edit' },
        { key: 'accountHolderName', label: 'Account Holder', perm: 'request' },
        { key: 'accountNumber', label: 'Account Number', perm: 'request' },
        { key: 'ifscCode', label: 'IFSC Code', perm: 'edit' },
        { key: 'panNumber', label: 'PAN Number', perm: 'request' },
        { key: 'aadhaarNumber', label: 'Aadhaar Number', perm: 'none' },
      ],
    },
    {
      title: '5. Login & Access Details',
      fields: [
        { key: 'loginId', label: 'Employee Login ID', perm: 'none' },
        { key: 'role', label: 'Role', perm: 'none' },
        { key: 'portalAccess', label: 'Portal Access', perm: 'none' },
      ],
    },
  ];

  const badgeFor = (perm: Perm) => {
    if (perm === 'edit') return { text: 'Editable', cls: 'bg-emerald-50 text-emerald-700' };
    if (perm === 'request') return { text: 'HR Approval', cls: 'bg-amber-50 text-amber-700' };
    return { text: 'Restricted', cls: 'bg-slate-100 text-slate-500' };
  };

  if (loading) {
    return <PageLoader text="Loading profile..." />;
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/profile')}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Profile</h1>
            <p className="text-sm text-slate-500">
              All fields are visible. Only permitted fields are editable; restricted/approval fields are disabled.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
          Loading profile...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Avatar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex items-center gap-5">
            <div className="relative">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  className="w-20 h-20 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center text-xl">
                  {initials}
                </div>
              )}
              <label className="absolute right-0 bottom-0 w-7 h-7 rounded-full bg-sky-600 hover:bg-sky-700 text-white flex items-center justify-center border-2 border-white cursor-pointer">
                <Pencil size={13} />
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{fullName}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click the pencil icon to upload a new profile photo.
              </p>
            </div>
          </div>

          {sections.map((sec) => (
            <div key={sec.title} className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                {sec.title}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sec.fields.map((f) => {
                  const isEditable = f.perm === 'edit';
                  const badge = badgeFor(f.perm);
                  return (
                    <div key={f.key}>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                          {!isEditable && <Lock size={11} className="text-slate-400" />}
                          {f.label}
                        </label>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${badge.cls}`}>
                          {badge.text}
                        </span>
                      </div>
                      <input
                        type={f.type || 'text'}
                        disabled={!isEditable}
                        value={form[f.key] || ''}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${isEditable
                          ? 'border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500'
                          : 'border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed'
                          }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
