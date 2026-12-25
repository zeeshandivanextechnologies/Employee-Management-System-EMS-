import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, RotateCcw, X, ArrowLeft } from 'lucide-react';
import { API_BASE } from '../services/api';
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

function getInitialForm() {
  return {
    holidayId: '',
    holidayName: '',
    holidayDate: '',
    holidayType: '',
    category: '',
    department: '',
    location: '',
    employeeType: '',
    description: '',
    duration: '',
    startTime: '',
    endTime: '',
    recurring: '',
    repeatEveryYear: '',
    status: '',
  };
}

export default function AddHolidayPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ departments: [] as string[], branches: [] as string[] });
  const [form, setForm] = useState(getInitialForm);

  const baseUrl =
    API_BASE;

  useEffect(() => {
    setLoading(true);
    const promises: Promise<any>[] = [
      fetch(`${baseUrl}/employees/meta`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setMeta({ departments: d.departments || [], branches: d.branches || [] });
        })
        .catch(() => { }),
    ];

    if (editId) {
      promises.push(
        fetch(`${baseUrl}/holidays/${editId}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            const h = d?.holiday;
            if (h) {
              setForm((prev) => ({
                ...prev,
                ...(h.details || {}),
                holidayId: h.id,
                holidayName: h.holiday_name || '',
                holidayDate: h.holiday_date ? String(h.holiday_date).slice(0, 10) : '',
                holidayType: h.holiday_type || prev.holidayType,
                category: h.category || prev.category,
                department: h.department || prev.department,
                location: h.location || prev.location,
                duration: h.duration || prev.duration,
                status: h.status || prev.status,
              }));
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/holidays/${editId}` : `${baseUrl}/holidays`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save holiday');
        return;
      }
      toast.success(
        editId
          ? `Holiday ${editId} updated!`
          : `Holiday ${data?.holiday?.id || ''} added!`
      );
      navigate('/holidays');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading holiday form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/holidays')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Edit Holiday (${editId})` : 'Add Holiday'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Configure company, national, or optional holidays in the calendar.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Holiday ID (Auto Generated)</label>
              <input type="text" readOnly value={form.holidayId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Holiday Name *</label>
              <input type="text" required value={form.holidayName} onChange={(e) => setField('holidayName', e.target.value)} placeholder="e.g. Republic Day" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Holiday Date *</label>
              <input type="date" required value={form.holidayDate} onChange={(e) => setField('holidayDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Holiday Type</label>
              <select value={form.holidayType} onChange={(e) => setField('holidayType', e.target.value)} className={inputCls}>
                <option>National</option><option>Regional</option><option>Festival</option><option>Company Holiday</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Holiday Category</label>
              <select value={form.category} onChange={(e) => setField('category', e.target.value)} className={inputCls}>
                <option>Public Holiday</option><option>Optional Holiday</option><option>Restricted Holiday</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <select value={form.department} onChange={(e) => setField('department', e.target.value)} className={inputCls}>
                <option>All Departments</option>
                {meta.departments.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Applicable Location</label>
              <select value={form.location} onChange={(e) => setField('location', e.target.value)} className={inputCls}>
                <option>All Locations</option>
                {meta.branches.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Applicable Employee Type</label>
              <select value={form.employeeType} onChange={(e) => setField('employeeType', e.target.value)} className={inputCls}>
                <option>All Employees</option><option>Full Time</option><option>Part Time</option><option>Contract</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Holiday Duration</label>
              <select value={form.duration} onChange={(e) => setField('duration', e.target.value)} className={inputCls}>
                <option>Full Day</option><option>Half Day</option>
              </select>
            </div>
            {form.duration === 'Half Day' && (
              <>
                <div>
                  <label className={labelCls}>Holiday Start Time</label>
                  <input type="time" value={form.startTime} onChange={(e) => setField('startTime', e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Holiday End Time</label>
                  <input type="time" value={form.endTime} onChange={(e) => setField('endTime', e.target.value)} className={inputCls} />
                </div>
              </>
            )}
            <div>
              <label className={labelCls}>Recurring Holiday</label>
              <select value={form.recurring} onChange={(e) => setField('recurring', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Repeat Every Year</label>
              <select value={form.repeatEveryYear} onChange={(e) => setField('repeatEveryYear', e.target.value)} className={inputCls}>
                <option>Yes</option><option>No</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Holiday Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Active</option><option>Inactive</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Holiday Description</label>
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
            <CalendarDays size={16} />
            {submitting ? 'Saving...' : editId ? 'Update Holiday' : 'Save Holiday'}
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
            onClick={() => navigate('/holidays')}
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
