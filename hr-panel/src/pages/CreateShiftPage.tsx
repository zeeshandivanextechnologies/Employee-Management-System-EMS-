import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Clock, RotateCcw, UserPlus, X, ArrowLeft } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

function calcShiftHours(start: string, end: string, bStart: string, bEnd: string): string {
  const toMins = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return Number.isNaN(h) || Number.isNaN(m) ? 0 : h * 60 + m;
  };
  if (!start || !end) return '0h 0m';
  let total = toMins(end) - toMins(start);
  if (total < 0) total += 24 * 60;
  if (bStart && bEnd) {
    let brk = toMins(bEnd) - toMins(bStart);
    if (brk < 0) brk += 24 * 60;
    total -= brk;
  }
  if (total <= 0) return '0h 0m';
  return `${Math.floor(total / 60)}h ${total % 60}m`;
}

function getInitialForm() {
  return {
    shiftId: '',
    shiftName: '',
    shiftCode: '',
    shiftType: '',
    department: '',
    designation: '',
    startTime: '',
    endTime: '',
    breakStart: '',
    breakEnd: '',
    graceMinutes: 0,
    lateEntryAllowed: '',
    earlyExitAllowed: '',
    weeklyOff: '',
    applicableFrom: '',
    applicableTo: '',
    description: '',
    status: '',
  };
}

export default function CreateShiftPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<string[]>([]);
  const [employees, setEmployees] = useState<{ id: string; name: string; department?: string; designation?: string }[]>([]);
  const [form, setForm] = useState(getInitialForm);
  const [assign, setAssign] = useState({
    employeeId: '',
    employeeName: '',
    department: '',
    designation: '',
    startDate: '',
    endDate: '',
    effectiveFrom: '',
    reportingManager: '',
    status: 'Active',
  });

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    const promises: Promise<any>[] = [
      fetch(`${baseUrl}/employees/meta`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.departments)) setDepartments(d.departments);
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
        fetch(`${baseUrl}/shifts/${editId}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            const s = d?.shift;
            if (s) {
              setForm((prev) => ({
                ...prev,
                ...(s.details || {}),
                shiftId: s.id,
                shiftName: s.shift_name || '',
                shiftType: s.shift_type || prev.shiftType,
                department: s.department || prev.department,
                startTime: s.start_time || prev.startTime,
                endTime: s.end_time || prev.endTime,
                breakStart: s.break_start || prev.breakStart,
                breakEnd: s.break_end || prev.breakEnd,
                graceMinutes: s.grace_minutes ?? prev.graceMinutes,
              weeklyOff: s.weekly_off || prev.weeklyOff,
              status: s.status || prev.status,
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

  const totalHours = calcShiftHours(form.startTime, form.endTime, form.breakStart, form.breakEnd);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/shifts/${editId}` : `${baseUrl}/shifts`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, totalHours }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save shift');
        return;
      }
      toast.success(
        editId
          ? `Shift ${editId} updated!`
          : `Shift ${data?.shift?.id || ''} created!`
      );
      navigate('/shifts');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignShift = async () => {
    if (!assign.employeeName || !form.shiftName) {
      toast.error('Please select an employee and enter Shift Name');
      return;
    }
    try {
      const res = await fetch(`${baseUrl}/shifts/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...assign, shiftName: form.shiftName }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to assign shift');
        return;
      }
      toast.success(`Shift assigned to ${assign.employeeName} (${data?.assignment?.id || ''})`);
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return <PageLoader text="Loading shift form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/shifts')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Edit Shift (${editId})` : 'Create Shift'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure shift timings, break rules, and assign shifts to employees.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        {/* 1. Create Shift Form */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Shift Configuration</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Shift ID (Auto Generated)</label>
              <input type="text" readOnly value={form.shiftId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Shift Name *</label>
              <input type="text" required value={form.shiftName} onChange={(e) => setField('shiftName', e.target.value)} placeholder="e.g. General Shift" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Shift Code</label>
              <input type="text" value={form.shiftCode} onChange={(e) => setField('shiftCode', e.target.value)} placeholder="e.g. GEN-01" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Shift Type</label>
              <select value={form.shiftType} onChange={(e) => setField('shiftType', e.target.value)} className={inputCls}>
                <option>General</option><option>Morning</option><option>Evening</option><option>Night</option><option>Rotational</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <select value={form.department} onChange={(e) => setField('department', e.target.value)} className={inputCls}>
                <option>All Departments</option>
                {departments.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Designation</label>
              <input type="text" value={form.designation} onChange={(e) => setField('designation', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Shift Start Time *</label>
              <input type="time" required value={form.startTime} onChange={(e) => setField('startTime', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Shift End Time *</label>
              <input type="time" required value={form.endTime} onChange={(e) => setField('endTime', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Break Start Time</label>
              <input type="time" value={form.breakStart} onChange={(e) => setField('breakStart', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Break End Time</label>
              <input type="time" value={form.breakEnd} onChange={(e) => setField('breakEnd', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Total Working Hours (Auto)</label>
              <input type="text" readOnly value={totalHours} className={`${inputCls} bg-emerald-50 text-emerald-700 font-bold`} />
            </div>
            <div>
              <label className={labelCls}>Grace Period (Minutes)</label>
              <input type="number" min={0} value={form.graceMinutes} onChange={(e) => setField('graceMinutes', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Late Entry Allowed</label>
              <select value={form.lateEntryAllowed} onChange={(e) => setField('lateEntryAllowed', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Early Exit Allowed</label>
              <select value={form.earlyExitAllowed} onChange={(e) => setField('earlyExitAllowed', e.target.value)} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Weekly Off Days</label>
              <select value={form.weeklyOff} onChange={(e) => setField('weeklyOff', e.target.value)} className={inputCls}>
                <option>Sunday</option><option>Saturday &amp; Sunday</option><option>Saturday</option><option>Other</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Applicable From Date</label>
              <input type="date" value={form.applicableFrom} onChange={(e) => setField('applicableFrom', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Applicable To Date</label>
              <input type="date" value={form.applicableTo} onChange={(e) => setField('applicableTo', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Shift Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Active</option><option>Inactive</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Shift Description</label>
              <input type="text" value={form.description} onChange={(e) => setField('description', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 2. Assign Shift to Employee */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">2. Assign Shift to Employee (Optional)</h2>
            <button
              type="button"
              onClick={handleAssignShift}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              <UserPlus size={14} /> Assign Shift
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Select Employee</label>
              <select
                value={assign.employeeId}
                onChange={(e) => {
                  const emp = employees.find((x) => x.id === e.target.value);
                  setAssign((prev) => ({
                    ...prev,
                    employeeId: e.target.value,
                    employeeName: emp?.name || '',
                    department: emp?.department || '',
                    designation: emp?.designation || '',
                  }));
                }}
                className={inputCls}
              >
                <option value="">Select Employee</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.id} — {e.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Effective From Date</label>
              <input type="date" value={assign.effectiveFrom} onChange={(e) => setAssign({ ...assign, effectiveFrom: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Reporting Manager</label>
              <input type="text" value={assign.reportingManager} onChange={(e) => setAssign({ ...assign, reportingManager: e.target.value })} className={inputCls} />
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
            {submitting ? 'Saving...' : editId ? 'Update Shift' : 'Save Shift'}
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
            onClick={() => navigate('/shifts')}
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
