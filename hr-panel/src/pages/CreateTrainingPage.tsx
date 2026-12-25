import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { GraduationCap, RotateCcw, X, ArrowLeft } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

function getInitialForm() {
  return {
    trainingId: '',
    title: '',
    category: '',
    trainerName: '',
    trainingMode: '',
    department: '',
    startDate: '',
    endDate: '',
    duration: '',
    maxParticipants: 0,
    mandatory: '',
    certification: '',
    status: '',
    meetingLink: '',
    description: '',
  };
}

export default function CreateTrainingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<string[]>([]);
  const [form, setForm] = useState(getInitialForm);

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    const promises: Promise<any>[] = [
      fetch(`${baseUrl}/employees/meta`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (Array.isArray(d?.departments)) setDepartments(d.departments);
        })
        .catch(() => { }),
    ];

    if (editId) {
      promises.push(
        fetch(`${baseUrl}/trainings/${editId}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            const t = d?.training;
            if (t) {
              setForm((prev) => ({
                ...prev,
                ...(t.details || {}),
                trainingId: t.id,
                title: t.title || '',
                category: t.category || prev.category,
                trainerName: t.trainer_name || '',
                trainingMode: t.training_mode || prev.trainingMode,
                department: t.department || prev.department,
                startDate: t.start_date ? String(t.start_date).slice(0, 10) : '',
                endDate: t.end_date ? String(t.end_date).slice(0, 10) : '',
                duration: t.duration || prev.duration,
                status: t.status || prev.status,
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/trainings/${editId}` : `${baseUrl}/trainings`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save training');
        return;
      }
      toast.success(
        editId
          ? `Training ${editId} updated!`
          : `Training ${data?.training?.id || ''} created!`
      );
      navigate('/training');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading training form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/training')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Edit Training (${editId})` : 'Create Training'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Schedule technical workshops, cloud certifications, and compliance sessions.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Training ID</label>
              <input type="text" readOnly value={form.trainingId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Program Title *</label>
              <input type="text" required value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="e.g. React Native & TypeScript" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select value={form.category} onChange={(e) => setField('category', e.target.value)} className={inputCls}>
                <option>Frontend</option>
                <option>Backend</option>
                <option>Cloud &amp; DevOps</option>
                <option>Cybersecurity</option>
                <option>Soft Skills</option>
                <option>POSH &amp; Compliance</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Trainer / Instructor Name</label>
              <input type="text" value={form.trainerName} onChange={(e) => setField('trainerName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Training Mode</label>
              <select value={form.trainingMode} onChange={(e) => setField('trainingMode', e.target.value)} className={inputCls}>
                <option>Online</option><option>Offline</option><option>Hybrid</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Target Department</label>
              <select value={form.department} onChange={(e) => setField('department', e.target.value)} className={inputCls}>
                <option>All Departments</option>
                {departments.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Start Date</label>
              <input type="date" value={form.startDate} onChange={(e) => setField('startDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>End Date</label>
              <input type="date" value={form.endDate} onChange={(e) => setField('endDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Duration</label>
              <input type="text" value={form.duration} onChange={(e) => setField('duration', e.target.value)} placeholder="e.g. 12 Hours" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Max Participants</label>
              <input type="number" min={1} value={form.maxParticipants} onChange={(e) => setField('maxParticipants', Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Mandatory</label>
              <select value={form.mandatory} onChange={(e) => setField('mandatory', e.target.value)} className={inputCls}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Certification Provided</label>
              <select value={form.certification} onChange={(e) => setField('certification', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Upcoming</option><option>Ongoing</option><option>Completed</option><option>Cancelled</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Training / Meeting Link (Optional)</label>
              <input
                type="url"
                value={form.meetingLink || ''}
                onChange={(e) => setField('meetingLink', e.target.value)}
                placeholder="https://meet.google.com/... or Zoom/Teams link"
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Description / Agenda</label>
              <input type="text" value={form.description} onChange={(e) => setField('description', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            <GraduationCap size={16} />
            {submitting ? 'Saving...' : editId ? 'Update Training' : 'Create Training'}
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
            onClick={() => navigate('/training')}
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
