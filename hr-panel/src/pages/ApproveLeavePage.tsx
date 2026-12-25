import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, CalendarCheck2, X } from 'lucide-react';
import { API_BASE } from "../services/api";
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

function calcDays(from: string, to: string): number {
  if (!from || !to) return 1;
  const d1 = new Date(from).getTime();
  const d2 = new Date(to).getTime();
  if (Number.isNaN(d1) || Number.isNaN(d2) || d2 < d1) return 1;
  return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
}

export default function ApproveLeavePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<{ id: string; name: string; department?: string; designation?: string }[]>([]);

  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    approvalId: '',
    leaveRequestId: '',
    employeeId: '',
    employeeName: '',
    department: '',
    designation: '',
    leaveType: '',
    fromDate: today,
    toDate: today,
    reason: '',
    availableBalance: '',
    requestedDate: today,
    reportingManager: '',
    approvalStatus: '',
    approvedBy: '',
    approvalDate: today,
    remarks: '',
  });

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    const promises: Promise<any>[] = [
      fetch(`${baseUrl}/account`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.data?.fullName) {
            setForm((prev) => ({ ...prev, approvedBy: prev.approvedBy || d.data.fullName }));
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
        fetch(`${baseUrl}/leaves/${editId}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            const lv = d?.leave;
            if (lv) {
              setForm((prev) => ({
                ...prev,
                ...(lv.details || {}),
                approvalId: lv.id,
                leaveRequestId: lv.id,
                employeeId: lv.employee_code || '',
                employeeName: lv.employee_name || '',
                department: lv.department || '',
                designation: lv.designation || '',
                leaveType: lv.leave_type || prev.leaveType,
                fromDate: lv.from_date ? String(lv.from_date).slice(0, 10) : prev.fromDate,
                toDate: lv.to_date ? String(lv.to_date).slice(0, 10) : prev.toDate,
                reason: lv.reason || '',
                approvalStatus: lv.status || prev.approvalStatus,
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
    }));
  };

  const totalDays = calcDays(form.fromDate, form.toDate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/leaves/${editId}` : `${baseUrl}/leaves`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, totalDays }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save leave request');
        return;
      }
      toast.success(
        editId
          ? `Leave ${editId} updated!`
          : `Leave ${data?.leave?.id || ''} saved!`
      );
      navigate('/leave-requests');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading leave approval form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/leave-requests')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Leave Approval (${editId})` : 'Approve Leave'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Create or approve employee leave requests and update leave balance.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Leave Approval ID</label>
              <input type="text" readOnly value={form.approvalId} className={`${inputCls} bg-slate-50 text-slate-500`} />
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
              <label className={labelCls}>Leave Type</label>
              <select value={form.leaveType} onChange={(e) => setField('leaveType', e.target.value)} className={inputCls}>
                <option>Casual Leave</option>
                <option>Sick Leave</option>
                <option>Earned Leave</option>
                <option>Unpaid Leave</option>
                <option>Compensatory Off</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Leave From Date *</label>
              <input type="date" required value={form.fromDate} onChange={(e) => setField('fromDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Leave To Date *</label>
              <input type="date" required value={form.toDate} onChange={(e) => setField('toDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Total Leave Days (Auto)</label>
              <input type="text" readOnly value={`${totalDays} Day(s)`} className={`${inputCls} bg-emerald-50 text-emerald-700 font-bold`} />
            </div>
            <div>
              <label className={labelCls}>Available Leave Balance</label>
              <input type="text" value={form.availableBalance} onChange={(e) => setField('availableBalance', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Requested Date</label>
              <input type="date" value={form.requestedDate} onChange={(e) => setField('requestedDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Reporting Manager Name</label>
              <input type="text" value={form.reportingManager} onChange={(e) => setField('reportingManager', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Approval Status</label>
              <select value={form.approvalStatus} onChange={(e) => setField('approvalStatus', e.target.value)} className={inputCls}>
                <option>Pending</option>
                <option>Approved</option>
                <option>Rejected</option>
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
            <div className="sm:col-span-2">
              <label className={labelCls}>Leave Reason</label>
              <input type="text" value={form.reason} onChange={(e) => setField('reason', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Approval Remarks</label>
              <input type="text" value={form.remarks} onChange={(e) => setField('remarks', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            <CalendarCheck2 size={16} />
            {submitting ? 'Saving...' : editId ? 'Update Leave' : 'Submit'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/leave-requests')}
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
