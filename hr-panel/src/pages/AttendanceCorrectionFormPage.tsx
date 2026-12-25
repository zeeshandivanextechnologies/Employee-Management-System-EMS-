import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, FileWarning, RotateCcw, X } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

function getInitialForm() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    correctionId: '',
    employeeId: '',
    employeeName: '',
    department: '',
    designation: '',
    attendanceDate: today,
    originalCheckIn: '',
    correctedCheckIn: '',
    originalCheckOut: '',
    correctedCheckOut: '',
    originalStatus: '',
    requestedStatus: '',
    correctionType: '',
    reason: '',
    supportingDoc: '',
    requestDate: today,
    requestedBy: '',
    approvalStatus: '',
    approvedBy: '',
    approvalDate: '',
    hrRemarks: '',
  };
}

export default function AttendanceCorrectionFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<{ id: string; name: string; department?: string; designation?: string }[]>([]);
  const [form, setForm] = useState(getInitialForm);

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    const promises: Promise<any>[] = [
      fetch(`${baseUrl}/employees`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.employees)) setEmployees(d.employees);
        })
        .catch(() => { }),
    ];

    if (editId) {
      promises.push(
        fetch(`${baseUrl}/attendance/corrections/${editId}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            const c = d?.correction;
            if (c) {
              setForm((prev) => ({
                ...prev,
                ...(c.details || {}),
                correctionId: c.id,
                employeeId: c.employee_id || '',
                employeeName: c.employee_name || '',
                department: c.department || '',
                designation: c.designation || '',
                attendanceDate: c.attendance_date ? String(c.attendance_date).slice(0, 10) : prev.attendanceDate,
                originalCheckIn: c.original_check_in || prev.originalCheckIn,
                correctedCheckIn: c.corrected_check_in || prev.correctedCheckIn,
                originalCheckOut: c.original_check_out || prev.originalCheckOut,
                correctedCheckOut: c.corrected_check_out || prev.correctedCheckOut,
                correctionType: c.correction_type || prev.correctionType,
                reason: c.reason || '',
                approvalStatus: c.approval_status || prev.approvalStatus,
              }));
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

  const handleEmployeeSelect = (empId: string) => {
    const emp = employees.find((e) => e.id === empId);
    if (!emp) {
      setField('employeeId', empId);
      return;
    }
    setForm((prev) => ({
      ...prev,
      employeeId: emp.id,
      employeeName: emp.name,
      department: emp.department || '',
      designation: emp.designation || '',
      requestedBy: prev.requestedBy || emp.name,
    }));
  };

  const handleFile = (file?: File) => {
    if (!file) {
      setField('supportingDoc', '');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setField('supportingDoc', reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/attendance/corrections/${editId}` : `${baseUrl}/attendance/corrections`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save correction');
        return;
      }
      toast.success(
        editId
          ? `Correction ${editId} updated!`
          : `Correction ${data?.correction?.id || ''} submitted!`
      );
      navigate('/attendance-corrections');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading correction form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/attendance-corrections')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Edit Correction (${editId})` : 'Attendance Correction Request'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Submit or update missed punch, check-in/out, or status correction details.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Correction Request ID</label>
              <input type="text" readOnly value={form.correctionId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Select Employee</label>
              <select value={form.employeeId} onChange={(e) => handleEmployeeSelect(e.target.value)} className={inputCls}>
                <option value="">Select Employee</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.id} — {e.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Employee Name *</label>
              <input type="text" required value={form.employeeName} onChange={(e) => setField('employeeName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <input type="text" value={form.department} onChange={(e) => setField('department', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Designation</label>
              <input type="text" value={form.designation} onChange={(e) => setField('designation', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Attendance Date *</label>
              <input type="date" required value={form.attendanceDate} onChange={(e) => setField('attendanceDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Original Check-In Time</label>
              <input type="time" value={form.originalCheckIn} onChange={(e) => setField('originalCheckIn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Corrected Check-In Time</label>
              <input type="time" value={form.correctedCheckIn} onChange={(e) => setField('correctedCheckIn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Original Check-Out Time</label>
              <input type="time" value={form.originalCheckOut} onChange={(e) => setField('originalCheckOut', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Corrected Check-Out Time</label>
              <input type="time" value={form.correctedCheckOut} onChange={(e) => setField('correctedCheckOut', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Original Attendance Status</label>
              <input type="text" value={form.originalStatus} onChange={(e) => setField('originalStatus', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Requested Attendance Status</label>
              <input type="text" value={form.requestedStatus} onChange={(e) => setField('requestedStatus', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Correction Type</label>
              <select value={form.correctionType} onChange={(e) => setField('correctionType', e.target.value)} className={inputCls}>
                <option>Check-In</option>
                <option>Check-Out</option>
                <option>Full Day</option>
                <option>Status Correction</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Request Date</label>
              <input type="date" value={form.requestDate} onChange={(e) => setField('requestDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Requested By</label>
              <input type="text" value={form.requestedBy} onChange={(e) => setField('requestedBy', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Approval Status</label>
              <select value={form.approvalStatus} onChange={(e) => setField('approvalStatus', e.target.value)} className={inputCls}>
                <option>Pending</option>
                <option>Approved</option>
                <option>Rejected</option>
                <option>Resubmitted</option>
                <option>Cancelled</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Approved / Rejected By</label>
              <input type="text" value={form.approvedBy} onChange={(e) => setField('approvedBy', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Approval Date</label>
              <input type="date" value={form.approvalDate} onChange={(e) => setField('approvalDate', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Reason for Correction</label>
              <input type="text" value={form.reason} onChange={(e) => setField('reason', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Supporting Document (Optional)</label>
              <input type="file" onChange={(e) => handleFile(e.target.files?.[0])} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>HR Remarks</label>
              <input type="text" value={form.hrRemarks} onChange={(e) => setField('hrRemarks', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            <FileWarning size={16} />
            {submitting ? 'Saving...' : editId ? 'Update Correction' : 'Submit'}
          </button>
          <button
            type="button"
            onClick={() => setForm(getInitialForm())}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw size={16} />
            Reset
          </button>
          <button
            type="button"
            onClick={() => navigate('/attendance-corrections')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
          >
            <X size={16} />
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
