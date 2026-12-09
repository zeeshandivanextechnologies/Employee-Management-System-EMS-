import { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle2, XCircle, Plus, Search, Eye, Pencil, Power, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface BranchItem {
  id: string;
  code: string;
  name: string;
  branchType?: string;
  city: string;
  state: string;
  country?: string;
  pinCode?: string;
  address: string;
  phone: string;
  officialEmail?: string;
  contactPerson?: string;
  managerName: string;
  timezone: string;
  workingDays?: string;
  startTime?: string;
  endTime?: string;
  description?: string;
  status: 'Active' | 'Inactive';
}

const emptyForm: Omit<BranchItem, 'id'> = {
  code: '',
  name: '',
  branchType: 'Branch',
  city: '',
  state: '',
  country: 'India',
  pinCode: '',
  address: '',
  phone: '',
  officialEmail: '',
  contactPerson: '',
  managerName: '',
  timezone: 'Asia/Kolkata (IST)',
  workingDays: 'Monday–Friday',
  startTime: '09:30',
  endTime: '18:30',
  description: '',
  status: 'Active',
};

export default function BranchManagement() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [viewBranch, setViewBranch] = useState<BranchItem | null>(null);

  const loadBranches = async () => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/branches`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const d = await res.json();
        setBranches(d.branches || []);
      }
    } catch {
      toast.error('Failed to load branches');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  const filtered = useMemo(() => {
    return branches.filter(
      (b) =>
        !search ||
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.code.toLowerCase().includes(search.toLowerCase()) ||
        b.city.toLowerCase().includes(search.toLowerCase())
    );
  }, [branches, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Branch Name is required');
      return;
    }
    const token = localStorage.getItem('ems_token');
    const url = editingId ? `${baseUrl}/super-admin/branches/${editingId}` : `${baseUrl}/super-admin/branches`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        toast.error('Failed to save branch');
        return;
      }
      toast.success(editingId ? 'Branch updated' : 'Branch created');
      setModalOpen(false);
      loadBranches();
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  const handleToggleStatus = async (b: BranchItem) => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/branches/${b.id}/status`, {
        method: 'PATCH',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success(`Branch ${b.status === 'Active' ? 'deactivated' : 'activated'}`);
        loadBranches();
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (b: BranchItem) => {
    if (!window.confirm(`Delete branch "${b.name}"?`)) return;
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/branches/${b.id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success('Branch deleted');
        loadBranches();
      }
    } catch {
      toast.error('Failed to delete branch');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Branch Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage office locations, branch heads, addresses, and active status.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Plus size={16} /> Add Branch
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Branches', value: branches.length, icon: <Building2 size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Active Branches', value: branches.filter((b) => b.status === 'Active').length, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Inactive Branches', value: branches.filter((b) => b.status !== 'Active').length, icon: <XCircle size={20} />, color: 'text-rose-600 bg-rose-50' },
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

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search branch name, code, or city..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold w-12">#</th>
                <th className="px-4 py-3 font-semibold">Branch</th>
                <th className="px-4 py-3 font-semibold">City / State</th>
                <th className="px-4 py-3 font-semibold">Branch Manager</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Loading branches...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No branches found.</td></tr>
              ) : (
                filtered.map((b, idx) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{b.name}</div>
                      <div className="text-xs text-slate-400">{b.code} · {b.phone}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{[b.city, b.state].filter(Boolean).join(', ') || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{b.managerName || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        b.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => setViewBranch(b)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="View"><Eye size={16} /></button>
                        <button onClick={() => { setEditingId(b.id); setForm({ ...b }); setModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="Edit"><Pencil size={16} /></button>
                        <button onClick={() => handleToggleStatus(b)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="Toggle Status"><Power size={16} /></button>
                        <button onClick={() => handleDelete(b)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer" title="Delete"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 w-full max-w-xl p-6 space-y-4 shadow-2xl text-sm">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">{editingId ? 'Edit Branch' : 'Add Branch'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Branch Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Branch Code *</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Branch Type</label>
                <select value={form.branchType || 'Branch'} onChange={(e) => setForm({ ...form, branchType: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option>Head Office</option>
                  <option>Regional Office</option>
                  <option>Branch</option>
                  <option>Remote Office</option>
                </select>
              </div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Branch Manager</label><input value={form.managerName} onChange={(e) => setForm({ ...form, managerName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Official Email</label><input type="email" value={form.officialEmail || ''} onChange={(e) => setForm({ ...form, officialEmail: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">City</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">State</label><input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">PIN Code</label><input value={form.pinCode || ''} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Working Days</label><input value={form.workingDays || 'Monday–Friday'} onChange={(e) => setForm({ ...form, workingDays: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div className="md:col-span-2"><label className="block text-xs font-semibold text-slate-500 mb-1">Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">{editingId ? 'Update' : 'Create'}</button>
            </div>
          </form>
        </div>
      )}

      {/* View Modal */}
      {viewBranch && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-xl font-bold">{viewBranch.name}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white">
                    {viewBranch.status}
                  </span>
                </div>
                <p className="text-xs text-violet-100 mt-1">
                  {viewBranch.code} · {viewBranch.branchType || 'Branch'} · {[viewBranch.city, viewBranch.state].filter(Boolean).join(', ')}
                </p>
              </div>
              <button onClick={() => setViewBranch(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-50/50">
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Branch Information</h4>
                {[
                  ['Branch ID', viewBranch.id],
                  ['Branch Code', viewBranch.code],
                  ['Branch Type', viewBranch.branchType || 'Branch'],
                  ['Branch Manager', viewBranch.managerName],
                  ['Official Email', viewBranch.officialEmail],
                  ['Phone', viewBranch.phone],
                ].map(([k, v]) => (
                  <div key={String(k)} className="flex justify-between gap-3 py-1 border-b border-slate-50 last:border-0">
                    <span className="text-slate-400 shrink-0">{k}</span>
                    <span className="text-slate-800 font-semibold text-right">{v || '—'}</span>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Location &amp; Schedule</h4>
                {[
                  ['City / State', [viewBranch.city, viewBranch.state].filter(Boolean).join(', ')],
                  ['PIN Code', viewBranch.pinCode],
                  ['Address', viewBranch.address],
                  ['Working Days', viewBranch.workingDays || 'Monday–Friday'],
                  ['Timezone', viewBranch.timezone],
                ].map(([k, v]) => (
                  <div key={String(k)} className="flex justify-between gap-3 py-1 border-b border-slate-50 last:border-0">
                    <span className="text-slate-400 shrink-0">{k}</span>
                    <span className="text-slate-800 font-semibold text-right">{v || '—'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end gap-2">
              <button
                onClick={() => {
                  setEditingId(viewBranch.id);
                  setForm({ ...viewBranch });
                  setViewBranch(null);
                  setModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Edit Branch
              </button>
              <button onClick={() => setViewBranch(null)} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
