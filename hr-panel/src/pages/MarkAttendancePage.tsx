import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Clock, RotateCcw, X } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

const attendanceTypes = [
  'Present',
  'Absent',
  'Half Day',
  'Paid Leave',
  'Unpaid Leave',
  'Work From Home',
  'Holiday',
  'Week Off',
  'On Duty',
];

function calcHours(checkIn: string, checkOut: string, breakMins: number): string {
  if (!checkIn || !checkOut) return '0h 0m';
  const [h1, m1] = checkIn.split(':').map(Number);
  const [h2, m2] = checkOut.split(':').map(Number);
  if (Number.isNaN(h1) || Number.isNaN(h2)) return '0h 0m';
  const diff = (h2 * 60 + m2) - (h1 * 60 + m1) - (Number.isFinite(breakMins) ? breakMins : 0);
  if (diff <= 0) return '0h 0m';
  return `${Math.floor(diff / 60)}h ${diff % 60}m`;
}

function getInitialForm() {
  return {
    attendanceId: '',
    employeeId: '',
    employeeName: '',
    department: '',
    designation: '',
    attendanceDate: new Date().toISOString().slice(0, 10),
    checkIn: '',
    checkOut: '',
    attendanceType: '',
    workMode: '',
    shiftName: '',
    breakDuration: 0,
    lateComing: '',
    earlyLeaving: '',
    reason: '',
    remarks: '',
    markedBy: '',
    approvalStatus: '',
  };
}

export default function MarkAttendancePage() {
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
      fetch(`${baseUrl}/account`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.data?.fullName) {
            setForm((prev) => ({ ...prev, markedBy: prev.markedBy || d.data.fullName }));
          }
        })
        .catch(() => { }),
      fetch(`${baseUrl}/employees`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.employees)) setEmployees(d.employees);
        })
        .catch(() => { }),
    ];

    if (editId) {
      promises.push(
        fetch(`${baseUrl}/attendance/records/${editId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const rec = d?.record;
          if (rec) {
            setForm((prev) => ({
              ...prev,
              ...(rec.details || {}),
              attendanceId: rec.id,
              employeeId: rec.employee_id || '',
              employeeName: rec.employee_name || '',
              department: rec.department || '',
              designation: rec.designation || '',
              attendanceDate: rec.attendance_date ? String(rec.attendance_date).slice(0, 10) : prev.attendanceDate,
              checkIn: rec.check_in || prev.checkIn,
              checkOut: rec.check_out || prev.checkOut,
              attendanceType: rec.attendance_type || prev.attendanceType,
              workMode: rec.work_mode || prev.workMode,
              approvalStatus: rec.approval_status || prev.approvalStatus,
            }));
          }
        })
        .catch(() => { })
      );
    }

    Promise.all(promises).finally(() => setLoading(false));
  }, [baseUrl, editId]);

  const setField = (key: string, value: string | number) => {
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
    }));
  };

  const totalHours = calcHours(form.checkIn, form.checkOut, Number(form.breakDuration));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/attendance/records/${editId}` : `${baseUrl}/attendance/records`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, totalHours }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save attendance');
        return;
      }
      toast.success(
        editId
          ? `Attendance ${editId} updated!`
          : `Attendance ${data?.record?.id || ''} marked!`
      );
      navigate('/attendance');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading attendance form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">

        <button type="button" onClick={() => navigate('/attendance')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Edit Attendance (${editId})` : 'Mark Manual Attendance'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Record or update employee daily attendance, shift hours, and approval status.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Attendance ID (Auto Generated)</label>
              <input type="text" readOnly value={form.attendanceId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Select Employee</label>
              <select value={form.employeeId} onChange={(e) => handleEmployeeSelect(e.target.value)} className={inputCls}>
                <option value="">Select Employee</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.id} — {e.name}
                  </option>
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
              <label className={labelCls}>Check-In Time</label>
              <input type="time" value={form.checkIn} onChange={(e) => setField('checkIn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Check-Out Time</label>
              <input type="time" value={form.checkOut} onChange={(e) => setField('checkOut', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Break Duration (Minutes)</label>
              <input type="number" min={0} value={form.breakDuration} onChange={(e) => setField('breakDuration', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Total Working Hours (Auto)</label>
              <input type="text" readOnly value={totalHours} className={`${inputCls} bg-emerald-50 text-emerald-700 font-bold`} />
            </div>
            <div>
              <label className={labelCls}>Attendance Type</label>
              <select value={form.attendanceType} onChange={(e) => setField('attendanceType', e.target.value)} className={inputCls}>
                {attendanceTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Work Mode</label>
              <select value={form.workMode} onChange={(e) => setField('workMode', e.target.value)} className={inputCls}>
                <option>Office</option>
                <option>Work From Home</option>
                <option>Remote</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Shift Name</label>
              <input type="text" value={form.shiftName} onChange={(e) => setField('shiftName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Late Coming</label>
              <select value={form.lateComing} onChange={(e) => setField('lateComing', e.target.value)} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Early Leaving</label>
              <select value={form.earlyLeaving} onChange={(e) => setField('earlyLeaving', e.target.value)} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Marked By (HR/Admin Name)</label>
              <input type="text" value={form.markedBy} onChange={(e) => setField('markedBy', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Approval Status</label>
              <select value={form.approvalStatus} onChange={(e) => setField('approvalStatus', e.target.value)} className={inputCls}>
                <option>Pending</option><option>Approved</option><option>Rejected</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Attendance Reason</label>
              <input type="text" value={form.reason} onChange={(e) => setField('reason', e.target.value)} placeholder="e.g. Missed biometric punch" className={inputCls} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Remarks</label>
              <input type="text" value={form.remarks} onChange={(e) => setField('remarks', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            <Clock size={16} />
            {submitting ? 'Saving...' : editId ? 'Update Attendance' : 'Mark Attendance'}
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
            onClick={() => navigate('/attendance')}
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
