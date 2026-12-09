import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeItem {
  id: string;
  name: string;
  department: string;
}

export default function LogLeavePage() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<string[]>(['Casual Leave', 'Sick Leave', 'Earned Leave', 'Unpaid Leave']);
  const [employeeId, setEmployeeId] = useState('');
  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [fromDate, setFromDate] = useState(new Date().toISOString().slice(0, 10));
  const [toDate, setToDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [remarks, setRemarks] = useState('');
  const [attachment, setAttachment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/employees`, { headers }),
      fetch(`${baseUrl}/leaves/policies`, { headers }),
    ])
      .then(async ([eRes, pRes]) => {
        if (eRes.ok) {
          const ed = await eRes.json();
          setEmployees(ed.employees || []);
        }
        if (pRes.ok) {
          const pd = await pRes.json();
          const types = Array.from(new Set((pd.policies || []).map((p: any) => p.leave_type).filter(Boolean))) as string[];
          if (types.length > 0) {
            setLeaveTypes(types);
            setLeaveType(types[0]);
          }
        }
      })
      .catch(() => toast.error('Failed to load form data'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const totalDays = useMemo(() => {
    if (!fromDate || !toDate) return 1;
    const diff = Math.ceil((new Date(toDate).getTime() - new Date(fromDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 1;
  }, [fromDate, toDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.id === employeeId);
    if (!emp || !reason.trim()) {
      toast.error('Employee and Leave Reason are required');
      return;
    }
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/leaves`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          employeeId: emp.id,
          employeeName: emp.name,
          department: emp.department,
          leaveType,
          fromDate,
          toDate,
          totalDays,
          reason: reason.trim(),
          remarks,
          attachment,
          approvalStatus: 'Pending HR Approval',
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d?.error || d?.message || 'Failed to log leave');
        return;
      }
      toast.success('Leave logged and sent for HR approval');
      navigate('/team-leaves');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading leave form...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/team-leaves')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Log Leave (Manager)</h1>
          <p className="text-sm text-slate-500">Record an emergency or authorized leave for a team member (sent to HR for final posting).</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 text-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Employee *</label>
            <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="">-- Select Team Member --</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.id} – {e.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Leave Type</label>
            <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              {leaveTypes.map((lt) => <option key={lt} value={lt}>{lt}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">From Date *</label>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">To Date *</label>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Total Days (Auto)</label>
            <input value={totalDays} readOnly className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Attachment (Optional)</label>
            <input type="file" onChange={(e) => setAttachment(e.target.files?.[0]?.name || '')} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Leave Reason *</label>
            <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for leave..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Manager Remarks (Optional)</label>
            <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional note for HR..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
          <button type="button" onClick={() => navigate('/team-leaves')} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
            Submit Leave Log
          </button>
        </div>
      </form>
    </div>
  );
}
