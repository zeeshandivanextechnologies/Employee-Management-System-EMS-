import { useEffect, useMemo, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const baseUrl = API_BASE;

const STATUSES = ['All', 'Pending', 'Approved', 'Booked', 'In Progress', 'Completed', 'Rejected', 'Cancelled'];

export default function TravelRequests() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<'requests' | 'reports'>('requests');
  const [selected, setSelected] = useState<any | null>(null);
  const [manageStatus, setManageStatus] = useState('Pending');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/operations/travel`);
      const data = await res.json();
      setRequests(data.data || []);
    } catch {
      toast.error('Unable to load travel requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const c = (s: string) => requests.filter((r) => r.status === s).length;
    return {
      total: requests.length,
      pending: c('Pending'),
      approved: c('Approved'),
      booked: c('Booked'),
      rejected: c('Rejected'),
    };
  }, [requests]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return requests.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (r.destination || '').toLowerCase().includes(q) ||
        (r.request_code || '').toLowerCase().includes(q) ||
        (r.employee_name || '').toLowerCase().includes(q)
      );
    });
  }, [requests, search, statusFilter]);

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/operations/travel/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      if (selected?.id === id) setSelected({ ...selected, status });
      toast.success(`Travel request ${status}`);
    } catch {
      toast.error('Failed to update');
    }
  };

  const totalBudget = useMemo(
    () => requests.reduce((sum, r) => sum + Number(r.estimated_cost || 0), 0),
    [requests]
  );

  if (loading) {
    return <PageLoader text="Loading travel requests..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Travel Requests</h1>
          <p className="text-sm text-slate-500 mt-1">Approve business travel, manage bookings, and view reports.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${activeTab === 'requests' ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
          >
            All Requests
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${activeTab === 'reports' ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
          >
            Travel Reports
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total', val: stats.total, cls: 'text-slate-900' },
          { label: 'Pending', val: stats.pending, cls: 'text-amber-600' },
          { label: 'Approved', val: stats.approved, cls: 'text-emerald-600' },
          { label: 'Booked', val: stats.booked, cls: 'text-sky-600' },
          { label: 'Rejected', val: stats.rejected, cls: 'text-rose-600' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200/80 p-4">
            <p className="text-xs font-medium text-slate-500">{k.label}</p>
            <p className={`text-2xl font-bold mt-1 ${k.cls}`}>{k.val}</p>
          </div>
        ))}
      </div>

      {activeTab === 'reports' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase">Travel Budget &amp; Status Report</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-500">Total Estimated Budget</p>
              <p className="text-xl font-bold text-slate-900 mt-1">₹{totalBudget.toLocaleString()}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-500">Approval Rate</p>
              <p className="text-xl font-bold text-emerald-600 mt-1">
                {requests.length ? Math.round(((stats.approved + stats.booked) / requests.length) * 100) : 0}%
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50">
              <p className="text-xs text-slate-500">Pending Approvals</p>
              <p className="text-xl font-bold text-amber-600 mt-1">{stats.pending}</p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search destination, employee, code..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              {STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading travel requests...</div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No travel requests found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Destination</th>
                      <th className="py-3.5 px-4">Employee</th>
                      <th className="py-3.5 px-4">Dates</th>
                      <th className="py-3.5 px-4">Est. Cost</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{r.destination}</div>
                          <div className="text-xs text-slate-500">{r.request_code} • {r.purpose || 'Business Travel'}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">{r.employee_name || r.employee_code}</td>
                        <td className="py-3.5 px-4 text-slate-600">{r.from_date} → {r.to_date}</td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">₹{r.estimated_cost}</td>
                        <td className="py-3.5 px-4">
                          <select
                            value={r.status}
                            onChange={(e) => updateStatus(r.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                          >
                            {STATUSES.filter((s) => s !== 'All').map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => {
                              setSelected(r);
                              setManageStatus(r.status);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            <Eye size={13} /> Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-6 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selected.destination}</h3>
                <p className="text-xs text-slate-500">{selected.request_code} • {selected.employee_name}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <p className="text-slate-600">{selected.purpose}</p>
            <p className="text-xs text-slate-500">{selected.from_date} → {selected.to_date} • Budget: ₹{selected.estimated_cost}</p>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Update Status</label>
              <select value={manageStatus} onChange={(e) => setManageStatus(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
                {STATUSES.filter((s) => s !== 'All').map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl text-slate-600 cursor-pointer">Close</button>
              <button
                onClick={() => updateStatus(selected.id, manageStatus)}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold cursor-pointer"
              >
                Save Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
