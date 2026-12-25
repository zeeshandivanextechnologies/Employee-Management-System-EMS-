import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Pencil, CheckCircle2, Trash2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface ExitClearanceRow {
  id: string;
  clearanceCode: string;
  employeeId: string;
  employeeName: string;
  department: string;
  lastWorkingDay: string;
  itClearance: string;
  assetClearance: string;
  financeClearance: string;
  hrClearance: string;
  relievingLetterStatus: string;
  status: string;
}

const statuses = ['All', 'In Progress', 'HR Pending', 'Completed'];

export default function ExitManagement() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<ExitClearanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/exit-clearances`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.data)) setRows(d.data);
      })
      .catch(() => {
        toast.error('Unable to load exit clearances');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleComplete = async (row: ExitClearanceRow) => {
    try {
      const res = await fetch(`${baseUrl}/exit-clearances/${encodeURIComponent(row.id)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Completed' }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: 'Completed' } : r)));
      toast.success(`${row.employeeName} exit clearance marked Completed`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (row: ExitClearanceRow) => {
    if (!window.confirm(`Delete exit clearance for ${row.employeeName} (${row.clearanceCode})?`)) return;
    try {
      const res = await fetch(`${baseUrl}/exit-clearances/${encodeURIComponent(row.id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Clearance ${row.clearanceCode} deleted`);
    } catch {
      toast.error('Failed to delete clearance');
    }
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  if (loading) {
    return <PageLoader text="Loading exit clearances..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Exit Management</h1>
          <p className="text-sm text-slate-500 mt-1">HR clearance, exit interviews, and relieving letters.</p>
        </div>
        <button
          onClick={() => navigate('/complete-clearance')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Complete Clearance
        </button>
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
              placeholder="Search clearances..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">IT &amp; Asset</th>
                <th className="py-3 px-4">Finance &amp; HR</th>
                <th className="py-3 px-4">Relieving Letter</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    No exit clearances found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.clearanceCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {row.employeeName}
                      <span className="ml-1.5 text-xs text-slate-400">({row.employeeId})</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      IT: {row.itClearance} / Asset: {row.assetClearance}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      Fin: {row.financeClearance} / HR: {row.hrClearance}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.relievingLetterStatus}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : row.status === 'In Progress'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/complete-clearance?edit=${encodeURIComponent(row.clearanceCode)}`)}
                          title="Edit"
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        {row.status !== 'Completed' && (
                          <button
                            onClick={() => handleComplete(row)}
                            title="Mark Completed"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                          >
                            <CheckCircle2 size={15} />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(row)}
                          title="Delete"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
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
