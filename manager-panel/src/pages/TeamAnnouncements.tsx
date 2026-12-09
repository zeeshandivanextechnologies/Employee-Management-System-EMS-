import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Megaphone,
  CheckCircle2,
  Clock,
  Archive,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  BellRing,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface AnnouncementItem {
  id: number | string;
  noticeCode?: string;
  title: string;
  category: string;
  priority: string;
  targetAudience: string;
  department: string;
  publishDate: string;
  expiryDate?: string;
  isPinned?: boolean;
  status: string;
  details?: Record<string, any>;
}

type TabKey = 'all' | 'published' | 'draft' | 'scheduled' | 'archived' | 'tracking';

export default function TeamAnnouncements() {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AnnouncementItem | null>(null);

  const loadData = async () => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/announcements`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const d = await res.json();
        setItems(d.data || d.announcements || []);
      }
    } catch {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getReadStats = (a: AnnouncementItem) => {
    const list = (a.details?.targetEmployees || []) as Array<{ id: string; name: string; read?: boolean; ack?: boolean }>;
    const read = list.filter((e) => e.read).length;
    return { total: list.length, read, unread: list.length - read, list };
  };

  const filtered = useMemo(() => {
    return items.filter((a) => {
      const st = (a.status || 'Published').toLowerCase();
      if (tab === 'published' && st !== 'published') return false;
      if (tab === 'draft' && st !== 'draft') return false;
      if (tab === 'scheduled' && st !== 'scheduled') return false;
      if (tab === 'archived' && st !== 'archived') return false;
      if (search && !a.title.toLowerCase().includes(search.toLowerCase()) && !(a.noticeCode || '').toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [items, tab, search]);

  const handleDelete = async (a: AnnouncementItem) => {
    if (!window.confirm(`Delete announcement "${a.title}"?`)) return;
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/announcements/${a.id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success('Announcement deleted');
        loadData();
      } else {
        toast.error('Failed to delete announcement');
      }
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Announcements</h1>
          <p className="text-sm text-slate-500 mt-1">Post team updates, track read status, and send reminders to pending members.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/announcements/create')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer shadow-sm"
        >
          <Plus size={16} /> Post Announcement
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'All Announcements', value: items.length, icon: <Megaphone size={20} />, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Published', value: items.filter((a) => a.status === 'Published').length, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Scheduled / Draft', value: items.filter((a) => a.status === 'Scheduled' || a.status === 'Draft').length, icon: <Clock size={20} />, color: 'text-amber-600 bg-amber-50' },
          { label: 'Archived', value: items.filter((a) => a.status === 'Archived').length, icon: <Archive size={20} />, color: 'text-slate-600 bg-slate-100' },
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
          { id: 'all', label: 'All Announcements' },
          { id: 'published', label: 'Published' },
          { id: 'draft', label: 'Draft' },
          { id: 'scheduled', label: 'Scheduled' },
          { id: 'archived', label: 'Archived' },
          { id: 'tracking', label: 'Read Status & Tracking' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as TabKey)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {tab !== 'tracking' ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <div className="relative max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search announcement title or ID..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Publish Date</th>
                  <th className="px-4 py-3 font-semibold">Read Status</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">Loading announcements...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">No announcements found.</td></tr>
                ) : (
                  filtered.map((a, idx) => {
                    const rs = getReadStats(a);
                    return (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{a.title}</div>
                          <div className="text-xs text-slate-400">{a.noticeCode || a.id} · {a.targetAudience}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{a.category}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            a.priority === 'Urgent' ? 'bg-rose-50 text-rose-700' : a.priority === 'Important' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {a.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{a.publishDate}</td>
                        <td className="px-4 py-3 font-semibold text-indigo-600">{rs.read}/{rs.total}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            a.status === 'Published' ? 'bg-emerald-50 text-emerald-700' : a.status === 'Draft' ? 'bg-slate-100 text-slate-600' : 'bg-amber-50 text-amber-700'
                          }`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            <button onClick={() => setSelected(a)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="View Details"><Eye size={16} /></button>
                            <button onClick={() => navigate(`/announcements/edit/${a.id}`)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="Edit"><Pencil size={16} /></button>
                            <button onClick={() => handleDelete(a)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer" title="Delete"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-slate-900">Announcement Read Status &amp; Tracking</h2>
          <div className="divide-y divide-slate-100">
            {items.map((a) => {
              const rs = getReadStats(a);
              return (
                <div key={a.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">{a.title}</div>
                    <div className="text-xs text-slate-400">{a.noticeCode || a.id} · {rs.read} Read · {rs.unread} Unread · {rs.total} Total</div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setSelected(a)} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">View Tracking</button>
                    {rs.unread > 0 && (
                      <button onClick={() => toast.success(`Reminder sent to ${rs.unread} unread employees`)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-semibold cursor-pointer">
                        <BellRing size={13} /> Send Reminder
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Announcement Details Modal */}
      {selected && (() => {
        const rs = getReadStats(selected);
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold">{selected.title}</h3>
                  <p className="text-xs text-indigo-100 mt-1">{selected.noticeCode || selected.id} · {selected.category} · {selected.priority} · {selected.status}</p>
                </div>
                <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
              </div>
              <div className="p-6 overflow-y-auto space-y-4 text-xs bg-slate-50/50">
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                  <h4 className="font-bold text-slate-900 text-sm">Description</h4>
                  <p className="text-slate-600 whitespace-pre-line">{selected.details?.description || selected.details?.shortSummary || 'No description provided.'}</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Read</span><strong className="text-emerald-600 text-sm">{rs.read}</strong></div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Unread</span><strong className="text-rose-600 text-sm">{rs.unread}</strong></div>
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200/80"><span className="text-slate-400 block">Total Target</span><strong className="text-slate-900 text-sm">{rs.total}</strong></div>
                </div>
                {rs.list.length > 0 && (
                  <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                    <h4 className="font-bold text-slate-900 text-sm">Employee Read Tracking</h4>
                    <div className="max-h-36 overflow-y-auto divide-y divide-slate-100">
                      {rs.list.map((e) => (
                        <div key={e.id} className="py-1.5 flex justify-between">
                          <span className="font-medium text-slate-800">{e.name}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${e.read ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                            {e.read ? 'Read' : 'Unread'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end gap-2">
                {rs.unread > 0 && (
                  <button onClick={() => toast.success(`Reminder sent to ${rs.unread} unread employees`)} className="px-4 py-2 rounded-xl bg-amber-50 text-amber-700 text-xs font-semibold cursor-pointer">
                    Send Reminder
                  </button>
                )}
                <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer">Close</button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
