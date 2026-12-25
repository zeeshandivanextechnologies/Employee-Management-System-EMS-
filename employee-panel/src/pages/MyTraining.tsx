import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { GraduationCap, Plus, X, Loader2, Eye, ExternalLink } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

export default function MyTraining() {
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

  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [availableTrainings, setAvailableTrainings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [selectedTrainingId, setSelectedTrainingId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [viewTraining, setViewTraining] = useState<any>(null);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/trainings/enrollments?employeeId=${encodeURIComponent(employeeId)}`).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`${baseUrl}/trainings`).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([enrRes, trnRes]) => {
        if (enrRes?.success && Array.isArray(enrRes.data)) setEnrollments(enrRes.data);
        const trnList = trnRes?.trainings || trnRes?.data || [];
        if (Array.isArray(trnList)) {
          setAvailableTrainings(trnList);
          if (trnList.length > 0 && !selectedTrainingId) {
            setSelectedTrainingId(trnList[0].id);
          }
        }
      })
      .catch(() => toast.error('Failed to load trainings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [employeeId]);

  useEffect(() => {
    document.body.style.overflow = modalOpen || viewTraining ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen, viewTraining]);

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    const trn = availableTrainings.find((t) => t.id === selectedTrainingId);
    if (!trn) {
      toast.error('Please select a training program');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/trainings/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trainingId: trn.id,
          trainingTitle: trn.title,
          category: trn.category,
          trainerName: trn.trainer_name,
          trainingMode: trn.training_mode,
          startDate: trn.start_date ? String(trn.start_date).slice(0, 10) : null,
          employeeId,
          employeeName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Failed to enroll');
      toast.success(`Enrolled in ${trn.title}`);
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to enroll');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading trainings..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Training</h1>
          <p className="text-sm text-slate-500 mt-1">
            Enroll in company technical workshops, certifications, and compliance programs.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Enroll Training
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <GraduationCap size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">My Enrolled Trainings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Enrollment ID</th>
                <th className="py-3 px-4">Program</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Trainer</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Start Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading trainings...
                    </div>
                  </td>
                </tr>
              ) : enrollments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No trainings enrolled yet. Click &quot;Enroll Training&quot; to join a program.
                  </td>
                </tr>
              ) : (
                enrollments.map((e, idx) => (
                  <tr key={e.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{e.enrollmentCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{e.trainingTitle}</td>
                    <td className="py-3 px-4 text-slate-600">{e.category || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{e.trainerName || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{e.trainingMode || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{e.startDate || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${e.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-blue-50 text-blue-700'
                          }`}
                      >
                        {e.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        {(() => {
                          const full = availableTrainings.find((t) => t.id === e.trainingId);
                          const link = full?.details?.meetingLink;
                          return link ? (
                            <a
                              href={link}
                              target="_blank"
                              rel="noreferrer"
                              title="Join Training"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold"
                            >
                              <ExternalLink size={13} /> Join
                            </a>
                          ) : null;
                        })()}
                        <button
                          onClick={() => {
                            const full = availableTrainings.find((t) => t.id === e.trainingId);
                            setViewTraining({ ...e, full });
                          }}
                          title="View Details"
                          className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 cursor-pointer"
                        >
                          <Eye size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {viewTraining && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{viewTraining.trainingTitle}</h3>
                <p className="text-xs text-slate-500">{viewTraining.enrollmentCode} • {viewTraining.category || 'Training'}</p>
              </div>
              <button onClick={() => setViewTraining(null)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Trainer</span><span className="font-medium">{viewTraining.trainerName || '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Mode</span><span className="font-medium">{viewTraining.trainingMode || '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Start Date</span><span className="font-medium">{viewTraining.startDate || '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Duration</span><span className="font-medium">{viewTraining.full?.duration || '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Certification</span><span className="font-medium">{viewTraining.full?.details?.certification || 'Yes'}</span></div>
              {viewTraining.full?.details?.description && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-700 block mb-1">Agenda / Description</span>
                  <p className="text-xs text-slate-600 leading-relaxed">{viewTraining.full.details.description}</p>
                </div>
              )}
              {viewTraining.full?.details?.meetingLink && (
                <div className="pt-2">
                  <a
                    href={viewTraining.full.details.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                  >
                    <ExternalLink size={15} /> Join Training Session
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Enroll in Training</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEnroll} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Select Training Program *</label>
                <select
                  required
                  value={selectedTrainingId}
                  onChange={(e) => setSelectedTrainingId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="">Select Training</option>
                  {availableTrainings.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.category} • {t.training_mode})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={submitting || availableTrainings.length === 0} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50">
                  {submitting ? 'Enrolling...' : 'Confirm Enrollment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
