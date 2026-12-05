import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Plus,
  Search,
  Users,
  Video,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl =
  (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
  'http://localhost:5000/api/v1';

interface Meeting {
  id: number;
  meetingCode: string;
  title: string;
  meetingType: string;
  meetingDate: string;
  startTime: string;
  endTime: string;
  meetingLink: string;
  location: string;
  organizerId?: number | null;
  organizerName: string;
  department: string;
  attendees: { employeeId?: number; name: string; email?: string }[];
  agenda: string;
  momNotes: string;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
}

const STATUS_BADGE: Record<string, string> = {
  Scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

function getStoredUser(): { id?: number; fullName?: string; name?: string } {
  try {
    const raw = localStorage.getItem('employeeUser') || localStorage.getItem('ems_user');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function Meetings() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [search, setSearch] = useState('');

  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const user = useMemo(() => getStoredUser(), []);

  const [form, setForm] = useState({
    title: '',
    meetingType: 'Daily Standup',
    meetingDate: new Date().toISOString().slice(0, 10),
    startTime: '10:00',
    endTime: '10:30',
    location: 'Google Meet',
    meetingLink: '',
    agenda: '',
  });

  const loadMeetings = async () => {
    setLoading(true);
    try {
      const query = user.id ? `?employeeId=${encodeURIComponent(user.id)}` : '';
      const res = await fetch(`${baseUrl}/meetings${query}`);
      const data = await res.json();
      if (data.success) {
        setMeetings(data.data || []);
      } else {
        toast.error(data.message || 'Failed to load meetings');
      }
    } catch {
      toast.error('Unable to load meetings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeetings();
  }, []);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.meetingDate || !form.startTime) {
      toast.error('Title, Date, and Start Time are required');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${baseUrl}/meetings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          title: form.title.trim(),
          organizerId: user.id || null,
          organizerName: user.fullName || user.name || 'Employee',
          department: 'All',
          status: 'Scheduled',
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'Failed to schedule');
      toast.success('Meeting scheduled');
      setScheduleOpen(false);
      setForm({
        title: '',
        meetingType: 'Daily Standup',
        meetingDate: new Date().toISOString().slice(0, 10),
        startTime: '10:00',
        endTime: '10:30',
        location: 'Google Meet',
        meetingLink: '',
        agenda: '',
      });
      loadMeetings();
    } catch (err: any) {
      toast.error(err.message || 'Failed to schedule meeting');
    } finally {
      setSaving(false);
    }
  };

  const handleJoin = (m: Meeting) => {
    if (m.meetingLink) {
      window.open(m.meetingLink, '_blank', 'noopener,noreferrer');
    } else {
      toast('No online meeting link provided for this meeting');
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return meetings.filter((m) => {
      if (tab === 'upcoming' && m.status !== 'Scheduled' && m.status !== 'In Progress') {
        return false;
      }
      if (tab === 'past' && m.status !== 'Completed' && m.status !== 'Cancelled') {
        return false;
      }
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.meetingType.toLowerCase().includes(q) ||
        m.organizerName.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q)
      );
    });
  }, [meetings, tab, search]);

  const today = new Date().toISOString().slice(0, 10);
  const stats = useMemo(() => {
    return {
      upcoming: meetings.filter((m) => m.status === 'Scheduled' || m.status === 'In Progress')
        .length,
      todayCount: meetings.filter((m) => m.meetingDate === today).length,
      completed: meetings.filter((m) => m.status === 'Completed').length,
    };
  }, [meetings, today]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meetings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Your scheduled team standups, 1-on-1s, sprint reviews, and MoM notes.
          </p>
        </div>
        <button
          onClick={() => setScheduleOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-medium hover:bg-sky-700 transition-colors shadow-sm"
        >
          <Plus size={16} />
          Schedule Meeting
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Upcoming Meetings</p>
          <p className="text-2xl font-bold text-sky-600 mt-1">{stats.upcoming}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Today</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.todayCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Completed</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.completed}</p>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {(
            [
              { key: 'upcoming', label: 'Upcoming' },
              { key: 'past', label: 'Past' },
              { key: 'all', label: 'All' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                tab === item.key
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search meetings..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
          />
        </div>
      </div>

      {/* Meetings List */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
            Loading meetings...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center text-sm text-slate-500">
            No meetings found in this view.
          </div>
        ) : (
          filtered.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:border-slate-300 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base font-semibold text-slate-900">{m.title}</h3>
                  <span
                    className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                      STATUS_BADGE[m.status] || 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {m.status}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {m.meetingType}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={13} />
                    {m.meetingDate}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={13} />
                    {m.startTime}
                    {m.endTime ? ` - ${m.endTime}` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Video size={13} />
                    {m.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users size={13} />
                    Organizer: {m.organizerName}
                  </span>
                </div>

                {m.agenda && (
                  <p className="text-xs text-slate-600 line-clamp-2 pt-1">{m.agenda}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setSelectedMeeting(m)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  <FileText size={14} />
                  Details / MoM
                </button>
                {m.status !== 'Completed' && m.status !== 'Cancelled' && (
                  <button
                    onClick={() => handleJoin(m)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-sky-600 text-white hover:bg-sky-700"
                  >
                    Join Meeting
                    <ExternalLink size={13} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Details / MoM Modal */}
      {selectedMeeting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{selectedMeeting.title}</h2>
                <p className="text-xs text-slate-500">
                  {selectedMeeting.meetingCode} • {selectedMeeting.meetingType}
                </p>
              </div>
              <button
                onClick={() => setSelectedMeeting(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="text-slate-400 block">Date & Time</span>
                  <span className="font-medium text-slate-800">
                    {selectedMeeting.meetingDate} • {selectedMeeting.startTime}
                    {selectedMeeting.endTime ? ` - ${selectedMeeting.endTime}` : ''}
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <span className="text-slate-400 block">Location / Platform</span>
                  <span className="font-medium text-slate-800">{selectedMeeting.location}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">Agenda</h4>
                <p className="text-slate-700 whitespace-pre-line">
                  {selectedMeeting.agenda || 'No agenda specified.'}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1">
                  Minutes of Meeting (MoM)
                </h4>
                <p className="text-slate-700 whitespace-pre-line bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedMeeting.momNotes || 'No MoM notes added yet.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Meeting Modal */}
      {scheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Schedule Team Meeting</h2>
              <button
                onClick={() => setScheduleOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSchedule} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Meeting Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Frontend Sync"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Type</label>
                  <select
                    value={form.meetingType}
                    onChange={(e) => setForm({ ...form, meetingType: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  >
                    <option value="Daily Standup">Daily Standup</option>
                    <option value="Sprint Planning">Sprint Planning</option>
                    <option value="1-on-1">1-on-1</option>
                    <option value="Client Call">Client Call</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={form.meetingDate}
                    onChange={(e) => setForm({ ...form, meetingDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Start Time *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Meeting Link (URL)
                </label>
                <input
                  type="url"
                  value={form.meetingLink}
                  onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Agenda</label>
                <textarea
                  rows={2}
                  value={form.agenda}
                  onChange={(e) => setForm({ ...form, agenda: e.target.value })}
                  placeholder="What will be discussed?"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setScheduleOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Scheduling...' : 'Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
