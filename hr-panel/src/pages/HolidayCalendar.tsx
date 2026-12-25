import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Download, Pencil, Power, Trash2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface HolidayRow {
  id: string;
  holiday_name: string;
  holiday_date: string;
  holiday_type: string;
  category: string;
  location: string;
  duration: string;
  status: string;
}

const statuses = ['All', 'Active', 'Inactive'];

export default function HolidayCalendar() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<HolidayRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/holidays`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.holidays)) setRows(d.holidays);
      })
      .catch(() => {
        toast.error('Unable to load holidays');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleToggleStatus = async (row: HolidayRow) => {
    const nextStatus = row.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch(`${baseUrl}/holidays/${row.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: nextStatus } : r)));
      toast.success(`${row.holiday_name} marked ${nextStatus}`);
    } catch {
      toast.error('Failed to update holiday status');
    }
  };

  const handleDelete = async (row: HolidayRow) => {
    if (!window.confirm(`Delete holiday ${row.holiday_name} (${row.id})?`)) return;
    try {
      const res = await fetch(`${baseUrl}/holidays/${row.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Holiday ${row.id} deleted`);
    } catch {
      toast.error('Failed to delete holiday');
    }
  };

  const handleExport = () => {
    const headers = ['ID', 'Holiday Name', 'Date', 'Type', 'Category', 'Location', 'Duration', 'Status'];
    const csvRows = [
      headers.join(','),
      ...filtered.map((r) =>
        [
          r.id,
          r.holiday_name,
          String(r.holiday_date).slice(0, 10),
          r.holiday_type,
          r.category,
          r.location,
          r.duration,
          r.status,
        ].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'holiday_calendar.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Holiday calendar exported');
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  if (loading) {
    return <PageLoader text="Loading holiday calendar..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Holiday Calendar</h1>
          <p className="text-sm text-slate-500 mt-1">Manage national, festival, and company-wide holidays.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition cursor-pointer"
          >
            <Download size={16} />
            Export
          </button>
          <button
            onClick={() => navigate('/add-holiday')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            <Plus size={16} />
            Add Holiday
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${statusFilter === s ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search holidays..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Holiday ID</th>
                <th className="py-3 px-4">Holiday Name</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No holidays found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.holiday_name}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.holiday_date ? String(row.holiday_date).slice(0, 10) : '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.holiday_type}</td>
                    <td className="py-3 px-4 text-slate-600">{row.category}</td>
                    <td className="py-3 px-4 text-slate-600">{row.location || 'All'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                          }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/add-holiday?edit=${row.id}`)} title="Edit Holiday" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer">
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(row)}
                          title={row.status === 'Active' ? 'Deactivate' : 'Activate'}
                          className={`p-1.5 rounded-lg cursor-pointer ${row.status === 'Active' ? 'text-emerald-600 hover:bg-emerald-50' : 'text-amber-600 hover:bg-amber-50'
                            }`}
                        >
                          <Power size={15} />
                        </button>
                        <button onClick={() => handleDelete(row)} title="Delete Holiday" className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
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
