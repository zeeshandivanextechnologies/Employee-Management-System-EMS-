import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Pencil, Trash2, LayoutGrid, List } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface CandidateRow {
  id: string;
  full_name: string;
  email: string;
  mobile: string;
  applied_job: string;
  stage: string;
}

const stages = [
  'All',
  'New Application',
  'Shortlisted',
  'Interview Scheduled',
  'Interview Completed',
  'Selected',
  'On Hold',
  'Rejected',
];

export default function Candidates() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<CandidateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [dragId, setDragId] = useState<string | null>(null);

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/recruitment/candidates`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.candidates)) setRows(d.candidates);
      })
      .catch(() => {
        toast.error('Unable to load candidates');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleStageChange = async (id: string, nextStage: string) => {
    try {
      const res = await fetch(`${baseUrl}/recruitment/candidates/${id}/stage`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: nextStage }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, stage: nextStage } : r)));
      toast.success(`Stage updated to ${nextStage}`);
    } catch {
      toast.error('Failed to update stage');
    }
  };

  const handleDelete = async (c: CandidateRow) => {
    if (!window.confirm(`Delete candidate ${c.full_name} (${c.id})?`)) return;
    try {
      const res = await fetch(`${baseUrl}/recruitment/candidates/${c.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== c.id));
      toast.success(`${c.full_name} deleted`);
    } catch {
      toast.error('Failed to delete candidate');
    }
  };

  const filtered = rows.filter((r) => {
    const matchesStage = stageFilter === 'All' || r.stage === stageFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStage && matchesQuery;
  });

  if (loading) {
    return <PageLoader text="Loading candidates..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidates</h1>
          <p className="text-sm text-slate-500 mt-1">Track applicants across screening, interviews, and offers.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${viewMode === 'table' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <List size={14} /> Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${viewMode === 'kanban' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <LayoutGrid size={14} /> Kanban
            </button>
          </div>
          <button
            onClick={() => navigate('/add-candidate')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            <Plus size={16} />
            Add Candidate
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {stages.map((s) => (
          <button
            key={s}
            onClick={() => setStageFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${stageFilter === s ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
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
              placeholder="Search candidates..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        {viewMode === 'kanban' ? (
          <div className="p-4 overflow-x-auto">
            <div className="flex gap-4 min-w-max">
              {stages.filter((s) => s !== 'All').map((stage) => {
                const colRows = rows.filter(
                  (r) =>
                    r.stage === stage &&
                    (!query.trim() ||
                      Object.values(r).some((v) =>
                        String(v || '').toLowerCase().includes(query.toLowerCase())
                      ))
                );
                return (
                  <div
                    key={stage}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragId) {
                        const dragged = rows.find((x) => x.id === dragId);
                        if (dragged && dragged.stage !== stage) {
                          handleStageChange(dragId, stage);
                        }
                        setDragId(null);
                      }
                    }}
                    className="w-64 shrink-0 bg-slate-50 rounded-xl border border-slate-200/80 p-3 space-y-2.5 min-h-[260px]"
                  >
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-bold text-slate-700">{stage}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-600">
                        {colRows.length}
                      </span>
                    </div>
                    {colRows.length === 0 ? (
                      <div className="text-[11px] text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-lg">
                        Drop candidate here
                      </div>
                    ) : (
                      colRows.map((c) => (
                        <div
                          key={c.id}
                          draggable
                          onDragStart={() => setDragId(c.id)}
                          onDragEnd={() => setDragId(null)}
                          className="bg-white rounded-xl border border-slate-200/80 p-3 shadow-xs cursor-grab active:cursor-grabbing hover:border-rose-300 transition space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900">{c.full_name}</span>
                            <button
                              type="button"
                              onClick={() => navigate(`/add-candidate?edit=${c.id}`)}
                              className="text-blue-600 hover:bg-blue-50 p-1 rounded cursor-pointer"
                              title="Edit Candidate"
                            >
                              <Pencil size={12} />
                            </button>
                          </div>
                          <div className="text-[11px] text-slate-600 truncate">{c.applied_job || '—'}</div>
                          <div className="text-[10px] text-slate-400 truncate">{c.email || c.mobile || c.id}</div>
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Candidate ID</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Applied Job</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    No candidates found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.full_name}</td>
                    <td className="py-3 px-4 text-slate-600">{row.email}</td>
                    <td className="py-3 px-4 text-slate-600">{row.mobile || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{row.applied_job || '—'}</td>
                    <td className="py-3 px-4">
                      <select
                        value={row.stage}
                        onChange={(e) => handleStageChange(row.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
                      >
                        {stages.filter((s) => s !== 'All').map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/add-candidate?edit=${row.id}`)}
                          title="Edit Candidate"
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          title="Delete Candidate"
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
        )}
      </div>
    </div>
  );
}
