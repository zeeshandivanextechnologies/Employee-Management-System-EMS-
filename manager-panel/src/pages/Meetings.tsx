import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Video,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface MeetingItem {
  id: number | string;
  meetingCode?: string;
  title: string;
  meetingType: string;
  meetingDate: string;
  startTime: string;
  endTime?: string;
  meetingLink?: string;
  location?: string;
  attendees?: Array<{ id?: string; name?: string }>;
  agenda?: string;
  momNotes?: string;
  status: string;
}

type TabKey = 'upcoming' | 'today' | 'completed' | 'cancelled';

export default function Meetings() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [meetings, setMeetings] = useState<MeetingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('upcoming');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<MeetingItem | null>(null);

  const loadMeetings = async () => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/meetings`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const d = await res.json();
        setMeetings(d.data || d.meetings || []);
      }
    } catch {
      toast.error('Failed to load meetings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeetings();
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    return meetings.filter((m) => {
      const st = (m.status || 'Scheduled').toLowerCase();
      if (tab === 'completed' && !st.includes('complet')) return false;
      if (tab === 'cancelled' && !st.includes('cancel')) return false;
      if (tab === 'today' && m.meetingDate !== todayStr) return false;
      if (tab === 'upcoming' && (st.includes('complet') || st.includes('cancel'))) return false;
      if (search && !m.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [meetings, tab, search, todayStr]);

  const handleCancelMeeting = async (m: MeetingItem) => {
    if (!window.confirm(`Cancel meeting "${m.title}"?`)) return;
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/meetings/${m.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      if (res.ok) {
        toast.success('Meeting cancelled');
        setSelected(null);
        loadMeetings();
      } else {
        toast.error('Failed to cancel meeting');
      }
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meetings</h1>
          <p className="text-sm text-slate-500 mt-1">Schedule team meetings, track attendance, agenda, and meeting minutes.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/meetings/schedule')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer shadow-sm"
        >
          <Plus size={16} /> Schedule Meeting
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Upcoming Meetings', value: meetings.filter((m) => !m.status.toLowerCase().includes('complet') && !m.status.toLowerCase().includes('cancel')).length, icon: <Video size={20} />, color: 'text-indigo-600 bg-indigo-50' },
          { label: "Today's Meetings", value: meetings.filter((m) => m.meetingDate === todayStr).length, icon: <CalendarDays size={20} />, color: 'text-blue-600 bg-blue-50' },
          { label: 'Completed', value: meetings.filter((m) => m.status.toLowerCase().includes('complet')).length, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Cancelled', value: meetings.filter((m) => m.status.toLowerCase().includes('cancel')).length, icon: <XCircle size={20} />, color: 'text-rose-600 bg-rose-50' },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">{c.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{String(c.value).padStart(2, '0')}</p>
            </div>
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>{c.icon}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'upcoming', label: 'Upcoming Meetings' },
          { id: 'today', label: "Today's Meetings" },
          { id: 'completed', label: 'Completed Meetings' },
          { id: 'cancelled', label: 'Cancelled Meetings' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search meeting title..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold w-12">#</th>
                <th className="px-4 py-3 font-semibold">Meeting Title</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading meetings...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No meetings found.</td></tr>
              ) : (
                filtered.map((m, idx) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{m.title}</div>
                      <div className="text-xs text-slate-400">{m.meetingType} · {m.location || 'Online'}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{m.meetingDate}</td>
                    <td className="px-4 py-3 text-slate-600">{m.startTime}{m.endTime ? ` - ${m.endTime}` : ''}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        m.status.toLowerCase().includes('complet')
                          ? 'bg-emerald-50 text-emerald-700'
                          : m.status.toLowerCase().includes('cancel')
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-indigo-50 text-indigo-700'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => setSelected(m)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="View Details"><Eye size={16} /></button>
                        <button onClick={() => navigate(`/meetings/edit/${m.id}`)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="Edit Meeting"><Pencil size={16} /></button>
                        <button onClick={() => handleCancelMeeting(m)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer" title="Cancel Meeting"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Meeting Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold">{selected.title}</h3>
                <p className="text-xs text-indigo-100 mt-1">
                  {selected.meetingDate} · {selected.startTime}{selected.endTime ? ` - ${selected.endTime}` : ''} · {selected.meetingType}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs bg-slate-50/50">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Meeting Code</span><strong className="text-slate-900 mt-0.5 block">{selected.meetingCode || selected.id}</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Date</span><strong className="text-slate-900 mt-0.5 block">{selected.meetingDate}</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Time</span><strong className="text-slate-900 mt-0.5 block">{selected.startTime}{selected.endTime ? ` - ${selected.endTime}` : ''}</strong></div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Status</span><strong className="text-indigo-600 mt-0.5 block">{selected.status}</strong></div>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">Agenda &amp; Meeting Minutes</h4>
                <p className="text-slate-600 whitespace-pre-line">{selected.agenda || 'No agenda provided.'}</p>
                {selected.momNotes && <p className="text-slate-500 pt-2 border-t border-slate-100 whitespace-pre-line">{selected.momNotes}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                  <h4 className="font-bold text-slate-900 text-sm">Location &amp; Link</h4>
                  <p><span className="text-slate-400">Type:</span> <strong className="text-slate-800">{selected.meetingType}</strong></p>
                  <p><span className="text-slate-400">Location:</span> <strong className="text-slate-800">{selected.location || 'Online'}</strong></p>
                  {selected.meetingLink && (
                    <p>
                      <span className="text-slate-400">Meeting Link:</span>{' '}
                      <a href={selected.meetingLink} target="_blank" rel="noreferrer" className="text-indigo-600 font-semibold hover:underline">
                        Join Meeting
                      </a>
                    </p>
                  )}
                </div>
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                  <h4 className="font-bold text-slate-900 text-sm">Participants ({selected.attendees?.length || 0})</h4>
                  {!selected.attendees || selected.attendees.length === 0 ? (
                    <p className="text-slate-400">No participants listed.</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                      {selected.attendees.map((a, i) => (
                        <span key={a.id || i} className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold">
                          {a.name || String(a)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end gap-2">
              <button onClick={() => navigate(`/meetings/edit/${selected.id}`)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">Edit Meeting</button>
              <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
