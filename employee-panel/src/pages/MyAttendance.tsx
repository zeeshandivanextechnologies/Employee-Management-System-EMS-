import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Clock, LogIn, LogOut, Calendar, Pencil, X, Loader2 } from 'lucide-react';

interface AttendanceRecord {
  id: string;
  attendance_date: string;
  check_in: string;
  check_out: string;
  attendance_type: string;
  work_mode: string;
  total_hours: string;
  approval_status: string;
}

interface CorrectionRow {
  id: string;
  requestCode: string;
  requestDate: string;
  attendanceDate: string;
  attendanceStatus: string;
  currentCheckIn: string;
  correctCheckIn: string;
  currentCheckOut: string;
  correctCheckOut: string;
  correctionType: string;
  reason: string;
  status: string;
  hrRemarks: string;
}

const CORRECTION_TYPES = [
  'Missing Check-in',
  'Missing Check-out',
  'Incorrect Check-in',
  'Incorrect Check-out',
  'Full Day Attendance',
  'Half Day Correction',
];

const ATTENDANCE_STATUSES = ['Present', 'Absent', 'Half Day', 'Leave', 'Holiday', 'Weekly Off'];

export default function MyAttendance() {
  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeId = stored.employeeCode || 'EMP001';
  const employeeName = stored.fullName || 'Employee';
  const department = stored.department || '—';
  const designation = stored.designation || '—';
  const [avatarUrl, setAvatarUrl] = useState<string>(
    stored.avatarUrl ||
    stored.profileData?.profilePhoto ||
    stored.profileData?.avatarUrl ||
    stored.profilePhoto ||
    stored.avatar ||
    ''
  );

  const [shiftTiming, setShiftTiming] = useState<string>('');

  useEffect(() => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
    fetch(`${baseUrl}/account/employee-profile?employeeCode=${encodeURIComponent(employeeId)}`)
      .then((r) => r.json())
      .then((res) => {
        const u = res?.user || res?.data || res || {};
        const photo =
          u.avatarUrl ||
          u.profileData?.profilePhoto ||
          u.profileData?.avatarUrl ||
          u.profilePhoto ||
          u.avatar ||
          '';
        if (photo) setAvatarUrl(photo);
      })
      .catch(() => { });

    fetch(`${baseUrl}/shifts/my-shift?employeeId=${encodeURIComponent(employeeId)}`)
      .then((r) => r.json())
      .then((res) => {
        const s = res?.data || res?.shift || res || {};
        const start = s.start_time || s.startTime || '';
        const end = s.end_time || s.endTime || '';
        if (start && end) {
          const fmt = (t: string) => {
            const [hh, mm] = String(t).split(':');
            const h = Number(hh);
            if (Number.isNaN(h)) return t;
            const ampm = h >= 12 ? 'PM' : 'AM';
            const h12 = h % 12 || 12;
            return `${String(h12).padStart(2, '0')}:${(mm || '00').slice(0, 2)} ${ampm}`;
          };
          setShiftTiming(`${fmt(start)} - ${fmt(end)}`);
        } else if (s.shift_name || s.shiftName) {
          setShiftTiming(s.shift_name || s.shiftName);
        }
      })
      .catch(() => { });
  }, [employeeId]);
  const initials =
    employeeName
      .split(' ')
      .map((w: string) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'EM';

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [corrections, setCorrections] = useState<CorrectionRow[]>([]);
  const [summary, setSummary] = useState({
    totalWorkingDays: 0,
    presentDays: 0,
    absentDays: 0,
    halfDays: 0,
    leaveDays: 0,
    holidays: 0,
    weeklyOffs: 0,
  });
  const [loading, setLoading] = useState(true);
  const [workMode, setWorkMode] = useState<'Office' | 'Work From Home'>('Office');
  const [marking, setMarking] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attendanceStatus, setAttendanceStatus] = useState('Present');
  const [currentCheckIn, setCurrentCheckIn] = useState('');
  const [correctCheckIn, setCorrectCheckIn] = useState('09:30');
  const [currentCheckOut, setCurrentCheckOut] = useState('');
  const [correctCheckOut, setCorrectCheckOut] = useState('18:30');
  const [correctionType, setCorrectionType] = useState('Missing Check-in');
  const [reason, setReason] = useState('');
  const [supportingDoc, setSupportingDoc] = useState('');
  const [docName, setDocName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/attendance/my-records?employeeId=${encodeURIComponent(employeeId)}`).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`${baseUrl}/attendance/my-corrections?employeeId=${encodeURIComponent(employeeId)}`).then((r) =>
        r.ok ? r.json() : null
      ),
    ])
      .then(([recRes, corrRes]) => {
        if (recRes?.success) {
          setRecords(recRes.records || []);
          if (recRes.summary) setSummary(recRes.summary);
        }
        if (corrRes?.success) {
          setCorrections(corrRes.data || []);
        }
      })
      .catch(() => toast.error('Failed to load attendance'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [employeeId]);

  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayRec = records.find((r) => r.attendance_date === todayStr);

  const handleCheckIn = async () => {
    setMarking(true);
    try {
      const res = await fetch(`${baseUrl}/attendance/my-check-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId, employeeName, department, designation, workMode }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Check-in failed');
      toast.success(`Checked in at ${data.checkIn}`);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Check-in failed');
    } finally {
      setMarking(false);
    }
  };

  const handleCheckOut = async () => {
    setMarking(true);
    try {
      const res = await fetch(`${baseUrl}/attendance/my-check-out`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Check-out failed');
      toast.success(`Checked out at ${data.checkOut}`);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Check-out failed');
    } finally {
      setMarking(false);
    }
  };

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendanceDate || !correctionType) {
      toast.error('Attendance Date and Correction Type are required');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/attendance/my-corrections`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId,
          employeeName,
          department,
          designation,
          attendanceDate,
          attendanceStatus,
          currentCheckIn,
          correctCheckIn,
          currentCheckOut,
          correctCheckOut,
          correctionType,
          reason: reason.trim(),
          supportingDoc,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed');
      toast.success('Correction request submitted');
      setModalOpen(false);
      setReason('');
      setSupportingDoc('');
      setDocName('');
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit correction');
    } finally {
      setSubmitting(false);
    }
  };

  const getDayName = (dateStr: string) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-16 flex flex-col items-center justify-center gap-3 min-h-[320px]">
        <div className="h-9 w-9 rounded-full border-[3px] border-sky-100 border-t-sky-600 animate-spin" />
        <p className="text-sm font-medium text-slate-600">Loading attendance...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Attendance</h1>
          <p className="text-sm text-slate-500 mt-1">
            Daily check-in, check-out, working hours, monthly summary, and correction requests.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Pencil size={15} />
          Request Correction
        </button>
      </div>

      {/* Today's Attendance & Mark Attendance */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={employeeName}
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0 mt-1"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-sky-600 text-white font-bold flex items-center justify-center text-sm shrink-0 mt-1">
              {initials}
            </div>
          )}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-600">
              <Clock size={14} /> Today&apos;s Attendance ({todayStr})
            </div>
            <div className="text-lg font-bold text-slate-900">
              {employeeName} <span className="text-sm font-medium text-slate-400">({employeeId} • {department})</span>
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
              <span>Status: <strong className="text-slate-900">{todayRec?.attendance_type || 'Not Marked'}</strong></span>
              {shiftTiming ? (
                <span>Shift: <strong className="text-sky-700">{shiftTiming}</strong></span>
              ) : null}
              <span>Check-in: <strong className="text-slate-900">{todayRec?.check_in || '—'}</strong></span>
              <span>Check-out: <strong className="text-slate-900">{todayRec?.check_out || '—'}</strong></span>
              <span>Hours: <strong className="text-slate-900">{todayRec?.total_hours || '—'}</strong></span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value as 'Office' | 'Work From Home')}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="Office">Office</option>
            <option value="Work From Home">Work From Home</option>
          </select>
          <button
            onClick={handleCheckIn}
            disabled={marking || Boolean(todayRec?.check_in)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            <LogIn size={15} /> Check In
          </button>
          <button
            onClick={handleCheckOut}
            disabled={marking || !todayRec?.check_in || Boolean(todayRec?.check_out)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
          >
            <LogOut size={15} /> Check Out
          </button>
        </div>
      </div>

      {/* Monthly Attendance Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Total Days', val: summary.totalWorkingDays },
          { label: 'Present', val: summary.presentDays },
          { label: 'Absent', val: summary.absentDays },
          { label: 'Half Days', val: summary.halfDays },
          { label: 'Leaves', val: summary.leaveDays },
          { label: 'Holidays', val: summary.holidays },
          { label: 'Weekly Offs', val: summary.weeklyOffs },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200/80 p-4 text-center">
            <div className="text-xs font-semibold text-slate-400 uppercase">{s.label}</div>
            <div className="mt-1 text-xl font-bold text-slate-900">{s.val}</div>
          </div>
        ))}
      </div>

      {/* Attendance History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <Calendar size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Attendance History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Day</th>
                <th className="py-3 px-4">Check-in</th>
                <th className="py-3 px-4">Check-out</th>
                <th className="py-3 px-4">Working Hours</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="h-8 w-8 rounded-full border-[3px] border-sky-100 border-t-sky-600 animate-spin" />
                      <p className="text-sm font-medium text-slate-600">Loading attendance...</p>
                    </div>
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">No attendance records found.</td>
                </tr>
              ) : (
                records.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.attendance_date}</td>
                    <td className="py-3 px-4 text-slate-600">{getDayName(r.attendance_date)}</td>
                    <td className="py-3 px-4 text-slate-600">{r.check_in || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{r.check_out || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{r.total_hours || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{r.work_mode || 'Office'}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                        {r.attendance_type}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attendance Regularization / Correction Requests */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">Attendance Correction Requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Attendance Date</th>
                <th className="py-3 px-4">Correction Type</th>
                <th className="py-3 px-4">Correct In / Out</th>
                <th className="py-3 px-4">HR Remarks</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {corrections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No correction requests submitted yet.
                  </td>
                </tr>
              ) : (
                corrections.map((c, idx) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{c.requestCode}</td>
                    <td className="py-3 px-4 text-slate-600">{c.attendanceDate}</td>
                    <td className="py-3 px-4 text-slate-700">{c.correctionType}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {c.correctCheckIn || '—'} / {c.correctCheckOut || '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{c.hrRemarks || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : c.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Correction Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Request Attendance Correction</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmitCorrection} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                <div><span className="text-slate-400 block">Employee ID</span><span className="font-semibold text-slate-800">{employeeId}</span></div>
                <div><span className="text-slate-400 block">Employee Name</span><span className="font-semibold text-slate-800">{employeeName}</span></div>
                <div><span className="text-slate-400 block">Department</span><span className="font-semibold text-slate-800">{department}</span></div>
                <div><span className="text-slate-400 block">Designation</span><span className="font-semibold text-slate-800">{designation}</span></div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Attendance Date *</label>
                  <input type="date" required value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Attendance Status</label>
                  <select value={attendanceStatus} onChange={(e) => setAttendanceStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                    {ATTENDANCE_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Current Check-in</label>
                  <input type="time" value={currentCheckIn} onChange={(e) => setCurrentCheckIn(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Correct Check-in</label>
                  <input type="time" value={correctCheckIn} onChange={(e) => setCorrectCheckIn(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Current Check-out</label>
                  <input type="time" value={currentCheckOut} onChange={(e) => setCurrentCheckOut(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Correct Check-out</label>
                  <input type="time" value={correctCheckOut} onChange={(e) => setCorrectCheckOut(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Correction Type *</label>
                <select value={correctionType} onChange={(e) => setCorrectionType(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                  {CORRECTION_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Reason for Correction</label>
                <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explain why correction is needed..." className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Supporting Document (Optional)</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setDocName(file.name);
                    const reader = new FileReader();
                    reader.onload = () => setSupportingDoc(String(reader.result || ''));
                    reader.readAsDataURL(file);
                  }}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700"
                />
                {docName && <div className="text-[11px] text-emerald-600 mt-1">Selected: {docName}</div>}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50">
                  {submitting ? 'Submitting...' : 'Submit Correction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
