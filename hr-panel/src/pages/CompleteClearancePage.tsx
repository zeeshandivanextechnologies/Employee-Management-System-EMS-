import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

const CLEARANCE_STATES = ['Pending', 'Cleared', 'N/A'];
const LETTER_STATES = ['Not Issued', 'Drafted', 'Issued'];
const STATUSES = ['In Progress', 'HR Pending', 'Completed'];

interface EmployeeOption {
  id: string;
  employee_id?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  department?: string;
  designation?: string;
}

export default function CompleteClearancePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [loading, setLoading] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);

  const [clearanceCode, setClearanceCode] = useState(() => `EXT-${Date.now().toString().slice(-6)}`);
  const [employeeId, setEmployeeId] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [lastWorkingDay, setLastWorkingDay] = useState(() => new Date().toISOString().slice(0, 10));

  const [itClearance, setItClearance] = useState('Pending');
  const [assetClearance, setAssetClearance] = useState('Pending');
  const [financeClearance, setFinanceClearance] = useState('Pending');
  const [hrClearance, setHrClearance] = useState('Pending');
  const [relievingLetterStatus, setRelievingLetterStatus] = useState('Not Issued');
  const [status, setStatus] = useState('In Progress');

  const [exitInterviewCompleted, setExitInterviewCompleted] = useState('No');
  const [ndaSigned, setNdaSigned] = useState('Yes');
  const [remarks, setRemarks] = useState('');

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
    fetch(`${baseUrl}/exit-clearances/${encodeURIComponent(editId)}`)
      .then((r) => r.json())
      .then((res) => {
        if (!res?.success || !res?.data) {
          toast.error(res?.message || 'Exit clearance not found');
          return;
        }
        const d = res.data;
        setClearanceCode(d.clearanceCode || editId);
        setEmployeeId(d.employeeId || '');
        setEmployeeName(d.employeeName || '');
        setDepartment(d.department || '');
        setDesignation(d.designation || '');
        setLastWorkingDay(d.lastWorkingDay || '');
        setItClearance(d.itClearance || 'Pending');
        setAssetClearance(d.assetClearance || 'Pending');
        setFinanceClearance(d.financeClearance || 'Pending');
        setHrClearance(d.hrClearance || 'Pending');
        setRelievingLetterStatus(d.relievingLetterStatus || 'Not Issued');
        setStatus(d.status || 'In Progress');
        setExitInterviewCompleted(d.details?.exitInterviewCompleted || 'No');
        setNdaSigned(d.details?.ndaSigned || 'Yes');
        setRemarks(d.details?.remarks || '');
      })
      .catch(() => toast.error('Failed to load exit clearance'))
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
    if (!employeeId || !employeeName || !lastWorkingDay) {
      toast.error('Employee and Last Working Day are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        clearanceCode,
        employeeId,
        employeeName,
        department,
        designation,
        lastWorkingDay,
        itClearance,
        assetClearance,
        financeClearance,
        hrClearance,
        relievingLetterStatus,
        status,
        details: {
          exitInterviewCompleted,
          ndaSigned,
          remarks: remarks.trim(),
        },
      };

      const url = editId
        ? `${baseUrl}/exit-clearances/${encodeURIComponent(editId)}`
        : `${baseUrl}/exit-clearances`;
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to save exit clearance');
      }
      toast.success(editId ? 'Exit clearance updated' : 'Exit clearance saved');
      navigate('/exit-management');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save exit clearance');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">Loading exit clearance...</div>;
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/exit-management')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? 'Update Exit Clearance' : 'Complete Clearance'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track IT, asset, finance, HR clearance, exit interview, and relieving letter issuance.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Clearance ID (Auto)</label>
              <input type="text" value={clearanceCode} readOnly className={`${inputCls} bg-slate-50 text-slate-500`} />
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
              <input type="text" value={designation} readOnly className={`${inputCls} bg-slate-50`} />
            </div>
            <div>
              <label className={labelCls}>Last Working Day *</label>
              <input type="date" required value={lastWorkingDay} onChange={(e) => setLastWorkingDay(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Overall Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <h2 className="text-sm font-bold text-slate-800">Departmental Clearance &amp; Relieving</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>IT &amp; Access Clearance (Email, Git, AWS, VPN)</label>
              <select value={itClearance} onChange={(e) => setItClearance(e.target.value)} className={inputCls}>
                {CLEARANCE_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Asset Clearance (Laptop, ID Card, Accessories)</label>
              <select value={assetClearance} onChange={(e) => setAssetClearance(e.target.value)} className={inputCls}>
                {CLEARANCE_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Finance &amp; F&amp;F Clearance</label>
              <select value={financeClearance} onChange={(e) => setFinanceClearance(e.target.value)} className={inputCls}>
                {CLEARANCE_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>HR Clearance</label>
              <select value={hrClearance} onChange={(e) => setHrClearance(e.target.value)} className={inputCls}>
                {CLEARANCE_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Relieving &amp; Experience Letter</label>
              <select value={relievingLetterStatus} onChange={(e) => setRelievingLetterStatus(e.target.value)} className={inputCls}>
                {LETTER_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Exit Interview Completed</label>
              <select value={exitInterviewCompleted} onChange={(e) => setExitInterviewCompleted(e.target.value)} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>NDA / IP Agreement Acknowledged</label>
              <select value={ndaSigned} onChange={(e) => setNdaSigned(e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option><option>N/A</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Exit Remarks / Notes</label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Any pending deductions, asset condition, or relieving remarks..."
                className={inputCls}
              />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/exit-management')}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : editId ? 'Update Clearance' : 'Complete Clearance'}
          </button>
        </div>
      </form>
    </div>
  );
}
