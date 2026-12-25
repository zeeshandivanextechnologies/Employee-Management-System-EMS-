import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Award, RotateCcw, X } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

function getInitialForm() {
  return {
    appraisalId: '',
    employeeId: '',
    employeeName: '',
    department: '',
    currentDesignation: '',
    newDesignation: '',
    reviewCycle: '',
    // Performance & Delivery
    projectsCompleted: 0,
    tasksCompleted: 0,
    codeQuality: 0,
    problemSolving: 0,
    teamworkComm: 0,
    // Summary & Goals
    keyAchievements: '',
    areasOfImprovement: '',
    futureGoals: '',
    // Salary & HR Decision
    currentCtc: 0,
    incrementPct: 0,
    effectiveDate: new Date().toISOString().slice(0, 10),
    managerFeedback: '',
    status: '',
    approvedBy: '',
  };
}

export default function NewAppraisalPage() {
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
        fetch(`${baseUrl}/performance/appraisals/${editId}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            const a = d?.appraisal;
            if (a) {
              setForm((prev) => ({
                ...prev,
                ...(a.details || {}),
                appraisalId: a.id,
                employeeId: a.employee_id || '',
                employeeName: a.employee_name || '',
                department: a.department || '',
                currentDesignation: a.current_designation || '',
                newDesignation: a.new_designation || '',
                currentCtc: Number(a.current_ctc ?? prev.currentCtc),
                incrementPct: Number(a.increment_pct ?? prev.incrementPct),
                effectiveDate: a.effective_date ? String(a.effective_date).slice(0, 10) : prev.effectiveDate,
                status: a.status || prev.status,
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
      currentDesignation: emp.designation || '',
      newDesignation: emp.designation || '',
    }));
  };

  const finalRating = Number(
    (
      (Number(form.codeQuality) + Number(form.problemSolving) + Number(form.teamworkComm)) /
      3
    ).toFixed(1)
  );

  const newCtc = Math.round(
    Number(form.currentCtc || 0) * (1 + Number(form.incrementPct || 0) / 100)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/performance/appraisals/${editId}` : `${baseUrl}/performance/appraisals`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, finalRating, newCtc }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save appraisal');
        return;
      }
      toast.success(
        editId
          ? `Appraisal ${editId} updated!`
          : `Appraisal ${data?.appraisal?.id || ''} created!`
      );
      navigate('/appraisals');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading appraisal form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/appraisals')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Edit Appraisal (${editId})` : 'New Appraisal'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Evaluate delivery, ratings, salary increment, and promotion.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        {/* 1. Employee Details */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Employee Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Appraisal ID</label>
              <input type="text" readOnly value={form.appraisalId} className={`${inputCls} bg-slate-50 text-slate-500`} />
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
              <label className={labelCls}>Current Designation</label>
              <input type="text" value={form.currentDesignation} onChange={(e) => setField('currentDesignation', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Appraisal Period</label>
              <input type="text" value={form.reviewCycle} onChange={(e) => setField('reviewCycle', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 2. Performance & Delivery */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Performance &amp; Delivery</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Projects Completed</label>
              <input type="number" min={0} value={form.projectsCompleted} onChange={(e) => setField('projectsCompleted', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Tasks Completed</label>
              <input type="number" min={0} value={form.tasksCompleted} onChange={(e) => setField('tasksCompleted', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Code Quality (1–5)</label>
              <input type="number" min={1} max={5} value={form.codeQuality} onChange={(e) => setField('codeQuality', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Problem Solving (1–5)</label>
              <input type="number" min={1} max={5} value={form.problemSolving} onChange={(e) => setField('problemSolving', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Teamwork &amp; Communication (1–5)</label>
              <input type="number" min={1} max={5} value={form.teamworkComm} onChange={(e) => setField('teamworkComm', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Final Performance Rating (Auto)</label>
              <input type="text" readOnly value={`${finalRating} / 5.0`} className={`${inputCls} bg-emerald-50 text-emerald-700 font-bold`} />
            </div>
          </div>
        </section>

        {/* 3. Summary & Goals */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">3. Summary &amp; Goals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Key Achievements</label>
              <textarea rows={2} value={form.keyAchievements} onChange={(e) => setField('keyAchievements', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Areas of Improvement</label>
              <textarea rows={2} value={form.areasOfImprovement} onChange={(e) => setField('areasOfImprovement', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Future Goals</label>
              <textarea rows={2} value={form.futureGoals} onChange={(e) => setField('futureGoals', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 4. Salary & HR Decision */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">4. Salary &amp; HR Decision</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Current Salary / CTC (₹)</label>
              <input type="number" min={0} value={form.currentCtc} onChange={(e) => setField('currentCtc', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Expected / Recommended Increment (%)</label>
              <input type="number" step="0.5" value={form.incrementPct} onChange={(e) => setField('incrementPct', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>New CTC (Auto Calculated)</label>
              <input type="text" readOnly value={`₹${newCtc.toLocaleString('en-IN')}`} className={`${inputCls} bg-emerald-50 text-emerald-700 font-bold`} />
            </div>
            <div>
              <label className={labelCls}>New Designation (Promotion)</label>
              <input type="text" value={form.newDesignation} onChange={(e) => setField('newDesignation', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Effective Date</label>
              <input type="date" value={form.effectiveDate} onChange={(e) => setField('effectiveDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Approval Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Pending</option><option>Approved</option><option>Rejected</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Manager Feedback</label>
              <textarea rows={2} value={form.managerFeedback} onChange={(e) => setField('managerFeedback', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            <Award size={16} />
            {submitting ? 'Saving...' : editId ? 'Update Appraisal' : 'Save Appraisal'}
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
            onClick={() => navigate('/appraisals')}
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
