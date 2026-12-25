import { useEffect, useMemo, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const baseUrl = API_BASE;

const CATEGORIES = [
  'IT Support',
  'HR Support',
  'Admin Support',
  'Finance Support',
  'Attendance Issue',
  'Payroll Issue',
  'Technical Issue',
  'Other',
];

export default function HelpdeskTickets() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<'tickets' | 'reports' | 'settings'>('tickets');

  const [selected, setSelected] = useState<any | null>(null);
  const [manageForm, setManageForm] = useState({
    status: 'Open',
    priority: 'Medium',
    assignedDept: '',
    assignedTo: '',
    internalNotes: '',
    resolutionNotes: '',
    replyText: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/operations/tickets`);
      const data = await res.json();
      setTickets(data.data || []);
    } catch {
      toast.error('Unable to load tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const c = (s: string) => tickets.filter((t) => t.status === s).length;
    return {
      total: tickets.length,
      open: c('Open'),
      inProgress: c('In Progress'),
      onHold: c('On Hold'),
      resolved: c('Resolved'),
      closed: c('Closed'),
    };
  }, [tickets]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return tickets.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (catFilter !== 'All' && t.category !== catFilter) return false;
      if (!q) return true;
      return (
        (t.subject || '').toLowerCase().includes(q) ||
        (t.ticket_code || '').toLowerCase().includes(q) ||
        (t.employee_name || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, search, statusFilter, catFilter]);

  const openManage = (t: any) => {
    setSelected(t);
    setManageForm({
      status: t.status || 'Open',
      priority: t.priority || 'Medium',
      assignedDept: t.assigned_dept || '',
      assignedTo: t.assigned_to || '',
      internalNotes: t.internal_notes || '',
      resolutionNotes: t.resolution_notes || '',
      replyText: '',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await fetch(`${baseUrl}/operations/tickets/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: manageForm.status,
          priority: manageForm.priority,
          assignedDept: manageForm.assignedDept,
          assignedTo: manageForm.assignedTo,
          internalNotes: manageForm.internalNotes,
          resolutionNotes: manageForm.resolutionNotes,
          ...(manageForm.replyText.trim()
            ? { newComment: { sender: 'HR / Admin', role: 'Support', text: manageForm.replyText.trim() } }
            : {}),
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error();
      setTickets((prev) => prev.map((t) => (t.id === data.data.id ? data.data : t)));
      setSelected(data.data);
      setManageForm((prev) => ({ ...prev, replyText: '' }));
      toast.success('Ticket updated');
    } catch {
      toast.error('Failed to update ticket');
    }
  };

  if (loading) {
    return <PageLoader text="Loading helpdesk tickets..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Helpdesk Tickets</h1>
          <p className="text-sm text-slate-500 mt-1">Assign, reply, resolve, and close employee support tickets.</p>
        </div>
        <div className="flex items-center gap-2">
          {(
            [
              { key: 'tickets', label: 'All Tickets' },
              { key: 'reports', label: 'Reports & Analytics' },
              { key: 'settings', label: 'Categories & SLA' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${activeTab === t.key ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total', val: stats.total, cls: 'text-slate-900' },
          { label: 'Open', val: stats.open, cls: 'text-rose-600' },
          { label: 'In Progress', val: stats.inProgress, cls: 'text-amber-600' },
          { label: 'On Hold', val: stats.onHold, cls: 'text-purple-600' },
          { label: 'Resolved', val: stats.resolved, cls: 'text-emerald-600' },
          { label: 'Closed', val: stats.closed, cls: 'text-slate-500' },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200/80 p-4">
            <p className="text-xs font-medium text-slate-500">{k.label}</p>
            <p className={`text-2xl font-bold mt-1 ${k.cls}`}>{k.val}</p>
          </div>
        ))}
      </div>

      {activeTab === 'reports' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-800 uppercase">Category-wise Tickets</h3>
            {CATEGORIES.map((c) => {
              const cnt = tickets.filter((t) => t.category === c).length;
              return (
                <div key={c} className="flex items-center justify-between text-sm py-1 border-b border-slate-100 last:border-0">
                  <span className="text-slate-600">{c}</span>
                  <span className="font-bold text-slate-900">{cnt}</span>
                </div>
              );
            })}
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-800 uppercase">Priority-wise &amp; Feedback</h3>
            {['Urgent', 'High', 'Medium', 'Low'].map((p) => {
              const cnt = tickets.filter((t) => t.priority === p).length;
              return (
                <div key={p} className="flex items-center justify-between text-sm py-1 border-b border-slate-100 last:border-0">
                  <span className="text-slate-600">{p}</span>
                  <span className="font-bold text-slate-900">{cnt}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : activeTab === 'settings' ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase">Active Ticket Categories &amp; SLA</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CATEGORIES.map((c) => (
              <div key={c} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-800">{c}</span>
                <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-semibold">SLA: 24h</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Filters */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ticket, employee..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
              {['All', 'Open', 'In Progress', 'On Hold', 'Resolved', 'Closed'].map((s) => (
                <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
              ))}
            </select>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading tickets...</div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No support tickets found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                      <th className="py-3.5 px-4">Ticket</th>
                      <th className="py-3.5 px-4">Employee</th>
                      <th className="py-3.5 px-4">Category &amp; Priority</th>
                      <th className="py-3.5 px-4">Assigned To</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{t.subject}</div>
                          <div className="text-xs text-slate-500">{t.ticket_code} • {String(t.created_at || '').slice(0, 10)}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">{t.employee_name || t.employee_code}</td>
                        <td className="py-3.5 px-4 text-slate-600">{t.category} • {t.priority}</td>
                        <td className="py-3.5 px-4 text-slate-600">{t.assigned_to || t.assigned_dept || 'Unassigned'}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">{t.status}</span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button onClick={() => openManage(t)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer">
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

      {/* Manage Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{selected.subject}</h2>
                <p className="text-xs text-slate-500">{selected.ticket_code} • {selected.employee_name} ({selected.employee_code})</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4 text-sm">
              <div className="bg-slate-50 p-3 rounded-xl text-xs text-slate-700">
                <strong>Description:</strong> {selected.description || '—'}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
                  <select value={manageForm.status} onChange={(e) => setManageForm({ ...manageForm, status: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
                    {['Open', 'In Progress', 'On Hold', 'Resolved', 'Closed'].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
                  <select value={manageForm.priority} onChange={(e) => setManageForm({ ...manageForm, priority: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm">
                    {['Low', 'Medium', 'High', 'Urgent'].map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Assigned Department</label>
                  <input value={manageForm.assignedDept} onChange={(e) => setManageForm({ ...manageForm, assignedDept: e.target.value })} placeholder="e.g. IT Support" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Assigned Person</label>
                  <input value={manageForm.assignedTo} onChange={(e) => setManageForm({ ...manageForm, assignedTo: e.target.value })} placeholder="e.g. Rahul Sharma" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Internal Notes (HR/Admin only)</label>
                <textarea rows={2} value={manageForm.internalNotes} onChange={(e) => setManageForm({ ...manageForm, internalNotes: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Resolution Notes</label>
                <textarea rows={2} value={manageForm.resolutionNotes} onChange={(e) => setManageForm({ ...manageForm, resolutionNotes: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Reply to Employee</label>
                <input value={manageForm.replyText} onChange={(e) => setManageForm({ ...manageForm, replyText: e.target.value })} placeholder="Type a message..." className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button type="button" onClick={() => setSelected(null)} className="px-4 py-2 rounded-xl text-sm text-slate-600 cursor-pointer">Close</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer">Save &amp; Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
