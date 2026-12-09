import { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, XCircle, Plus, Search, Eye, Pencil, Power, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface DesignationItem {
  id: string;
  code: string;
  name: string;
  department: string;
  level: string;
  reportingTo: string;
  description: string;
  responsibilities: string;
  skills: string;
  minExperience: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

const emptyForm: Omit<DesignationItem, 'id' | 'createdAt'> = {
  code: '',
  name: '',
  department: '',
  level: 'Mid-Level',
  reportingTo: '',
  description: '',
  responsibilities: '',
  skills: '',
  minExperience: '',
  status: 'Active',
};

export default function DesignationManagement() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [designations, setDesignations] = useState<DesignationItem[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [viewItem, setViewItem] = useState<DesignationItem | null>(null);

  const loadData = async () => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const [gRes, dRes] = await Promise.all([
        fetch(`${baseUrl}/super-admin/designations`, { headers }),
        fetch(`${baseUrl}/super-admin/departments`, { headers }),
      ]);
      if (gRes.ok) {
        const gd = await gRes.json();
        setDesignations(gd.designations || []);
      }
      if (dRes.ok) {
        const dd = await dRes.json();
        setDepartments((dd.departments || []).map((d: any) => d.name));
      }
    } catch {
      toast.error('Failed to load designations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return designations.filter(
      (d) =>
        !search ||
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.code.toLowerCase().includes(search.toLowerCase()) ||
        d.department.toLowerCase().includes(search.toLowerCase())
    );
  }, [designations, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Designation Name is required');
      return;
    }
    const token = localStorage.getItem('ems_token');
    const url = editingId ? `${baseUrl}/super-admin/designations/${editingId}` : `${baseUrl}/super-admin/designations`;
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
        toast.error('Failed to save designation');
        return;
      }
      toast.success(editingId ? 'Designation updated' : 'Designation created');
      setModalOpen(false);
      loadData();
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  const handleToggleStatus = async (d: DesignationItem) => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/designations/${d.id}/status`, {
        method: 'PATCH',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success(`Designation ${d.status === 'Active' ? 'deactivated' : 'activated'}`);
        loadData();
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (d: DesignationItem) => {
    if (!window.confirm(`Delete designation "${d.name}"?`)) return;
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/designations/${d.id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success('Designation deleted');
        loadData();
      }
    } catch {
      toast.error('Failed to delete designation');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Designation Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage job titles, levels, reporting hierarchy, and department mapping.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Plus size={16} /> Add Designation
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Designations', value: designations.length, icon: <Award size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Active', value: designations.filter((d) => d.status === 'Active').length, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Inactive', value: designations.filter((d) => d.status !== 'Active').length, icon: <XCircle size={20} />, color: 'text-rose-600 bg-rose-50' },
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
              placeholder="Search designation, code, or department..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold w-12">#</th>
                <th className="px-4 py-3 font-semibold">Designation</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Level</th>
                <th className="px-4 py-3 font-semibold">Reporting To</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading designations...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No designations found.</td></tr>
              ) : (
                filtered.map((d, idx) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{d.name}</div>
                      <div className="text-xs text-slate-400">{d.code} · {d.id}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{d.department || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{d.level}</td>
                    <td className="px-4 py-3 text-slate-600">{d.reportingTo || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        d.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => setViewItem(d)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="View"><Eye size={16} /></button>
                        <button onClick={() => { setEditingId(d.id); setForm({ ...d }); setModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="Edit"><Pencil size={16} /></button>
                        <button onClick={() => handleToggleStatus(d)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="Toggle Status"><Power size={16} /></button>
                        <button onClick={() => handleDelete(d)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer" title="Delete"><Trash2 size={16} /></button>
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
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl p-6 space-y-4 shadow-2xl text-sm max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">{editingId ? 'Edit Designation' : 'Add Designation'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Designation Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Designation Code</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Department</label>
                <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option value="">-- Select Department --</option>
                  {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Designation Level</label>
                <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option>Intern</option>
                  <option>Junior</option>
                  <option>Mid-Level</option>
                  <option>Senior</option>
                  <option>Lead</option>
                  <option>Manager</option>
                  <option>Head</option>
                </select>
              </div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Reporting To</label><input value={form.reportingTo} onChange={(e) => setForm({ ...form, reportingTo: e.target.value })} placeholder="e.g. Tech Lead" className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Minimum Experience</label><input value={form.minExperience} onChange={(e) => setForm({ ...form, minExperience: e.target.value })} placeholder="e.g. 2 Years" className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div className="md:col-span-2"><label className="block text-xs font-semibold text-slate-500 mb-1">Required Skills</label><input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="React, Node.js, TypeScript" className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div className="md:col-span-2"><label className="block text-xs font-semibold text-slate-500 mb-1">Job Description</label><textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div className="md:col-span-2"><label className="block text-xs font-semibold text-slate-500 mb-1">Responsibilities</label><textarea rows={2} value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">{editingId ? 'Update' : 'Create'}</button>
            </div>
          </form>
        </div>
      )}

      {/* View Modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-xl font-bold">{viewItem.name}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white">{viewItem.status}</span>
                </div>
                <p className="text-xs text-violet-100 mt-1">{viewItem.code} · {viewItem.level} · {viewItem.department || 'General'}</p>
              </div>
              <button onClick={() => setViewItem(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs bg-slate-50/50">
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Designation Details</h4>
                {[
                  ['Designation ID', viewItem.id],
                  ['Code', viewItem.code],
                  ['Department', viewItem.department],
                  ['Level', viewItem.level],
                  ['Reporting To', viewItem.reportingTo],
                  ['Min Experience', viewItem.minExperience],
                  ['Required Skills', viewItem.skills],
                ].map(([k, v]) => (
                  <div key={String(k)} className="flex justify-between gap-3 py-1 border-b border-slate-50 last:border-0">
                    <span className="text-slate-400 shrink-0">{k}</span>
                    <span className="text-slate-800 font-semibold text-right">{v || '—'}</span>
                  </div>
                ))}
              </div>
              {(viewItem.description || viewItem.responsibilities) && (
                <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                  {viewItem.description && (
                    <div><h4 className="font-bold text-slate-900 text-sm mb-1">Job Description</h4><p className="text-slate-600">{viewItem.description}</p></div>
                  )}
                  {viewItem.responsibilities && (
                    <div className="pt-2 border-t border-slate-100"><h4 className="font-bold text-slate-900 text-sm mb-1">Responsibilities</h4><p className="text-slate-600">{viewItem.responsibilities}</p></div>
                  )}
                </div>
              )}
            </div>
            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end gap-2">
              <button onClick={() => { setEditingId(viewItem.id); setForm({ ...viewItem }); setViewItem(null); setModalOpen(true); }} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">Edit Designation</button>
              <button onClick={() => setViewItem(null)} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
