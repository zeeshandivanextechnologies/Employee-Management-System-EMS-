import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Megaphone, Search, Eye, X, Loader2, ExternalLink } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

export default function Announcements() {
  const baseUrl = API_BASE;

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/announcements`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.data || [];
        if (Array.isArray(list)) {
          setRows(list.filter((n: any) => n.status === 'Published'));
        }
      })
      .catch(() => toast.error('Failed to load announcements'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  useEffect(() => {
    document.body.style.overflow = selected ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selected]);

  const filtered = rows.filter((r) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      (r.title || '').toLowerCase().includes(q) ||
      (r.category || '').toLowerCase().includes(q) ||
      (r.noticeCode || '').toLowerCase().includes(q)
    );
  });

  if (loading) {
    return <PageLoader text="Loading announcements..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Announcements</h1>
        <p className="text-sm text-slate-500 mt-1">Company-wide notices, policy updates, and IT alerts.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search announcements..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Megaphone size={14} className="text-sky-600" />
            {filtered.length} Notices
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Notice ID</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Publish Date</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading announcements...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No announcements published yet.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {row.noticeCode}
                      {row.isPinned && (
                        <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                          Pinned
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.title}</td>
                    <td className="py-3 px-4 text-slate-600">{row.category}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.priority === 'Urgent'
                          ? 'bg-rose-50 text-rose-700'
                          : row.priority === 'Important'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-700'
                          }`}
                      >
                        {row.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.publishDate || '—'}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelected(row)}
                        title="View Notice"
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

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-sky-600 bg-sky-50 px-2.5 py-0.5 rounded-full">{selected.category}</span>
                  <span className="text-xs text-slate-400">{selected.publishDate}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-1.5">{selected.title}</h3>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              {selected.details?.summary && (
                <p className="font-medium text-slate-800">{selected.details.summary}</p>
              )}
              <p className="text-slate-600 text-xs leading-relaxed whitespace-pre-line">
                {selected.details?.content || 'No additional details provided.'}
              </p>
              <div className="text-xs text-slate-400 pt-2 border-t border-slate-100">
                Posted by: <strong className="text-slate-600">{selected.details?.postedBy || 'HR & Admin Team'}</strong>
              </div>
              {selected.details?.actionLink && (
                <a
                  href={selected.details.actionLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
                >
                  <ExternalLink size={14} /> Open Reference Link
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
