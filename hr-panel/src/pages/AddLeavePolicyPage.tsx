import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShieldCheck, RotateCcw, X, ArrowLeft } from 'lucide-react';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

function getInitialForm() {
  return {
    policyId: 'Auto-Generated on Save',
    policyName: '',
    policyCode: '',
    leaveType: 'Casual Leave',
    department: 'All Departments',
    employeeCategory: 'All Employees',
    employmentType: 'Full-Time',
    daysPerYear: 12,
    monthlyAccrual: '1 Day / Month',
    maxBalance: 24,
    minLeaveDays: 0.5,
    maxConsecutiveDays: 5,
    carryForward: 'Yes',
    carryForwardLimit: 6,
    encashment: 'No',
    halfDayAllowed: 'Yes',
    backdatedAllowed: 'No',
    approvalRequired: 'Yes',
    applicableFrom: '',
    applicableTo: '',
    description: '',
    status: 'Active',
  };
}

function getInitialRules(): Record<string, boolean> {
  return {
    accrualRules: true,
    carryForwardRules: true,
    expiryRules: false,
    encashmentRules: false,
    weekendHolidayRules: true,
    sandwichRules: false,
    probationRules: true,
    noticePeriodRules: true,
    approvalWorkflow: true,
    cancellationRules: true,
  };
}

export default function AddLeavePolicyPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [departments, setDepartments] = useState<string[]>([]);
  const [form, setForm] = useState(getInitialForm);
  const [rules, setRules] = useState(getInitialRules);

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  useEffect(() => {
    fetch(`${baseUrl}/employees/meta`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.departments)) setDepartments(d.departments);
      })
      .catch(() => { });

    if (editId) {
      fetch(`${baseUrl}/leaves/policies/${editId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const p = d?.policy;
          if (p) {
            setForm((prev) => ({
              ...prev,
              ...(p.details || {}),
              policyId: p.id,
              policyName: p.policy_name || '',
              leaveType: p.leave_type || prev.leaveType,
              department: p.department || prev.department,
              employmentType: p.employment_type || prev.employmentType,
              daysPerYear: p.days_per_year ?? prev.daysPerYear,
              carryForward: p.carry_forward || prev.carryForward,
              status: p.status || prev.status,
            }));
            if (p.rules) setRules((prev) => ({ ...prev, ...p.rules }));
          }
        })
        .catch(() => { });
    }
  }, [baseUrl, editId]);

  const setField = (key: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setRule = (key: string, checked: boolean) => {
    setRules((prev) => ({ ...prev, [key]: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/leaves/policies/${editId}` : `${baseUrl}/leaves/policies`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, rules }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save leave policy');
        return;
      }
      toast.success(
        editId
          ? `Policy ${editId} updated!`
          : `Policy ${data?.policy?.id || ''} created!`
      );
      navigate('/leave-policies');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/leave-policies')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Edit Leave Policy (${editId})` : 'Add Leave Policy'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure leave quotas, accrual, carry-forward, and policy rules.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        {/* 1. Leave Policy Form */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Leave Policy Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Policy ID (Auto Generated)</label>
              <input type="text" readOnly value={form.policyId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Policy Name *</label>
              <input type="text" required value={form.policyName} onChange={(e) => setField('policyName', e.target.value)} placeholder="e.g. Standard Casual Leave 2026" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Policy Code</label>
              <input type="text" value={form.policyCode} onChange={(e) => setField('policyCode', e.target.value)} placeholder="e.g. CL-2026" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Leave Type *</label>
              <select value={form.leaveType} onChange={(e) => setField('leaveType', e.target.value)} className={inputCls}>
                <option>Casual Leave</option>
                <option>Sick Leave</option>
                <option>Earned Leave</option>
                <option>Paid Leave</option>
                <option>Unpaid Leave</option>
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
              <label className={labelCls}>Employee Category</label>
              <input type="text" value={form.employeeCategory} onChange={(e) => setField('employeeCategory', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Employment Type</label>
              <select value={form.employmentType} onChange={(e) => setField('employmentType', e.target.value)} className={inputCls}>
                <option>Full-Time</option><option>Part-Time</option><option>Contract</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Total Leave Days Per Year</label>
              <input type="number" min={0} value={form.daysPerYear} onChange={(e) => setField('daysPerYear', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Monthly Leave Accrual</label>
              <input type="text" value={form.monthlyAccrual} onChange={(e) => setField('monthlyAccrual', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Maximum Leave Balance</label>
              <input type="number" min={0} value={form.maxBalance} onChange={(e) => setField('maxBalance', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Minimum Leave Days</label>
              <input type="number" step="0.5" min={0} value={form.minLeaveDays} onChange={(e) => setField('minLeaveDays', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Maximum Consecutive Days</label>
              <input type="number" min={1} value={form.maxConsecutiveDays} onChange={(e) => setField('maxConsecutiveDays', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Leave Carry Forward</label>
              <select value={form.carryForward} onChange={(e) => setField('carryForward', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Carry Forward Limit</label>
              <input type="number" min={0} value={form.carryForwardLimit} onChange={(e) => setField('carryForwardLimit', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Leave Encashment</label>
              <select value={form.encashment} onChange={(e) => setField('encashment', e.target.value)} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Half Day Allowed</label>
              <select value={form.halfDayAllowed} onChange={(e) => setField('halfDayAllowed', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Backdated Leave Allowed</label>
              <select value={form.backdatedAllowed} onChange={(e) => setField('backdatedAllowed', e.target.value)} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Leave Approval Required</label>
              <select value={form.approvalRequired} onChange={(e) => setField('approvalRequired', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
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
              <label className={labelCls}>Policy Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Active</option><option>Inactive</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Policy Description</label>
              <input type="text" value={form.description} onChange={(e) => setField('description', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 2. Additional Policy Rules */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Additional Policy Rules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { key: 'accrualRules', label: 'Leave Accrual Rules' },
              { key: 'carryForwardRules', label: 'Leave Carry Forward Rules' },
              { key: 'expiryRules', label: 'Leave Expiry Rules' },
              { key: 'encashmentRules', label: 'Leave Encashment Rules' },
              { key: 'weekendHolidayRules', label: 'Weekend & Holiday Rules' },
              { key: 'sandwichRules', label: 'Sandwich Leave Rules' },
              { key: 'probationRules', label: 'Probation Period Leave Rules' },
              { key: 'noticePeriodRules', label: 'Notice Period Leave Rules' },
              { key: 'approvalWorkflow', label: 'Leave Approval Workflow' },
              { key: 'cancellationRules', label: 'Leave Cancellation Rules' },
            ].map((r) => (
              <label
                key={r.key}
                className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200/80 bg-slate-50/70 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(rules[r.key])}
                  onChange={(e) => setRule(r.key, e.target.checked)}
                  className="w-4 h-4 accent-rose-600"
                />
                <span className="text-xs font-semibold text-slate-700">{r.label}</span>
              </label>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            <ShieldCheck size={16} />
            {submitting ? 'Saving...' : editId ? 'Update Policy' : 'Save Policy'}
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(getInitialForm());
              setRules(getInitialRules());
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw size={16} />
            Reset
          </button>
          <button
            type="button"
            onClick={() => navigate('/leave-policies')}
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
