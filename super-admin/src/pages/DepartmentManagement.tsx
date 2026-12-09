import { useEffect, useMemo, useState } from 'react';
import { Layers, CheckCircle2, XCircle, Plus, Search, Eye, Pencil, Power, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  type: 'Technical' | 'Non-Technical' | 'Management';
  headName: string;
  parentDepartment: string;
  branchName: string;
  description: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
}

const emptyForm: Omit<DepartmentItem, 'id' | 'createdAt'> = {
  code: '',
  name: '',
  type: 'Technical',
  headName: '',
  parentDepartment: '',
  branchName: '',
  description: '',
  status: 'Active',
};

export default function DepartmentManagement() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [branches, setBranches] = useState<string[]>([]);
  const [employees, setEmployees] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [viewDept, setViewDept] = useState<DepartmentItem | null>(null);

  const loadData = async () => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    try {
      const [dRes, bRes, eRes] = await Promise.all([
        fetch(`${baseUrl}/super-admin/departments`, { headers }),
        fetch(`${baseUrl}/super-admin/branches`, { headers }),
        fetch(`${baseUrl}/employees`, { headers }),
      ]);
      if (dRes.ok) {
        const dd = await dRes.json();
        setDepartments(dd.departments || []);
      }
      if (bRes.ok) {
        const bd = await bRes.json();
        setBranches((bd.branches || []).map((b: any) => b.name));
      }
      if (eRes.ok) {
        const ed = await eRes.json();
        setEmployees((ed.employees || []).map((e: any) => e.name));
      }
    } catch {
      toast.error('Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return departments.filter(
      (d) =>
        !search ||
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        d.code.toLowerCase().includes(search.toLowerCase()) ||
        d.headName.toLowerCase().includes(search.toLowerCase())
    );
  }, [departments, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Department Name is required');
      return;
    }
    const token = localStorage.getItem('ems_token');
    const url = editingId ? `${baseUrl}/super-admin/departments/${editingId}` : `${baseUrl}/super-admin/departments`;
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
        toast.error('Failed to save department');
        return;
      }
      toast.success(editingId ? 'Department updated' : 'Department created');
      setModalOpen(false);
      loadData();
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  const handleToggleStatus = async (d: DepartmentItem) => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/departments/${d.id}/status`, {
        method: 'PATCH',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success(`Department ${d.status === 'Active' ? 'deactivated' : 'activated'}`);
        loadData();
      }
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (d: DepartmentItem) => {
    if (!window.confirm(`Delete department "${d.name}"?`)) return;
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/super-admin/departments/${d.id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        toast.success('Department deleted');
        loadData();
      }
    } catch {
      toast.error('Failed to delete department');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Department Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage company departments, department heads, branches, and hierarchy.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingId(null); setForm(emptyForm); setModalOpen(true); }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Plus size={16} /> Add Department
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Departments', value: departments.length, icon: <Layers size={20} />, color: 'text-violet-600 bg-violet-50' },
          { label: 'Active', value: departments.filter((d) => d.status === 'Active').length, icon: <CheckCircle2 size={20} />, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Inactive', value: departments.filter((d) => d.status !== 'Active').length, icon: <XCircle size={20} />, color: 'text-rose-600 bg-rose-50' },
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
              placeholder="Search department name, code, or head..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold w-12">#</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Department Head</th>
                <th className="px-4 py-3 font-semibold">Branch</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">Loading departments...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No departments found.</td></tr>
              ) : (
                filtered.map((d, idx) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{d.name}</div>
                      <div className="text-xs text-slate-400">{d.code} · {d.id}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{d.type}</td>
                    <td className="px-4 py-3 text-slate-600">{d.headName || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{d.branchName || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        d.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => setViewDept(d)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer" title="View"><Eye size={16} /></button>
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
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 w-full max-w-xl p-6 space-y-4 shadow-2xl text-sm">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-900">{editingId ? 'Edit Department' : 'Add Department'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Department Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div><label className="block text-xs font-semibold text-slate-500 mb-1">Department Code</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-xl border border-slate-200" /></div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Department Type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option value="Technical">Technical</option>
                  <option value="Non-Technical">Non-Technical</option>
                  <option value="Management">Management</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Department Head</label>
                <select value={form.headName} onChange={(e) => setForm({ ...form, headName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option value="">-- Select Employee --</option>
                  {employees.map((e) => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Branch</label>
                <select value={form.branchName} onChange={(e) => setForm({ ...form, branchName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
                  <option value="">-- Select Branch --</option>
                  {branches.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Parent Department (Optional)</label>
                <input value={form.parentDepartment} onChange={(e) => setForm({ ...form, parentDepartment: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">{editingId ? 'Update' : 'Create'}</button>
            </div>
          </form>
        </div>
      )}

      {/* View Modal */}
      {viewDept && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-xl font-bold">{viewDept.name}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white">{viewDept.status}</span>
                </div>
                <p className="text-xs text-violet-100 mt-1">{viewDept.code} · {viewDept.type} · {viewDept.branchName || 'All Branches'}</p>
              </div>
              <button onClick={() => setViewDept(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs bg-slate-50/50">
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2">
                <h4 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">Department Details</h4>
                {[
                  ['Department ID', viewDept.id],
                  ['Department Code', viewDept.code],
                  ['Department Type', viewDept.type],
                  ['Department Head', viewDept.headName],
                  ['Parent Department', viewDept.parentDepartment],
                  ['Branch', viewDept.branchName],
                  ['Created Date', viewDept.createdAt],
                ].map(([k, v]) => (
                  <div key={String(k)} className="flex justify-between gap-3 py-1 border-b border-slate-50 last:border-0">
                    <span className="text-slate-400 shrink-0">{k}</span>
                    <span className="text-slate-800 font-semibold text-right">{v || '—'}</span>
                  </div>
                ))}
              </div>
              {viewDept.description && (
                <div className="p-4 rounded-xl bg-white border border-slate-200/80">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">Description</h4>
                  <p className="text-slate-600">{viewDept.description}</p>
                </div>
              )}
            </div>
            <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex justify-end gap-2">
              <button onClick={() => { setEditingId(viewDept.id); setForm({ ...viewDept }); setViewDept(null); setModalOpen(true); }} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">Edit Department</button>
              <button onClick={() => setViewDept(null)} className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
