import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

const REASONS = [
  'Better Opportunity',
  'Higher Studies',
  'Relocation',
  'Personal / Health',
  'Role / Compensation',
  'Other',
];

const STATUSES = [
  'Pending Approval',
  'Exit In Progress',
  'Clearance Pending',
  'Completed',
  'Withdrawn',
];

interface EmployeeOption {
  id: string;
  employee_id?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  department?: string;
  designation?: string;
}

export default function ProcessResignationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [loading, setLoading] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);

  const [resignationCode, setResignationCode] = useState(() => `RES-${Date.now().toString().slice(-6)}`);
  const [employeeId, setEmployeeId] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [resignationDate, setResignationDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [noticePeriodDays, setNoticePeriodDays] = useState(60);
  const [lastWorkingDay, setLastWorkingDay] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 60);
    return d.toISOString().slice(0, 10);
  });
  const [reason, setReason] = useState('Better Opportunity');
  const [handoverTo, setHandoverTo] = useState('');
  const [status, setStatus] = useState('Pending Approval');

  const [gitAccessRevoked, setGitAccessRevoked] = useState('Pending');
  const [cloudVpnRevoked, setCloudVpnRevoked] = useState('Pending');
  const [assetsReturned, setAssetsReturned] = useState('Pending');
  const [fnfStatus, setFnfStatus] = useState('Pending');
  const [exitNotes, setExitNotes] = useState('');

  useEffect(() => {
    fetch(`${baseUrl}/employees`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const list = res?.data || res?.employees || [];
        if (Array.isArray(list)) setEmployees(list);
      })
      .catch(() => { });
  }, [baseUrl]);

  useEffect(() => {
    if (!editId) return;
    setLoading(true);
    fetch(`${baseUrl}/resignations/${encodeURIComponent(editId)}`)
      .then((r) => r.json())
      .then((res) => {
        if (!res?.success || !res?.data) {
          toast.error(res?.message || 'Resignation request not found');
          return;
        }
        const d = res.data;
        setResignationCode(d.resignationCode || editId);
        setEmployeeId(d.employeeId || '');
        setEmployeeName(d.employeeName || '');
        setDepartment(d.department || '');
        setDesignation(d.designation || '');
        setResignationDate(d.resignationDate || '');
        setNoticePeriodDays(Number(d.noticePeriodDays || 60));
        setLastWorkingDay(d.lastWorkingDay || '');
        setReason(d.reason || 'Better Opportunity');
        setHandoverTo(d.handoverTo || '');
        setStatus(d.status || 'Pending Approval');
        setGitAccessRevoked(d.details?.gitAccessRevoked || 'Pending');
        setCloudVpnRevoked(d.details?.cloudVpnRevoked || 'Pending');
        setAssetsReturned(d.details?.assetsReturned || 'Pending');
        setFnfStatus(d.details?.fnfStatus || 'Pending');
        setExitNotes(d.details?.exitNotes || '');
      })
      .catch(() => toast.error('Failed to load resignation details'))
      .finally(() => setLoading(false));
  }, [editId, baseUrl]);

  const handleEmployeeSelect = (empId: string) => {
    setEmployeeId(empId);
    const emp = employees.find((e) => (e.employee_id || e.id) === empId);
    if (emp) {
      const fullName = emp.name || [emp.first_name, emp.last_name].filter(Boolean).join(' ');
      setEmployeeName(fullName);
      setDepartment(emp.department || '');
      setDesignation(emp.designation || '');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId || !employeeName || !lastWorkingDay || !reason) {
      toast.error('Employee, Last Working Day, and Reason are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        resignationCode,
        employeeId,
        employeeName,
        department,
        designation,
        resignationDate,
        lastWorkingDay,
        noticePeriodDays: Number(noticePeriodDays),
        reason,
        handoverTo: handoverTo.trim(),
        status,
        details: {
          gitAccessRevoked,
          cloudVpnRevoked,
          assetsReturned,
          fnfStatus,
          exitNotes: exitNotes.trim(),
        },
      };

      const url = editId
        ? `${baseUrl}/resignations/${encodeURIComponent(editId)}`
        : `${baseUrl}/resignations`;
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to save resignation');
      }
      toast.success(editId ? 'Resignation updated' : 'Resignation processed');
      navigate('/resignations');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save resignation');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading resignation details...</div>;
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/resignations')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? 'Update Resignation' : 'Process Resignation'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage employee resignation, notice period, KT handover, and IT/asset clearance.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Resignation ID (Auto)</label>
              <input type="text" value={resignationCode} readOnly className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Employee *</label>
              <select
                required
                value={employeeId}
                onChange={(e) => handleEmployeeSelect(e.target.value)}
                className={inputCls}
              >
                <option value="">Select Employee</option>
                {employees.map((emp) => {
                  const idVal = emp.employee_id || emp.id;
                  const nameVal = emp.name || [emp.first_name, emp.last_name].filter(Boolean).join(' ');
                  return (
                    <option key={idVal} value={idVal}>
                      {nameVal} ({idVal})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <input type="text" value={department} readOnly className={`${inputCls} bg-slate-50 `} />
            </div>
            <div>
              <label className={labelCls}>Designation</label>
              <input type="text" value={designation} readOnly className={`${inputCls} bg-slate-50 `} />
            </div>
            <div>
              <label className={labelCls}>Resignation Date</label>
              <input type="date" value={resignationDate} onChange={(e) => setResignationDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Notice Period (Days)</label>
              <input
                type="number"
                min={0}
                value={noticePeriodDays}
                onChange={(e) => setNoticePeriodDays(Number(e.target.value))}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Last Working Day *</label>
              <input type="date" required value={lastWorkingDay} onChange={(e) => setLastWorkingDay(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Reason *</label>
              <select value={reason} onChange={(e) => setReason(e.target.value)} className={inputCls}>
                {REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>KT / Handover To</label>
              <input
                type="text"
                value={handoverTo}
                onChange={(e) => setHandoverTo(e.target.value)}
                placeholder="e.g. Rahul Sharma (Tech Lead)"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <h2 className="text-sm font-bold text-slate-800">IT &amp; Exit Clearance Checklist</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>GitHub / GitLab Access Revoked</label>
              <select value={gitAccessRevoked} onChange={(e) => setGitAccessRevoked(e.target.value)} className={inputCls}>
                <option>Pending</option><option>Revoked</option><option>N/A</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Cloud / AWS / VPN Revoked</label>
              <select value={cloudVpnRevoked} onChange={(e) => setCloudVpnRevoked(e.target.value)} className={inputCls}>
                <option>Pending</option><option>Revoked</option><option>N/A</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Laptop &amp; Assets Returned</label>
              <select value={assetsReturned} onChange={(e) => setAssetsReturned(e.target.value)} className={inputCls}>
                <option>Pending</option><option>Returned</option><option>N/A</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Full &amp; Final (F&amp;F) Settlement</label>
              <select value={fnfStatus} onChange={(e) => setFnfStatus(e.target.value)} className={inputCls}>
                <option>Pending</option><option>In Progress</option><option>Settled</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Exit Interview / Handover Notes</label>
              <textarea
                rows={3}
                value={exitNotes}
                onChange={(e) => setExitNotes(e.target.value)}
                placeholder="Notes on KT completion, exit feedback, or clearance remarks..."
                className={inputCls}
              />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/resignations')}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : editId ? 'Update Resignation' : 'Process Resignation'}
          </button>
        </div>
      </form>
    </div>
  );
}
