import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Pencil, Power, Trash2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface PolicyRow {
  id: string;
  policy_name: string;
  leave_type: string;
  department: string;
  employment_type: string;
  days_per_year: number;
  carry_forward: string;
  status: string;
}

const statuses = ['All', 'Active', 'Inactive'];

export default function LeavePolicies() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<PolicyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/leaves/policies`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.policies)) setRows(d.policies);
      })
      .catch(() => {
        toast.error('Unable to load leave policies');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleToggleStatus = async (row: PolicyRow) => {
    const nextStatus = row.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch(`${baseUrl}/leaves/policies/${row.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: nextStatus } : r)));
      toast.success(`${row.policy_name} marked ${nextStatus}`);
    } catch {
      toast.error('Failed to update policy status');
    }
  };

  const handleDelete = async (row: PolicyRow) => {
    if (!window.confirm(`Delete policy ${row.policy_name} (${row.id})?`)) return;
    try {
      const res = await fetch(`${baseUrl}/leaves/policies/${row.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Policy ${row.id} deleted`);
    } catch {
      toast.error('Failed to delete policy');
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
    return <PageLoader text="Loading leave policies..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leave Policies</h1>
          <p className="text-sm text-slate-500 mt-1">Configure annual leave quotas, accrual, and carry-forward rules.</p>
        </div>
        <button
          onClick={() => navigate('/add-leave-policy')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Add Policy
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
              placeholder="Search leave policies..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Policy ID</th>
                <th className="py-3 px-4">Policy Name</th>
                <th className="py-3 px-4">Leave Type</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Days / Year</th>
                <th className="py-3 px-4">Carry Forward</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No leave policies found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.policy_name}</td>
                    <td className="py-3 px-4 text-slate-600">{row.leave_type}</td>
                    <td className="py-3 px-4 text-slate-600">{row.department || 'All'}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.days_per_year}</td>
                    <td className="py-3 px-4 text-slate-600">{row.carry_forward}</td>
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
                        <button onClick={() => navigate(`/add-leave-policy?edit=${row.id}`)} title="Edit Policy" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer">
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
                        <button onClick={() => handleDelete(row)} title="Delete Policy" className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer">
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
