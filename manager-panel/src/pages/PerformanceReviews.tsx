import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function PerformanceReviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Manager Review Form
  const [codeQuality, setCodeQuality] = useState(4);
  const [taskDelivery, setTaskDelivery] = useState(4);
  const [problemSolving, setProblemSolving] = useState(4);
  const [communication, setCommunication] = useState(4);
  const [ownership, setOwnership] = useState(4);
  const [strengths, setStrengths] = useState('');
  const [improvements, setImprovements] = useState('');
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState('No Change');

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/performance/reviews`, { headers: getHeaders() });
      const data = await res.json();
      setReviews(data?.data || data?.reviews || []);
    } catch {
      toast.error('Unable to load performance reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const overallRating = (
    (codeQuality + taskDelivery + problemSolving + communication + ownership) /
    5
  ).toFixed(1);

  const handleSubmitReview = async (status: 'Draft' | 'Submitted') => {
    if (!selected?.id) return;
    try {
      const res = await fetch(`${baseUrl}/performance/reviews/${encodeURIComponent(selected.id)}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          cycleName: selected.cycle_name || selected.cycle || '',
          reviewPeriod: selected.review_period || selected.period || '',
          employeeId: selected.employee_id || selected.employeeCode || '',
          employeeName: selected.employee_name || selected.employeeName || '',
          department: selected.department || '',
          designation: selected.designation || '',
          reviewerName: selected.reviewer_name || 'Manager',
          overallRating: Number(overallRating),
          status: status === 'Submitted' ? 'Manager Reviewed' : selected.status,
          details: {
            ...(selected.details || {}),
            managerReviewStatus: status,
            kpis: { codeQuality, taskDelivery, problemSolving, communication, ownership },
            feedback: { strengths, improvements, comments },
            recommendation,
          },
        }),
      });
      if (!res.ok) throw new Error();
      toast.success(status === 'Submitted' ? 'Manager review submitted to HR' : 'Saved as draft');
      setSelected(null);
      await loadReviews();
    } catch {
      toast.error('Failed to save review');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Performance Reviews...</span>
      </div>
    );
  }

  const pendingSelf = reviews.filter((r) => (r.selfReviewStatus || 'Pending') === 'Pending').length;
  const pendingMgr = reviews.filter((r) => (r.managerReviewStatus || 'Pending') === 'Pending').length;
  const submittedCount = reviews.filter((r) => r.managerReviewStatus === 'Submitted').length;
  const completedCount = reviews.filter((r) => (r.status || '').toLowerCase() === 'completed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Performance Reviews</h1>
          <p className="text-sm text-slate-500 mt-1">
            Evaluate team KPIs, submit manager feedback &amp; appraisal recommendations
          </p>
        </div>
        {selected ? (
          <button
            onClick={() => setSelected(null)}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
          >
            ← Back to List
          </button>
        ) : null}
      </div>

      {/* Review Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Assigned', val: reviews.length },
          { label: 'Pending Self Review', val: pendingSelf },
          { label: 'Pending Manager Review', val: pendingMgr },
          { label: 'Submitted Reviews', val: submittedCount },
          { label: 'Completed Reviews', val: completedCount },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {!selected ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3">Review ID</th>
                <th className="p-3">Employee</th>
                <th className="p-3">Cycle</th>
                <th className="p-3">Self Review</th>
                <th className="p-3">Manager Review</th>
                <th className="p-3">Rating</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    No performance reviews assigned yet.
                  </td>
                </tr>
              ) : (
                reviews.map((r, i) => (
                  <tr key={r.id || i} className="border-b border-slate-100">
                    <td className="p-3 font-mono text-xs text-slate-500">{r.id}</td>
                    <td className="p-3 font-semibold text-slate-900">
                      {r.employee_name || r.employeeName || r.employee_id || 'Employee'}
                    </td>
                    <td className="p-3">{r.cycle_name || r.review_period || r.cycle || 'Quarterly'}</td>
                    <td className="p-3">{r.details?.selfReviewStatus || r.selfReviewStatus || 'Pending'}</td>
                    <td className="p-3">{r.details?.managerReviewStatus || r.managerReviewStatus || 'Pending'}</td>
                    <td className="p-3 font-bold text-indigo-600">{r.overall_rating ?? r.rating ?? '—'}</td>
                    <td className="p-3">
                      <button
                        onClick={() => setSelected(r)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5 shadow-sm">
          <div className="border-b pb-3">
            <h2 className="text-lg font-bold text-slate-900">
              Manager Review — {selected.employee_name || selected.employeeName || selected.employee_id}
            </h2>
            <p className="text-xs text-slate-500">
              Review ID: {selected.id} • Cycle: {selected.cycle_name || selected.review_period || '—'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {[
              { label: 'Code Quality & Architecture', val: codeQuality, set: setCodeQuality },
              { label: 'Task Delivery & Deadlines', val: taskDelivery, set: setTaskDelivery },
              { label: 'Problem Solving & Debugging', val: problemSolving, set: setProblemSolving },
              { label: 'Communication & Teamwork', val: communication, set: setCommunication },
              { label: 'Attendance & Ownership', val: ownership, set: setOwnership },
            ].map((kpi) => (
              <div key={kpi.label} className="p-3 rounded-lg bg-slate-50 space-y-1">
                <div className="text-xs font-semibold text-slate-700">{kpi.label}</div>
                <select
                  value={kpi.val}
                  onChange={(e) => kpi.set(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg px-2 py-1.5 text-sm bg-white"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n} / 5</option>
                  ))}
                </select>
              </div>
            ))}
            <div className="p-3 rounded-lg bg-indigo-50 flex flex-col justify-center">
              <div className="text-xs font-semibold text-indigo-700">Overall Rating</div>
              <div className="text-2xl font-bold text-indigo-900">{overallRating} / 5</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              rows={2}
              placeholder="Key Strengths..."
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              className="border border-slate-300 rounded-lg p-3 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Areas of Improvement..."
              value={improvements}
              onChange={(e) => setImprovements(e.target.value)}
              className="border border-slate-300 rounded-lg p-3 text-sm"
            />
          </div>

          <textarea
            rows={3}
            placeholder="Manager Overall Comments..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            className="w-full border border-slate-300 rounded-lg p-3 text-sm"
          />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <select
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option>No Change</option>
              <option>Salary Revision Recommended</option>
              <option>Promotion Recommended</option>
              <option>PIP Recommended</option>
            </select>

            <div className="flex gap-2">
              <button
                onClick={() => handleSubmitReview('Draft')}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold cursor-pointer"
              >
                Save as Draft
              </button>
              <button
                onClick={() => handleSubmitReview('Submitted')}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
              >
                Submit Manager Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
