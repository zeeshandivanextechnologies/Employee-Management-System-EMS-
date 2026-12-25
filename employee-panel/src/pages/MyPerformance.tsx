import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Award, TrendingUp, Eye, X, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

export default function MyPerformance() {
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeId = stored.employeeCode || '';
  const employeeName = stored.fullName || '';

  const [appraisals, setAppraisals] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/performance/appraisals`).then((r) => (r.ok ? r.json() : null)),
      fetch(`${baseUrl}/performance/reviews`).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([appRes, revRes]) => {
        const appList = appRes?.appraisals || appRes?.data || [];
        if (Array.isArray(appList)) {
          const mine = appList.filter(
            (a: any) =>
              !a.employee_id ||
              a.employee_id === employeeId ||
              (employeeName && a.employee_name?.toLowerCase() === employeeName.toLowerCase())
          );
          setAppraisals(mine);
        }
        const revList = revRes?.reviews || revRes?.data || [];
        if (Array.isArray(revList)) setReviews(revList);
      })
      .catch(() => toast.error('Failed to load performance data'))
      .finally(() => setLoading(false));
  }, [employeeId, employeeName, baseUrl]);

  useEffect(() => {
    document.body.style.overflow = selected ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selected]);

  if (loading) {
    return <PageLoader text="Loading performance..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Performance</h1>
        <p className="text-sm text-slate-500 mt-1">
          View your appraisals, performance ratings, manager feedback, and review cycles.
        </p>
      </div>

      {/* My Appraisals */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <Award size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">My Appraisals &amp; Ratings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Appraisal ID</th>
                <th className="py-3 px-4">Period</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Increment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading performance...
                    </div>
                  </td>
                </tr>
              ) : appraisals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No appraisal records found yet.
                  </td>
                </tr>
              ) : (
                appraisals.map((a, idx) => (
                  <tr key={a.id || idx} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{a.id}</td>
                    <td className="py-3 px-4 text-slate-600">{a.details?.reviewCycle || a.appraisal_period || (a.effective_date ? String(a.effective_date).slice(0, 10) : '—')}</td>
                    <td className="py-3 px-4 font-semibold text-sky-700">{a.details?.finalRating ?? a.details?.performanceRating ?? a.final_rating ?? '—'}/5</td>
                    <td className="py-3 px-4 text-emerald-700 font-semibold">
                      {(() => {
                        const val = a.increment_pct ?? a.details?.incrementPct;
                        if (val === undefined || val === null || val === '') return '—';
                        return String(val).endsWith('%') ? val : `${val}%`;
                      })()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${a.status === 'Approved' || a.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {a.status || 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelected(a)}
                        title="View Details"
                        className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 cursor-pointer"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Review Cycles */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <TrendingUp size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Performance Review Cycles</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Cycle ID</th>
                <th className="py-3 px-4">Review Cycle</th>
                <th className="py-3 px-4">Period</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No active review cycles.
                  </td>
                </tr>
              ) : (
                reviews.map((r, idx) => (
                  <tr key={r.id || idx} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{r.cycle_name || r.title || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{r.review_period || r.period || '—'}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                        {r.status || 'Active'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Appraisal Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Appraisal Details ({selected.id})</h3>
                <p className="text-xs text-slate-500">{selected.appraisal_period}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Final Rating</span><span className="font-bold text-sky-700">{selected.details?.finalRating ?? selected.details?.performanceRating ?? selected.final_rating ?? '—'}/5</span></div>
              <div className="flex justify-between">
                <span className="text-slate-500">Recommended Increment</span>
                <span className="font-bold text-emerald-700">
                  {(() => {
                    const val = selected.increment_pct ?? selected.details?.incrementPct;
                    if (val === undefined || val === null || val === '') return '—';
                    return String(val).endsWith('%') ? val : `${val}%`;
                  })()}
                </span>
              </div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-semibold">{selected.status}</span></div>
              {selected.details?.managerFeedback && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-700 block mb-1">Manager Feedback</span>
                  <p className="text-xs text-slate-600">{selected.details.managerFeedback}</p>
                </div>
              )}
              {selected.details?.keyAchievements && (
                <div>
                  <span className="text-xs font-bold text-slate-700 block mb-1">Key Achievements</span>
                  <p className="text-xs text-slate-600">{selected.details.keyAchievements}</p>
                </div>
              )}
              {selected.details?.areasOfImprovement && (
                <div>
                  <span className="text-xs font-bold text-slate-700 block mb-1">Areas of Improvement</span>
                  <p className="text-xs text-slate-600">{selected.details.areasOfImprovement}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
