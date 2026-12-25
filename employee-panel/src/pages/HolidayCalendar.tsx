import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Download, Search, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface HolidayRow {
  id: string;
  holiday_name: string;
  holiday_date: string;
  holiday_type: string;
  applicable_branch?: string;
  description?: string;
  status?: string;
}

const TYPES = ['All', 'National', 'Festival', 'Optional', 'Company'];

export default function HolidayCalendar() {
  const baseUrl = API_BASE;

  const [rows, setRows] = useState<HolidayRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/holidays`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.holidays || d?.data || [];
        if (Array.isArray(list)) setRows(list);
      })
      .catch(() => toast.error('Unable to load holiday calendar'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const filtered = rows.filter((r) => {
    const matchesType = typeFilter === 'All' || r.holiday_type === typeFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      (r.holiday_name || '').toLowerCase().includes(q) ||
      (r.holiday_type || '').toLowerCase().includes(q) ||
      (r.applicable_branch || '').toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  const getDayName = (dateStr: string) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' });
  };

  const handleDownload = () => {
    if (filtered.length === 0) {
      toast.error('No holidays to download');
      return;
    }
    const headers = ['Sr No', 'Holiday Name', 'Date', 'Day', 'Type', 'Branch'];
    const csvRows = [
      headers.join(','),
      ...filtered.map((r, i) =>
        [
          i + 1,
          `"${(r.holiday_name || '').replace(/"/g, '""')}"`,
          String(r.holiday_date || '').slice(0, 10),
          getDayName(r.holiday_date),
          r.holiday_type || 'Company',
          `"${(r.applicable_branch || 'All Branches').replace(/"/g, '""')}"`,
        ].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Holiday_Calendar_${new Date().getFullYear()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Holiday Calendar downloaded');
  };

  if (loading) {
    return <PageLoader text="Loading holiday calendar..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Holiday Calendar</h1>
          <p className="text-sm text-slate-500 mt-1">Company holidays and optional festival offs.</p>
        </div>
        <button
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Download size={16} />
          Download Calendar
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${typeFilter === t ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search holidays..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Calendar size={14} className="text-sky-600" />
            {filtered.length} Holidays
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Holiday Name</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Day</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Branch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading holidays...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No holidays found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id || idx} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{row.holiday_name}</td>
                    <td className="py-3 px-4 text-slate-600">{String(row.holiday_date || '').slice(0, 10)}</td>
                    <td className="py-3 px-4 text-slate-600">{getDayName(row.holiday_date)}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700">
                        {row.holiday_type || 'Company'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.applicable_branch || 'All Branches'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
