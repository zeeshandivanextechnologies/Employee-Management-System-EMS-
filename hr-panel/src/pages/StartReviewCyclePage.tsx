import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Star, RotateCcw, X, ArrowLeft } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

function getInitialForm() {
  return {
    reviewId: '',
    cycleName: '',
    reviewPeriod: '',
    employeeId: '',
    employeeName: '',
    department: '',
    designation: '',
    reviewerName: '',
    status: '',
    // Software Company KPIs (1-5)
    codeQuality: 0,
    taskDelivery: 0,
    problemSolving: 0,
    communication: 0,
    ownership: 0,
    // Feedback & Outcome
    selfAssessment: '',
    managerFeedback: '',
    recommendation: '',
    hrRemarks: '',
  };
}

export default function StartReviewCyclePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<{ id: string; name: string; department?: string; designation?: string }[]>([]);
  const [managers, setManagers] = useState<string[]>([]);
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
      fetch(`${baseUrl}/employees/meta`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.managers)) setManagers(d.managers);
        })
        .catch(() => { }),
    ];

    if (editId) {
      promises.push(
        fetch(`${baseUrl}/performance/reviews/${editId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const rev = d?.review;
          if (rev) {
            setForm((prev) => ({
              ...prev,
              ...(rev.details || {}),
              reviewId: rev.id,
              cycleName: rev.cycle_name || prev.cycleName,
              reviewPeriod: rev.review_period || prev.reviewPeriod,
              employeeId: rev.employee_id || '',
              employeeName: rev.employee_name || '',
              department: rev.department || '',
              designation: rev.designation || '',
              reviewerName: rev.reviewer_name || '',
              status: rev.status || prev.status,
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

  const overallRating = Number(
    (
      (Number(form.codeQuality) +
        Number(form.taskDelivery) +
        Number(form.problemSolving) +
        Number(form.communication) +
        Number(form.ownership)) /
      5
    ).toFixed(1)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/performance/reviews/${editId}` : `${baseUrl}/performance/reviews`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, overallRating }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save review');
        return;
      }
      toast.success(
        editId
          ? `Review ${editId} updated!`
          : `Review ${data?.review?.id || ''} started!`
      );
      navigate('/performance');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading review cycle form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/performance')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Performance Review (${editId})` : 'Start Review Cycle'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Evaluate software engineering KPIs, delivery, and appraisal recommendations.
          </p>
        </div>

      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        {/* 1. Cycle & Employee Info */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Cycle &amp; Employee Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Review ID</label>
              <input type="text" readOnly value={form.reviewId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Cycle Name *</label>
              <input type="text" required value={form.cycleName} onChange={(e) => setField('cycleName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Review Period</label>
              <select value={form.reviewPeriod} onChange={(e) => setField('reviewPeriod', e.target.value)} className={inputCls}>
                <option>Quarterly</option><option>Half-Yearly</option><option>Annual</option>
              </select>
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
              <label className={labelCls}>Reviewer / Manager</label>
              <select value={form.reviewerName} onChange={(e) => setField('reviewerName', e.target.value)} className={inputCls}>
                <option value="">Select Reviewer</option>
                {managers.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Review Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Self Review Pending</option>
                <option>Manager Review</option>
                <option>HR Review</option>
                <option>Completed</option>
              </select>
            </div>
          </div>
        </section>

        {/* 2. Software Company KPIs */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Software Engineering KPIs (1–5)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Code Quality &amp; Architecture</label>
              <input type="number" min={1} max={5} value={form.codeQuality} onChange={(e) => setField('codeQuality', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Task Delivery &amp; Deadlines</label>
              <input type="number" min={1} max={5} value={form.taskDelivery} onChange={(e) => setField('taskDelivery', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Problem Solving &amp; Debugging</label>
              <input type="number" min={1} max={5} value={form.problemSolving} onChange={(e) => setField('problemSolving', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Communication &amp; Teamwork</label>
              <input type="number" min={1} max={5} value={form.communication} onChange={(e) => setField('communication', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Attendance &amp; Ownership</label>
              <input type="number" min={1} max={5} value={form.ownership} onChange={(e) => setField('ownership', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Overall Rating (Auto)</label>
              <input type="text" readOnly value={`${overallRating} / 5.0`} className={`${inputCls} bg-emerald-50 text-emerald-700 font-bold`} />
            </div>
          </div>
        </section>

        {/* 3. Feedback & Outcome */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">3. Feedback &amp; Appraisal Outcome</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Employee Self-Assessment</label>
              <textarea rows={2} value={form.selfAssessment} onChange={(e) => setField('selfAssessment', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Manager Feedback</label>
              <textarea rows={2} value={form.managerFeedback} onChange={(e) => setField('managerFeedback', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Appraisal Recommendation</label>
              <select value={form.recommendation} onChange={(e) => setField('recommendation', e.target.value)} className={inputCls}>
                <option>No Change</option>
                <option>Salary Revision</option>
                <option>Promote</option>
                <option>PIP</option>
              </select>
            </div>
            <div>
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
            <Star size={16} />
            {submitting ? 'Saving...' : editId ? 'Update Review' : 'Start Review Cycle'}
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
            onClick={() => navigate('/performance')}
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
