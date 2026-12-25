import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

const CATEGORIES = [
  'Company Townhall',
  'Policy Update',
  'IT & Security',
  'Release & Engineering',
  'HR & Benefits',
  'Holiday & Events',
  'General Notice',
];

const PRIORITIES = ['Normal', 'Important', 'Urgent'];
const AUDIENCES = ['All Employees', 'Engineering Only', 'Department Specific', 'Managers & Leads'];
const STATUSES = ['Published', 'Draft', 'Archived'];

export default function PostNoticePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const baseUrl = API_BASE;

  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);

  const [noticeCode, setNoticeCode] = useState(() => `NTC-${Date.now().toString().slice(-6)}`);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [department, setDepartment] = useState('');
  const [publishDate, setPublishDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expiryDate, setExpiryDate] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [status, setStatus] = useState('');
  const [postedBy, setPostedBy] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [actionLink, setActionLink] = useState('');

  useEffect(() => {
    fetch(`${baseUrl}/account`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.data?.fullName) setPostedBy(res.data.fullName);
      })
      .catch(() => { });

    fetch(`${baseUrl}/employees/meta`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const list = res?.departments || res?.data?.departments;
        if (Array.isArray(list)) {
          setDepartments(list);
        }
      })
      .catch(() => { });
  }, [baseUrl]);

  useEffect(() => {
    if (!editId) return;
    setLoading(true);
    fetch(`${baseUrl}/announcements/${encodeURIComponent(editId)}`)
      .then((r) => r.json())
      .then((res) => {
        if (!res?.success || !res?.data) {
          toast.error(res?.message || 'Notice not found');
          return;
        }
        const d = res.data;
        setNoticeCode(d.noticeCode || editId);
        setTitle(d.title || '');
        setCategory(d.category || 'Company Townhall');
        setPriority(d.priority || 'Normal');
        setTargetAudience(d.targetAudience || 'All Employees');
        setDepartment(d.department || '');
        setPublishDate(d.publishDate || '');
        setExpiryDate(d.expiryDate || '');
        setIsPinned(Boolean(d.isPinned));
        setStatus(d.status || 'Published');
        setPostedBy(d.details?.postedBy || 'HR & Admin Team');
        setSummary(d.details?.summary || '');
        setContent(d.details?.content || '');
        setActionLink(d.details?.actionLink || '');
      })
      .catch(() => toast.error('Failed to load notice'))
      .finally(() => setLoading(false));
  }, [editId, baseUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category) {
      toast.error('Notice Title and Category are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        noticeCode,
        title: title.trim(),
        category,
        priority,
        targetAudience,
        department: targetAudience === 'Department Specific' ? department : '',
        publishDate,
        expiryDate: expiryDate || null,
        isPinned,
        status,
        details: {
          postedBy: postedBy.trim(),
          summary: summary.trim(),
          content: content.trim(),
          actionLink: actionLink.trim(),
        },
      };

      const url = editId
        ? `${baseUrl}/announcements/${encodeURIComponent(editId)}`
        : `${baseUrl}/announcements`;
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to save notice');
      }
      toast.success(editId ? 'Notice updated' : 'Notice posted');
      navigate('/announcements');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save notice');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading notice details..." />;
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/announcements')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? 'Edit Notice' : 'Post New Notice'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Publish company-wide announcements, policy updates, IT alerts, or release notes.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Notice ID (Auto)</label>
              <input type="text" value={noticeCode} readOnly className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Notice Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Q4 Engineering Townhall & Security Patch"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputCls}>
                {PRIORITIES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Target Audience</label>
              <select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} className={inputCls}>
                {AUDIENCES.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </div>
            {targetAudience === 'Department Specific' && (
              <div>
                <label className={labelCls}>Target Department</label>
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls}>
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className={labelCls}>Posted By</label>
              <input
                type="text"
                value={postedBy}
                onChange={(e) => setPostedBy(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Publish Date</label>
              <input type="date" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Expiry Date (Optional)</label>
              <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Short Summary</label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief 1-line summary shown in notifications..."
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Notice Content / Details</label>
              <textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write full announcement details, policy links, or action items..."
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Reference / Meeting Link (Optional)</label>
              <input
                type="url"
                value={actionLink}
                onChange={(e) => setActionLink(e.target.value)}
                placeholder="https://meet.google.com/..."
                className={inputCls}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="isPinned"
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
              />
              <label htmlFor="isPinned" className="text-sm font-medium text-slate-700">
                Pin this notice to top
              </label>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/announcements')}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : editId ? 'Update Notice' : 'Post Notice'}
          </button>
        </div>
      </form>
    </div>
  );
}
