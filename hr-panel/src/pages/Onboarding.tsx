import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Pencil, ShieldCheck, CheckCircle2, Trash2 } from 'lucide-react';

interface OnboardingRow {
  id: string;
  candidate_name: string;
  employee_code: string;
  department: string;
  designation: string;
  joining_date: string;
  status: string;
}

const statuses = [
  'All',
  'Not Started',
  'In Progress',
  'Documents Pending',
  'Verification Pending',
  'Completed',
  'On Hold',
];

export default function Onboarding() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<OnboardingRow[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  useEffect(() => {
    fetch(`${baseUrl}/recruitment/onboarding`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.records)) setRows(d.records);
      })
      .catch(() => {
        toast.error('Unable to load onboarding records');
      });
  }, [baseUrl]);

  const handleStatusUpdate = async (row: OnboardingRow, nextStatus: string) => {
    try {
      const res = await fetch(`${baseUrl}/recruitment/onboarding/${row.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: nextStatus } : r)));
      toast.success(`${row.candidate_name} marked ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (row: OnboardingRow) => {
    if (!window.confirm(`Delete onboarding ${row.id}?`)) return;
    try {
      const res = await fetch(`${baseUrl}/recruitment/onboarding/${row.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Onboarding ${row.id} deleted`);
    } catch {
      toast.error('Failed to delete onboarding');
    }
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Onboarding</h1>
          <p className="text-sm text-slate-500 mt-1">Track new hire checklists, document verification, and activation.</p>
        </div>
        <button
          onClick={() => navigate('/start-onboarding')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Start Onboarding
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
              statusFilter === s ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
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
              placeholder="Search onboarding..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Onboarding ID</th>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Employee ID</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Joining Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No onboarding records found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.candidate_name}</td>
                    <td className="py-3 px-4 text-slate-600">{row.employee_code || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{row.department || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{row.designation || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.joining_date ? String(row.joining_date).slice(0, 10) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          row.status === 'Completed'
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
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/start-onboarding?edit=${row.id}`)}
                          title="Edit / Verify Checklist"
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(row, 'Verification Pending')}
                          title="Verify Documents"
                          className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer"
                        >
                          <ShieldCheck size={15} />
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(row, 'Completed')}
                          title="Complete Onboarding"
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                        >
                          <CheckCircle2 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          title="Delete Onboarding"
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
