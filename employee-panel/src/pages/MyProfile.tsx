import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Pencil,
  X,
  User,
  Building2,
  Landmark,
  FileText,
  GraduationCap,
  Briefcase,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface EditRequestRow {
  id: string;
  requestCode: string;
  fieldName: string;
  currentValue: string;
  requestedValue: string;
  reason: string;
  proofDoc?: string;
  hrRemarks?: string;
  status: string;
  createdAt: string;
}

const EDITABLE_FIELDS = [
  'Mobile Number',
  'Alternate Mobile',
  'Current Address',
  'Permanent Address',
  'Bank Account Number',
  'IFSC Code',
  'Emergency Contact',
  'PAN / Aadhaar Details',
  'Skills / Qualification',
];

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 border-b border-slate-50 last:border-0 text-sm">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span className="font-medium text-slate-800 text-right break-all">{value || '—'}</span>
    </div>
  );
}

function DocBadge({ label, uploaded }: { label: string; uploaded?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0 text-sm">
      <span className="text-slate-600">{label}</span>
      <span
        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${uploaded ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
          }`}
      >
        {uploaded ? 'Uploaded' : 'Not Uploaded'}
      </span>
    </div>
  );
}

export default function MyProfile() {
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

  const employeeCode = stored.employeeCode || '';

  const [profile, setProfile] = useState<any>(null);
  const [requests, setRequests] = useState<EditRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [directEditOpen, setDirectEditOpen] = useState(false);
  const [directSaving, setDirectSaving] = useState(false);
  const [directForm, setDirectForm] = useState({
    email: '',
    phone: '',
    altMobile: '',
    currentAddress: '',
    permanentAddress: '',
    emergencyContactName: '',
    emergencyPhone: '',
    qualification: '',
    skills: '',
    previousCompany: '',
    bankName: '',
    ifscCode: '',
  });

  const [fieldName, setFieldName] = useState('Mobile Number');
  const [currentValue, setCurrentValue] = useState('');
  const [requestedValue, setRequestedValue] = useState('');
  const [reason, setReason] = useState('');
  const [proofDoc, setProofDoc] = useState('');
  const [proofName, setProofName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/account/employee-profile?employeeCode=${encodeURIComponent(employeeCode)}`).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`${baseUrl}/account/profile-edit-requests?employeeCode=${encodeURIComponent(employeeCode)}`).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([profRes, reqRes]) => {
        if (profRes?.success && profRes?.user) setProfile(profRes.user);
        if (reqRes?.success && Array.isArray(reqRes.data)) setRequests(reqRes.data);
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [employeeCode]);

  useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const pd = profile?.profileData || {};
  const avatar = profile?.avatarUrl || pd.profilePhoto || '';
  const fullName = profile?.fullName || pd.fullName || '';
  const initials =
    fullName
      .split(' ')
      .map((w: string) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'EM';

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestedValue.trim()) {
      toast.error('Please enter the requested new value');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/account/profile-edit-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode,
          employeeName: fullName,
          fieldName,
          currentValue: currentValue.trim(),
          requestedValue: requestedValue.trim(),
          reason: reason.trim(),
          proofDoc,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed');
      toast.success('Profile edit request sent to HR');
      setModalOpen(false);
      setCurrentValue('');
      setRequestedValue('');
      setReason('');
      setProofDoc('');
      setProofName('');
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading profile..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <p className="text-sm text-slate-500 mt-1">
            Personal, professional, education, bank, documents, and access details.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => navigate('/edit-profile')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition cursor-pointer"
          >
            <Pencil size={15} />
            Direct Edit
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            <Pencil size={15} />
            Request Profile Edit
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 flex flex-col items-center justify-center gap-3">
          <div className="h-9 w-9 rounded-full border-[3px] border-indigo-100 border-t-indigo-600 animate-spin" />
          <p className="text-sm font-medium text-slate-600">Loading profile...</p>
        </div>
      ) : (
        <>
          {/* Profile Summary Banner */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {avatar ? (
                <img
                  src={avatar}
                  alt={fullName}
                  className="w-16 h-16 rounded-full object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center text-lg shrink-0">
                  {initials}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-lg font-bold text-slate-900">{fullName}</h2>
                  <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                    {profile?.status || 'Active'}
                  </span>
                </div>
                <p className="text-sm text-slate-500 mt-0.5">
                  {profile?.employeeCode || employeeCode} • {profile?.designation || '—'} • {profile?.department || '—'}
                </p>
              </div>
            </div>
            <div className="text-sm text-slate-500">
              Joined: <span className="font-semibold text-slate-800">{profile?.joiningDate || '—'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Personal Information */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-2">
                <User size={16} className="text-sky-600" />
                <h3>Personal Information</h3>
              </div>
              <InfoRow label="Employee ID" value={profile?.employeeCode || employeeCode} />
              <InfoRow label="Full Name" value={fullName} />
              <InfoRow label="Date of Birth" value={pd.dob} />
              <InfoRow label="Gender" value={pd.gender} />
              <InfoRow label="Mobile Number" value={profile?.phone || pd.mobile} />
              <InfoRow label="Alternate Mobile" value={pd.altMobile} />
              <InfoRow label="Email Address" value={profile?.email} />
              <InfoRow label="Current Address" value={pd.currentAddress} />
              <InfoRow label="Permanent Address" value={pd.permanentAddress} />
              <InfoRow
                label="Emergency Contact"
                value={
                  pd.emergencyName
                    ? `${pd.emergencyName}${pd.emergencyRelation ? ` (${pd.emergencyRelation})` : ''} - ${pd.emergencyMobile || ''}`
                    : ''
                }
              />
            </div>

            {/* 2. Professional Information */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-2">
                <Building2 size={16} className="text-sky-600" />
                <h3>Professional Information</h3>
              </div>
              <InfoRow label="Designation" value={profile?.designation || pd.designation} />
              <InfoRow label="Department" value={profile?.department || pd.department} />
              <InfoRow label="Joining Date" value={profile?.joiningDate || pd.joiningDate} />
              <InfoRow label="Employment Type" value={pd.employeeType} />
              <InfoRow label="Reporting Manager" value={pd.reportingManager} />
              <InfoRow label="Work Location" value={pd.branch} />
              <InfoRow label="Work Shift" value={pd.workShift} />
              <InfoRow label="Probation Period" value={pd.probationPeriod} />
              <InfoRow label="Employee Status" value={profile?.status || 'Active'} />
            </div>

            {/* 3. Education & Skills */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-2">
                <GraduationCap size={16} className="text-sky-600" />
                <h3>Education &amp; Skills</h3>
              </div>
              <InfoRow label="Highest Qualification" value={pd.qualification} />
              <InfoRow label="Technical Skills" value={pd.skills} />
            </div>

            {/* 4. Work Experience */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-2">
                <Briefcase size={16} className="text-sky-600" />
                <h3>Work Experience</h3>
              </div>
              <InfoRow label="Previous Company" value={pd.previousCompany} />
              <InfoRow label="Total Experience" value={pd.workExperience} />
            </div>

            {/* 5. Bank & Statutory Details */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-2">
                <Landmark size={16} className="text-sky-600" />
                <h3>Bank &amp; Statutory Details</h3>
              </div>
              <InfoRow label="Bank Name" value={pd.bankName} />
              <InfoRow label="Account Holder" value={pd.accountHolderName} />
              <InfoRow label="Account Number" value={pd.accountNumber} />
              <InfoRow label="IFSC Code" value={pd.ifscCode} />
              <InfoRow label="PAN Number" value={pd.panNumber} />
              <InfoRow label="Aadhaar Number" value={pd.aadhaarNumber} />
            </div>

            {/* 6. Documents */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-2">
                <FileText size={16} className="text-sky-600" />
                <h3>Documents</h3>
              </div>
              <DocBadge label="Aadhaar Card" uploaded={Boolean(pd.aadhaarDoc)} />
              <DocBadge label="PAN Card" uploaded={Boolean(pd.panDoc)} />
              <DocBadge label="Resume / CV" uploaded={Boolean(pd.resumeDoc)} />
              <DocBadge label="Education Certificates" uploaded={Boolean(pd.educationDoc)} />
              <DocBadge label="Experience Letter" uploaded={Boolean(pd.experienceDoc)} />
              <DocBadge label="Joining Letter" uploaded={Boolean(pd.joiningLetterDoc)} />
            </div>

            {/* 7. Login & Access Details */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2 lg:col-span-2">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm pb-2">
                <ShieldCheck size={16} className="text-sky-600" />
                <h3>Login &amp; Access Details</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InfoRow label="Employee Login ID" value={pd.username || profile?.email} />
                <InfoRow label="Role" value={pd.userRole || 'Employee'} />
                <InfoRow label="Portal Access" value={pd.loginPermission ? 'Enabled' : 'Restricted'} />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Profile Edit Requests Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <Clock size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">My Profile Edit Requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Field</th>
                <th className="py-3 px-4">New Information</th>
                <th className="py-3 px-4">Request Date</th>
                <th className="py-3 px-4">HR/Admin Remarks</th>
                <th className="py-3 px-4">Request Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No profile edit requests submitted yet.
                  </td>
                </tr>
              ) : (
                requests.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.requestCode}</td>
                    <td className="py-3 px-4 text-slate-700">{r.fieldName}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{r.requestedValue}</td>
                    <td className="py-3 px-4 text-slate-500">{r.createdAt}</td>
                    <td className="py-3 px-4 text-slate-500">{r.hrRemarks || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : r.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Profile Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Request Profile Edit</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                <div><span className="text-slate-400 block">Employee ID</span><span className="font-semibold text-slate-800">{profile?.employeeCode || employeeCode}</span></div>
                <div><span className="text-slate-400 block">Employee Name</span><span className="font-semibold text-slate-800">{fullName}</span></div>
                <div><span className="text-slate-400 block">Department</span><span className="font-semibold text-slate-800">{profile?.department || pd.department || '—'}</span></div>
                <div><span className="text-slate-400 block">Designation</span><span className="font-semibold text-slate-800">{profile?.designation || pd.designation || '—'}</span></div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Select Field to Update</label>
                <select
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {EDITABLE_FIELDS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Current Information</label>
                <input
                  type="text"
                  value={currentValue}
                  onChange={(e) => setCurrentValue(e.target.value)}
                  placeholder="Existing value..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">New Information *</label>
                <input
                  type="text"
                  required
                  value={requestedValue}
                  onChange={(e) => setRequestedValue(e.target.value)}
                  placeholder="Enter new value..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Reason for Change</label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Why do you need this update?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Supporting Document / Proof (Aadhaar, PAN, Certificate etc.)
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setProofName(file.name);
                    const reader = new FileReader();
                    reader.onload = () => setProofDoc(String(reader.result || ''));
                    reader.readAsDataURL(file);
                  }}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                />
                {proofName && <div className="text-[11px] text-emerald-600 mt-1">Selected: {proofName}</div>}
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {directEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Direct Profile Edit</h3>
                <p className="text-xs text-slate-500">Allowed fields update immediately without HR approval</p>
              </div>
              <button
                onClick={() => setDirectEditOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setDirectSaving(true);
                try {
                  const res = await fetch(`${baseUrl}/account/employee-profile`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      employeeCode,
                      fullName: profile?.fullName || fullName,
                      email: directForm.email.trim(),
                      phone: directForm.phone.trim(),
                      profileData: directForm,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed to update');
                  toast.success('Profile updated');
                  setDirectEditOpen(false);
                  setProfile((prev: any) => ({
                    ...prev,
                    email: directForm.email.trim(),
                    phone: directForm.phone.trim(),
                    profileData: { ...(prev?.profileData || {}), ...directForm },
                  }));
                } catch (err: any) {
                  toast.error(err.message || 'Unable to update profile');
                } finally {
                  setDirectSaving(false);
                }
              }}
              className="p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'email', label: 'Email Address', type: 'email' },
                  { key: 'phone', label: 'Mobile Number', type: 'text' },
                  { key: 'altMobile', label: 'Alternate Mobile', type: 'text' },
                  { key: 'emergencyContactName', label: 'Emergency Contact Name', type: 'text' },
                  { key: 'emergencyPhone', label: 'Emergency Phone', type: 'text' },
                  { key: 'qualification', label: 'Highest Qualification', type: 'text' },
                  { key: 'previousCompany', label: 'Previous Company', type: 'text' },
                  { key: 'bankName', label: 'Bank Name', type: 'text' },
                  { key: 'ifscCode', label: 'IFSC Code', type: 'text' },
                  { key: 'skills', label: 'Technical Skills', type: 'text' },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">{f.label}</label>
                    <input
                      type={f.type}
                      value={(directForm as any)[f.key]}
                      onChange={(e) => setDirectForm({ ...directForm, [f.key]: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Current Address</label>
                  <input
                    type="text"
                    value={directForm.currentAddress}
                    onChange={(e) => setDirectForm({ ...directForm, currentAddress: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Permanent Address</label>
                  <input
                    type="text"
                    value={directForm.permanentAddress}
                    onChange={(e) => setDirectForm({ ...directForm, permanentAddress: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setDirectEditOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={directSaving}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {directSaving ? 'Saving...' : 'Save Direct Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
