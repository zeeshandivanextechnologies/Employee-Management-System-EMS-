import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, CalendarClock, RotateCcw, Send, XCircle } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

interface CandidateOpt {
  id: string;
  full_name: string;
  email: string;
  mobile: string;
  applied_job: string;
}

function getInitialForm() {
  return {
    interviewId: '',
    candidateId: '',
    candidateName: '',
    candidateEmail: '',
    candidateMobile: '',
    jobPosition: '',
    department: '',
    interviewRound: '',
    interviewDate: '',
    interviewTime: '',
    interviewMode: '',
    interviewerName: '',
    interviewerEmail: '',
    duration: '',
    meetingLink: '',
    location: '',
    instructions: '',
    status: '',
    notes: '',
  };
}

export default function ScheduleInterviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [candidates, setCandidates] = useState<CandidateOpt[]>([]);
  const [form, setForm] = useState(getInitialForm);
  const [feedback, setFeedback] = useState({
    techRating: '',
    commRating: '',
    problemRating: '',
    overallRating: '',
    remarks: '',
    result: '',
    nextRoundRequired: '',
  });

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    const promises: Promise<any>[] = [
      fetch(`${baseUrl}/recruitment/candidates`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.candidates)) setCandidates(d.candidates);
        })
        .catch(() => { }),
    ];

    if (editId) {
      promises.push(
        fetch(`${baseUrl}/recruitment/interviews/${editId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const i = d?.interview;
          if (i) {
            setForm((prev) => ({
              ...prev,
              ...(i.details || {}),
              interviewId: i.id,
              candidateId: i.candidate_id || '',
              candidateName: i.candidate_name || '',
              jobPosition: i.job_position || '',
              interviewRound: i.interview_round || prev.interviewRound,
              interviewDate: i.interview_date ? String(i.interview_date).slice(0, 10) : '',
              interviewTime: i.interview_time || prev.interviewTime,
              interviewMode: i.interview_mode || prev.interviewMode,
              interviewerName: i.interviewer_name || '',
              status: i.status || 'Scheduled',
            }));
            if (i.feedback && Object.keys(i.feedback).length > 0) {
              setFeedback((prev) => ({ ...prev, ...i.feedback }));
            }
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

  const handleCandidateSelect = (candidateId: string) => {
    const c = candidates.find((x) => x.id === candidateId);
    if (!c) {
      setField('candidateId', candidateId);
      return;
    }
    setForm((prev) => ({
      ...prev,
      candidateId: c.id,
      candidateName: c.full_name,
      candidateEmail: c.email,
      candidateMobile: c.mobile || '',
      jobPosition: c.applied_job || prev.jobPosition,
    }));
  };

  const handleSave = async (overrideStatus?: string) => {
    setSubmitting(true);
    const payload = overrideStatus ? { ...form, status: overrideStatus } : form;
    try {
      const res = await fetch(
        editId ? `${baseUrl}/recruitment/interviews/${editId}` : `${baseUrl}/recruitment/interviews`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save interview');
        return;
      }
      toast.success(
        editId
          ? `Interview ${editId} updated (${payload.status})!`
          : `Interview ${data?.interview?.id || ''} scheduled!`
      );
      navigate('/interviews');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (!editId) {
      toast.error('Save/schedule the interview first before submitting feedback');
      return;
    }
    try {
      const res = await fetch(`${baseUrl}/recruitment/interviews/${editId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName: form.candidateName,
          interviewerName: form.interviewerName,
          ...feedback,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Interview feedback submitted!');
    } catch {
      toast.error('Failed to submit feedback');
    }
  };

  if (loading) {
    return <PageLoader text="Loading interview form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/interviews')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Manage Interview (${editId})` : 'Schedule Interview'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Schedule rounds, assign interviewers, and record candidate feedback.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        className="space-y-6 w-full"
      >
        {/* 1. Interview Scheduling Form */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">1. Interview Scheduling Form</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Interview ID</label>
              <input type="text" readOnly value={form.interviewId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Select Candidate</label>
              <select value={form.candidateId} onChange={(e) => handleCandidateSelect(e.target.value)} className={inputCls}>
                <option value="">Select Registered Candidate</option>
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} — {c.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Candidate Name *</label>
              <input type="text" required value={form.candidateName} onChange={(e) => setField('candidateName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Candidate Email ID</label>
              <input type="email" value={form.candidateEmail} onChange={(e) => setField('candidateEmail', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Candidate Mobile Number</label>
              <input type="tel" value={form.candidateMobile} onChange={(e) => setField('candidateMobile', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Job Position</label>
              <input type="text" value={form.jobPosition} onChange={(e) => setField('jobPosition', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <input type="text" value={form.department} onChange={(e) => setField('department', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Round</label>
              <select value={form.interviewRound} onChange={(e) => setField('interviewRound', e.target.value)} className={inputCls}>
                <option>HR Round</option>
                <option>Technical Round</option>
                <option>Coding Round</option>
                <option>Final Round</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Interview Date *</label>
              <input type="date" required value={form.interviewDate} onChange={(e) => setField('interviewDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Time</label>
              <input type="time" value={form.interviewTime} onChange={(e) => setField('interviewTime', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Mode</label>
              <select value={form.interviewMode} onChange={(e) => setField('interviewMode', e.target.value)} className={inputCls}>
                <option>Online</option><option>Offline</option><option>Telephonic</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Interview Duration</label>
              <input type="text" value={form.duration} onChange={(e) => setField('duration', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interviewer Name</label>
              <input type="text" value={form.interviewerName} onChange={(e) => setField('interviewerName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interviewer Email ID</label>
              <input type="email" value={form.interviewerEmail} onChange={(e) => setField('interviewerEmail', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Scheduled</option><option>Rescheduled</option><option>Cancelled</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Meeting Link (Google Meet / Zoom)</label>
              <input type="url" value={form.meetingLink} onChange={(e) => setField('meetingLink', e.target.value)} placeholder="https://meet.google.com/..." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Location</label>
              <input type="text" value={form.location} onChange={(e) => setField('location', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Instructions</label>
              <input type="text" value={form.instructions} onChange={(e) => setField('instructions', e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Additional Notes</label>
              <input type="text" value={form.notes} onChange={(e) => setField('notes', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* 2. Interview Feedback */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Interview Feedback</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Technical Skills Rating (1-5)</label>
              <input type="number" min={1} max={5} value={feedback.techRating} onChange={(e) => setFeedback({ ...feedback, techRating: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Communication Rating (1-5)</label>
              <input type="number" min={1} max={5} value={feedback.commRating} onChange={(e) => setFeedback({ ...feedback, commRating: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Problem-Solving Rating (1-5)</label>
              <input type="number" min={1} max={5} value={feedback.problemRating} onChange={(e) => setFeedback({ ...feedback, problemRating: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Overall Rating (1-5)</label>
              <input type="number" min={1} max={5} value={feedback.overallRating} onChange={(e) => setFeedback({ ...feedback, overallRating: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Interview Result</label>
              <select value={feedback.result} onChange={(e) => setFeedback({ ...feedback, result: e.target.value })} className={inputCls}>
                <option>Selected</option><option>Rejected</option><option>On Hold</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Next Round Required</label>
              <select value={feedback.nextRoundRequired} onChange={(e) => setFeedback({ ...feedback, nextRoundRequired: e.target.value })} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Interview Feedback / Remarks</label>
              <input type="text" value={feedback.remarks} onChange={(e) => setFeedback({ ...feedback, remarks: e.target.value })} className={inputCls} />
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            <CalendarClock size={16} />
            {editId ? 'Update Interview' : 'Schedule Interview'}
          </button>
          {editId && (
            <>
              <button
                type="button"
                onClick={() => handleSave('Rescheduled')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold cursor-pointer"
              >
                Reschedule
              </button>
              <button
                type="button"
                onClick={() => handleSave('Cancelled')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
              >
                <XCircle size={16} />
                Cancel Interview
              </button>
              <button
                type="button"
                onClick={handleFeedbackSubmit}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Send size={16} />
                Submit Feedback
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setForm(getInitialForm())}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}
