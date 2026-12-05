import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Pencil,
  Download,
  Printer,
  Power,
  Upload,
  Building2,
  Briefcase,
  UserCheck,
  KeyRound,
  Trash2,
  Eye,
  X,
} from 'lucide-react';

interface EmployeeData {
  id: string;
  name: string;
  email?: string;
  department?: string;
  designation?: string;
  joining_date?: string;
  status?: string;
  profile_data?: Record<string, string | number | undefined>;
}

const tabs = [
  'Personal Info',
  'Contact Info',
  'Job Details',
  'Salary Details',
  'Bank Details',
  'Documents',
  'Emergency Contact',
  'Login & Access',
  'Other Information',
] as const;

function maskValue(val?: string | number, visible = 4): string {
  const s = String(val || '').trim();
  if (!s) return '—';
  if (s.length <= visible) return '••••';
  return '•'.repeat(s.length - visible) + s.slice(-visible);
}

function Field({ label, value }: { label: string; value?: string | number }) {
  return (
    <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="text-sm font-semibold text-slate-800 mt-1 break-words">{value || '—'}</div>
    </div>
  );
}

export default function EmployeeProfile() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [emp, setEmp] = useState<EmployeeData | null>(null);
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('Personal Info');
  const [loading, setLoading] = useState(true);
  const [previewDoc, setPreviewDoc] = useState<{ label: string; file: string } | null>(null);

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  useEffect(() => {
    let active = true;
    setLoading(true);
    const load = async () => {
      try {
        if (id) {
          const res = await fetch(`${baseUrl}/employees/${id}`);
          if (!res.ok) throw new Error('Not found');
          const data = await res.json();
          if (active) setEmp(data.employee);
        } else {
          const res = await fetch(`${baseUrl}/employees`);
          const data = await res.json();
          const first = Array.isArray(data?.employees) ? data.employees[0] : null;
          if (active) setEmp(first);
        }
      } catch {
        if (active) toast.error('Unable to load employee profile');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id, baseUrl]);

  const handleToggleStatus = async () => {
    if (!emp) return;
    const nextStatus = emp.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch(`${baseUrl}/employees/${emp.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setEmp({ ...emp, status: nextStatus });
      toast.success(`Employee marked ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!emp) return;
    if (!window.confirm(`Delete employee ${emp.name} (${emp.id})?`)) return;
    try {
      const res = await fetch(`${baseUrl}/employees/${emp.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success('Employee deleted');
      navigate('/employees');
    } catch {
      toast.error('Failed to delete employee');
    }
  };

  if (loading) {
    return <div className="p-8 text-sm text-slate-500">Loading employee profile...</div>;
  }

  if (!emp) {
    return (
      <div className="p-8 space-y-3">
        <div className="text-sm text-slate-600">No employee record found.</div>
        <button
          onClick={() => navigate('/employees')}
          className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold cursor-pointer"
        >
          Back to Employee List
        </button>
      </div>
    );
  }

  const p = emp.profile_data || {};
  const initials = emp.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6 pb-10">
      {/* 1. Profile Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            {typeof p.profilePhoto === 'string' && p.profilePhoto.startsWith('data:image/') ? (
              <img
                src={p.profilePhoto}
                alt={emp.name}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-rose-600 text-white font-bold text-xl flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-bold text-slate-900">{emp.name}</h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    emp.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {emp.status || 'Active'}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-0.5">
                {emp.id} · {emp.designation || '—'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {emp.department || '—'} · {String(p.branch || '—')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => navigate(`/add-employee?edit=${emp.id}`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              <Pencil size={14} /> Edit Profile
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
            >
              <Download size={14} /> Download PDF
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
            >
              <Printer size={14} /> Print
            </button>
            <button
              onClick={handleToggleStatus}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Power size={14} /> Change Status
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          <Field label="Joining Date" value={emp.joining_date ? String(emp.joining_date).slice(0, 10) : '—'} />
          <Field label="Employee Type" value={p.employeeType || 'Full Time'} />
          <Field label="Designation" value={emp.designation} />
          <Field label="Reporting Manager" value={p.reportingManager || '—'} />
        </div>
      </div>

      {/* 2. Profile Tabs + 3. Additional Profile Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  activeTab === tab
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'Personal Info' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Employee ID" value={emp.id} />
              <Field label="Employee Name" value={emp.name} />
              <Field label="Father Name" value={p.fatherName} />
              <Field label="Date of Birth" value={p.dob} />
              <Field label="Gender" value={p.gender} />
              <Field label="Marital Status" value={p.maritalStatus} />
              <Field label="Blood Group" value={p.bloodGroup} />
              <Field label="Aadhaar Number (Masked)" value={maskValue(p.aadhaarNumber, 4)} />
              <Field label="PAN Number (Masked)" value={maskValue(p.panNumber, 4)} />
              <Field label="Nationality" value={p.nationality || 'Indian'} />
            </div>
          )}

          {activeTab === 'Contact Info' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Mobile Number" value={p.mobile} />
              <Field label="Alternate Mobile" value={p.altMobile} />
              <Field label="Email Address" value={emp.email} />
              <Field label="Current Address" value={p.currentAddress} />
              <Field label="Permanent Address" value={p.permanentAddress} />
              <Field label="City" value={p.city} />
              <Field label="State" value={p.state} />
              <Field label="PIN Code" value={p.pinCode} />
            </div>
          )}

          {activeTab === 'Job Details' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Joining Date" value={emp.joining_date ? String(emp.joining_date).slice(0, 10) : '—'} />
              <Field label="Department" value={emp.department} />
              <Field label="Designation" value={emp.designation} />
              <Field label="Branch / Location" value={p.branch} />
              <Field label="Employee Type" value={p.employeeType} />
              <Field label="Reporting Manager" value={p.reportingManager} />
              <Field label="Employment Status" value={emp.status} />
              <Field label="Probation Period" value={p.probationPeriod} />
              <Field label="Work Shift" value={p.workShift} />
            </div>
          )}

          {activeTab === 'Salary Details' && (
            <div className="text-sm text-slate-600 p-4 rounded-xl bg-slate-50 border border-slate-100">
              Salary structure is managed in the <strong>Accounts Panel → Salary Structure</strong> for authorized finance users.
            </div>
          )}

          {activeTab === 'Bank Details' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Bank Name" value={p.bankName} />
              <Field label="Account Holder Name" value={p.accountHolderName} />
              <Field label="Account Number (Masked)" value={maskValue(p.accountNumber, 4)} />
              <Field label="IFSC Code" value={p.ifscCode} />
              <Field label="Branch Name" value={p.bankBranch} />
            </div>
          )}

          {activeTab === 'Documents' && (
            <div className="space-y-3">
              {[
                { label: 'Aadhaar Card', val: p.aadhaarDoc },
                { label: 'PAN Card', val: p.panDoc },
                { label: 'Resume', val: p.resumeDoc },
                { label: 'Education Certificate', val: p.educationDoc },
                { label: 'Experience Letter', val: p.experienceDoc },
                { label: 'Joining Letter', val: p.joiningLetterDoc },
                { label: 'Other Documents', val: p.otherDoc },
              ].map((doc) => (
                <div key={doc.label} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/70">
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{doc.label}</div>
                    <div className="text-xs text-slate-500">
                      {doc.val ? (String(doc.val).startsWith('data:') ? 'Uploaded' : doc.val) : 'Not uploaded'}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!doc.val) {
                          toast.error(`${doc.label} not uploaded yet`);
                          return;
                        }
                        setPreviewDoc({ label: doc.label, file: String(doc.val) });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <Eye size={13} /> View
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!doc.val) {
                          toast.error(`${doc.label} not uploaded yet`);
                          return;
                        }
                        const val = String(doc.val);
                        const a = document.createElement('a');
                        if (val.startsWith('data:')) {
                          const mime = val.match(/^data:([^;]+);/)?.[1] || 'application/octet-stream';
                          const extMap: Record<string, string> = {
                            'application/pdf': 'pdf',
                            'image/png': 'png',
                            'image/jpeg': 'jpg',
                            'image/jpg': 'jpg',
                            'image/webp': 'webp',
                            'text/plain': 'txt',
                            'application/msword': 'doc',
                            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
                          };
                          const ext = extMap[mime] || mime.split('/')[1] || 'bin';
                          const res = await fetch(val);
                          const blob = await res.blob();
                          const url = URL.createObjectURL(blob);
                          a.href = url;
                          a.download = `${doc.label.replace(/\s+/g, '_')}.${ext}`;
                          document.body.appendChild(a);
                          a.click();
                          a.remove();
                          URL.revokeObjectURL(url);
                        } else {
                          toast.error('Please re-upload this document to download the original file');
                          return;
                        }
                        toast.success(`Downloading ${doc.label}`);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Download size={13} /> Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Emergency Contact' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Contact Person Name" value={p.emergencyName} />
              <Field label="Relationship" value={p.emergencyRelation} />
              <Field label="Mobile Number" value={p.emergencyMobile} />
              <Field label="Address" value={p.emergencyAddress} />
            </div>
          )}

          {activeTab === 'Login & Access' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Username" value={p.username || emp.email} />
              <Field label="Password" value="••••••••" />
              <Field label="User Role" value={p.userRole || 'Employee'} />
              <Field label="Login Permission" value={p.loginPermission || 'Allowed'} />
              <Field label="Module Access" value={p.moduleAccess || 'Employee App'} />
            </div>
          )}

          {activeTab === 'Other Information' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Skills" value={p.skills} />
              <Field label="Qualification" value={p.qualification} />
              <Field label="Previous Company" value={p.previousCompany} />
              <Field label="Work Experience" value={p.workExperience} />
              <Field label="Notes / Remarks" value={p.remarks} />
            </div>
          )}
        </div>

        {/* Right Side: Additional Profile Actions */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2.5 h-fit">
          <h3 className="text-sm font-bold text-slate-900 mb-2">Profile Actions</h3>
          {[
            { label: 'Edit Employee', icon: Pencil, onClick: () => navigate(`/add-employee?edit=${emp.id}`) },
            { label: 'Upload New Document', icon: Upload, onClick: () => setActiveTab('Documents') },
            { label: 'Change Department', icon: Building2, onClick: () => setActiveTab('Job Details') },
            { label: 'Change Designation', icon: Briefcase, onClick: () => setActiveTab('Job Details') },
            { label: 'Change Reporting Manager', icon: UserCheck, onClick: () => setActiveTab('Job Details') },
            { label: 'Change Password', icon: KeyRound, onClick: () => setActiveTab('Login & Access') },
            {
              label: emp.status === 'Active' ? 'Deactivate Employee' : 'Activate Employee',
              icon: Power,
              onClick: handleToggleStatus,
            },
          ].map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                onClick={act.onClick}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border border-slate-200/80 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer text-left"
              >
                <Icon size={14} className="text-slate-500 shrink-0" />
                {act.label}
              </button>
            );
          })}
          <button
            onClick={handleDelete}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-xs font-semibold text-rose-700 cursor-pointer text-left"
          >
            <Trash2 size={14} className="shrink-0" />
            Delete Employee
          </button>
        </div>
      </div>

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">{previewDoc.label}</h3>
                <p className="text-xs text-slate-500">{emp.name} ({emp.id})</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center space-y-2 max-h-[65vh] overflow-auto">
              {previewDoc.file.startsWith('data:image/') ? (
                <img src={previewDoc.file} alt={previewDoc.label} className="max-h-[55vh] mx-auto rounded-lg object-contain" />
              ) : previewDoc.file.startsWith('data:application/pdf') ? (
                <iframe src={previewDoc.file} title={previewDoc.label} className="w-full h-[55vh] rounded-lg border-0" />
              ) : (
                <>
                  <div className="text-sm font-semibold text-slate-800">{previewDoc.file}</div>
                  <p className="text-xs text-slate-500">
                    Re-upload this document in Add Employee to enable full image/PDF preview.
                  </p>
                </>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
