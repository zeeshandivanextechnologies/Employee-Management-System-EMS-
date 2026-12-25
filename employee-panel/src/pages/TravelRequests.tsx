import { useEffect, useMemo, useState } from 'react';
import { Eye, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

export default function TravelRequests() {
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const empCode = stored.employeeCode || '';
  const empName = stored.fullName || '';

  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);

  const [form, setForm] = useState({
    purpose: '',
    travelType: '',
    travelCategory: '',
    fromLocation: '',
    destination: '',
    fromDate: new Date().toISOString().slice(0, 10),
    toDate: new Date().toISOString().slice(0, 10),
    travelMode: '',
    accommodation: '',
    localTransport: '',
    travelCost: '0',
    accommodationBudget: '0',
    foodAllowance: '0',
    otherExpenses: '0',
    description: '',
  });

  const totalBudget =
    Number(form.travelCost || 0) +
    Number(form.accommodationBudget || 0) +
    Number(form.foodAllowance || 0) +
    Number(form.otherExpenses || 0);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/operations/travel?employeeCode=${encodeURIComponent(empCode)}`);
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
      rejected: c('Rejected'),
      completed: c('Completed'),
    };
  }, [requests]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${baseUrl}/operations/travel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeCode: empCode,
          employeeName: empName,
          destination: `${form.fromLocation ? `${form.fromLocation} → ` : ''}${form.destination}`,
          purpose: `${form.purpose} (${form.travelType} • ${form.travelCategory} • ${form.travelMode})`,
          fromDate: form.fromDate,
          toDate: form.toDate,
          estimatedCost: totalBudget,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      toast.success('Travel request submitted');
      setModalOpen(false);
      load();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit travel request');
    }
  };

  const handleCancel = async (id: number) => {
    try {
      const res = await fetch(`${baseUrl}/operations/travel/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelled' }),
      });
      if (!res.ok) throw new Error();
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'Cancelled' } : r)));
      setSelected(null);
      toast.success('Travel request cancelled');
    } catch {
      toast.error('Failed to cancel');
    }
  };

  if (loading) {
    return <PageLoader text="Loading travel requests..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Travel Requests</h1>
          <p className="text-sm text-slate-500 mt-1">Submit business travel requests and track approvals.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus size={16} /> Create Travel Request
        </button>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total', val: stats.total, cls: 'text-slate-900' },
          { label: 'Pending', val: stats.pending, cls: 'text-amber-600' },
          { label: 'Approved', val: stats.approved, cls: 'text-emerald-600' },
          { label: 'Rejected', val: stats.rejected, cls: 'text-rose-600' },
          { label: 'Completed', val: stats.completed, cls: 'text-sky-600' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200/80 p-4">
            <p className="text-xs font-medium text-slate-500">{k.label}</p>
            <p className={`text-2xl font-bold mt-1 ${k.cls}`}>{k.val}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading travel requests...</div>
        ) : requests.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No travel requests submitted yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                  <th className="py-3.5 px-4">Request &amp; Route</th>
                  <th className="py-3.5 px-4">Purpose</th>
                  <th className="py-3.5 px-4">Dates</th>
                  <th className="py-3.5 px-4">Est. Budget</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{r.destination}</div>
                      <div className="text-xs text-slate-500">{r.request_code}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{r.purpose || 'Business Travel'}</td>
                    <td className="py-3.5 px-4 text-slate-600">{r.from_date} → {r.to_date}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">₹{r.estimated_cost}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700">{r.status}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button onClick={() => setSelected(r)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                        <Eye size={13} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Create Travel Request</h2>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required placeholder="Travel Purpose *" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200" />
                <select value={form.travelType} onChange={(e) => setForm({ ...form, travelType: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200">
                  <option value="Domestic">Domestic</option>
                  <option value="International">International</option>
                </select>
                <select value={form.travelCategory} onChange={(e) => setForm({ ...form, travelCategory: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200">
                  <option value="Client Meeting">Client Meeting</option>
                  <option value="Business Trip">Business Trip</option>
                  <option value="Training">Training</option>
                  <option value="Other">Other</option>
                </select>
                <input required placeholder="From Location *" value={form.fromLocation} onChange={(e) => setForm({ ...form, fromLocation: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
                <input required placeholder="To Location *" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
                <input type="date" required value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
                <input type="date" required value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
                <select value={form.travelMode} onChange={(e) => setForm({ ...form, travelMode: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200">
                  <option value="Flight">Flight</option>
                  <option value="Train">Train</option>
                  <option value="Bus">Bus</option>
                  <option value="Car">Car</option>
                </select>
                <select value={form.accommodation} onChange={(e) => setForm({ ...form, accommodation: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200">
                  <option value="Yes">Accommodation: Yes</option>
                  <option value="No">Accommodation: No</option>
                </select>
                <input type="number" placeholder="Travel Cost (₹)" value={form.travelCost} onChange={(e) => setForm({ ...form, travelCost: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
                <input type="number" placeholder="Accommodation Budget (₹)" value={form.accommodationBudget} onChange={(e) => setForm({ ...form, accommodationBudget: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
                <input type="number" placeholder="Food Allowance (₹)" value={form.foodAllowance} onChange={(e) => setForm({ ...form, foodAllowance: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
                <input type="number" placeholder="Other Expenses (₹)" value={form.otherExpenses} onChange={(e) => setForm({ ...form, otherExpenses: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="bg-sky-50 p-3 rounded-xl text-sky-800 font-bold text-sm">
                Total Estimated Budget: ₹{totalBudget}
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl text-slate-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-sky-600 text-white font-semibold cursor-pointer">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-6 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">{selected.destination}</h3>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <p className="text-slate-600">{selected.purpose}</p>
            <p className="text-xs text-slate-500">{selected.from_date} → {selected.to_date} • Budget: ₹{selected.estimated_cost}</p>
            {selected.status === 'Pending' && (
              <button onClick={() => handleCancel(selected.id)} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer">
                Cancel Request
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
