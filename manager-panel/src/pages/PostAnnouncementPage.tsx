import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeItem {
  id: string;
  name: string;
  department: string;
}

interface SquadItem {
  id: string;
  name: string;
  members: Array<{ employeeId: string; employeeName: string }>;
}

const initialForm = {
  title: '',
  category: 'Team Meeting',
  priority: 'Normal',
  targetAudience: 'My Team',
  department: '',
  squadId: '',
  publishDate: new Date().toISOString().slice(0, 10),
  publishTime: '10:00',
  expiryDate: '',
  shortSummary: '',
  description: '',
  meetingLink: '',
  isPinned: false,
  requireAck: false,
  status: 'Published',
};

export default function PostAnnouncementPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [form, setForm] = useState(initialForm);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [squads, setSquads] = useState<SquadItem[]>([]);
  const [selectedEmpIds, setSelectedEmpIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/employees`, { headers }),
      fetch(`${baseUrl}/squads`, { headers }),
      id ? fetch(`${baseUrl}/announcements/${id}`, { headers }) : Promise.resolve(null),
    ])
      .then(async ([eRes, sRes, aRes]) => {
        if (eRes.ok) {
          const ed = await eRes.json();
          setEmployees(ed.employees || []);
        }
        if (sRes.ok) {
          const sd = await sRes.json();
          setSquads(sd.squads || []);
        }
        if (aRes && aRes.ok) {
          const ad = await aRes.json();
          const a = ad.data || ad.announcement;
          if (a) {
            const d = a.details || {};
            setForm({
              title: a.title || '',
              category: a.category || 'Team Meeting',
              priority: a.priority || 'Normal',
              targetAudience: a.targetAudience || 'My Team',
              department: a.department || '',
              squadId: d.squadId || '',
              publishDate: a.publishDate || initialForm.publishDate,
              publishTime: d.publishTime || '10:00',
              expiryDate: a.expiryDate || '',
              shortSummary: d.shortSummary || '',
              description: d.description || '',
              meetingLink: d.meetingLink || '',
              isPinned: Boolean(a.isPinned),
              requireAck: Boolean(d.requireAck),
              status: a.status || 'Published',
            });
            if (Array.isArray(d.targetEmployeeIds)) setSelectedEmpIds(d.targetEmployeeIds);
          }
        }
      })
      .catch(() => toast.error('Failed to load announcement form data'))
      .finally(() => setLoading(false));
  }, [id, baseUrl]);

  const handleSquadChange = (squadId: string) => {
    setForm((p) => ({ ...p, squadId }));
    const sq = squads.find((s) => s.id === squadId);
    if (sq) {
      setSelectedEmpIds(sq.members.map((m) => m.employeeId));
    }
  };

  const toggleEmp = (empId: string) => {
    setSelectedEmpIds((p) => (p.includes(empId) ? p.filter((x) => x !== empId) : [...p, empId]));
  };

  const handleSubmit = async (statusOverride?: string) => {
    if (!form.title.trim()) {
      toast.error('Announcement Title is required');
      return;
    }
    const token = localStorage.getItem('ems_token');
    const url = id ? `${baseUrl}/announcements/${id}` : `${baseUrl}/announcements`;
    const method = id ? 'PUT' : 'POST';

    const targetEmployees = employees
      .filter((e) => selectedEmpIds.includes(e.id))
      .map((e) => ({ id: e.id, name: e.name, read: false, ack: false }));

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: form.title.trim(),
          category: form.category,
          priority: form.priority,
          targetAudience: form.targetAudience,
          department: form.department || 'All',
          publishDate: form.publishDate,
          expiryDate: form.expiryDate || null,
          isPinned: form.isPinned,
          status: statusOverride || form.status,
          details: {
            squadId: form.squadId,
            publishTime: form.publishTime,
            shortSummary: form.shortSummary,
            description: form.description,
            meetingLink: form.meetingLink,
            requireAck: form.requireAck,
            targetEmployeeIds: selectedEmpIds,
            targetEmployees,
          },
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d?.message || d?.error || 'Failed to save announcement');
        return;
      }
      toast.success(id ? 'Announcement updated' : 'Announcement saved');
      navigate('/announcements');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading announcement form...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full pb-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/announcements')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{id ? 'Edit Announcement' : 'Post Announcement'}</h1>
          <p className="text-sm text-slate-500">Share team updates, meeting reminders, and track employee read status.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 text-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Announcement Title *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Sprint Review Meeting" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option>Team Meeting</option>
              <option>Project Update</option>
              <option>Deadline</option>
              <option>Technical Update</option>
              <option>Team Event</option>
              <option>Reminder</option>
              <option>General</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Priority</label>
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option>Normal</option>
              <option>Important</option>
              <option>Urgent</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Target Audience</label>
            <select value={form.targetAudience} onChange={(e) => setForm({ ...form, targetAudience: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option>My Team</option>
              <option>Selected Squad</option>
              <option>Selected Employees</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Team / Squad</label>
            <select value={form.squadId} onChange={(e) => handleSquadChange(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="">-- Optional Squad --</option>
              {squads.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Publish Date</label>
            <input type="date" value={form.publishDate} onChange={(e) => setForm({ ...form, publishDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Publish Time</label>
            <input type="time" value={form.publishTime} onChange={(e) => setForm({ ...form, publishTime: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Expiry Date (Optional)</label>
            <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Meeting / Reference Link</label>
            <input value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Select Employees ({selectedEmpIds.length} selected)</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border border-slate-200 rounded-xl">
              {employees.map((emp) => (
                <label key={emp.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <input type="checkbox" checked={selectedEmpIds.includes(emp.id)} onChange={() => toggleEmp(emp.id)} className="accent-indigo-600" />
                  <span className="text-xs font-medium text-slate-800 truncate">{emp.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Short Summary</label>
            <input value={form.shortSummary} onChange={(e) => setForm({ ...form, shortSummary: e.target.value })} placeholder="Brief 1-line summary..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Announcement Details</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Full announcement details..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} className="w-4 h-4 accent-indigo-600" />
            <span className="text-xs font-semibold text-slate-700">Pin Announcement</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.requireAck} onChange={(e) => setForm({ ...form, requireAck: e.target.checked })} className="w-4 h-4 accent-indigo-600" />
            <span className="text-xs font-semibold text-slate-700">Require Acknowledgement</span>
          </label>
        </div>

        <div className="flex justify-between pt-4 border-t border-slate-100">
          <button type="button" onClick={() => handleSubmit('Draft')} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
            Save as Draft
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={() => navigate('/announcements')} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="button" onClick={() => handleSubmit('Published')} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
              {id ? 'Update Announcement' : 'Publish Announcement'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
