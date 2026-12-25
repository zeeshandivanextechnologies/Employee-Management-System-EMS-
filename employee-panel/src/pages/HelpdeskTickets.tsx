import { useEffect, useMemo, useState } from 'react';
import { Eye, MessageSquare, Plus, Search, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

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

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const STATUSES = ['All', 'Open', 'In Progress', 'On Hold', 'Resolved', 'Closed'];

export default function HelpdeskTickets() {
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

  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [priFilter, setPriFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [replyText, setReplyText] = useState('');
  const [ratingVal, setRatingVal] = useState(5);
  const [feedbackVal, setFeedbackVal] = useState('');

  const [form, setForm] = useState({
    subject: '',
    category: '',
    subcategory: '',
    priority: '',
    description: '',
    attachment: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/operations/tickets?employeeCode=${encodeURIComponent(empCode)}`);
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
    const count = (s: string) => tickets.filter((t) => t.status === s).length;
    return {
      total: tickets.length,
      open: count('Open'),
      inProgress: count('In Progress'),
      onHold: count('On Hold'),
      resolved: count('Resolved'),
      closed: count('Closed'),
    };
  }, [tickets]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return tickets.filter((t) => {
      if (catFilter !== 'All' && t.category !== catFilter) return false;
      if (priFilter !== 'All' && t.priority !== priFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (t.subject || '').toLowerCase().includes(q) ||
        (t.ticket_code || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, search, catFilter, priFilter, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${baseUrl}/operations/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          employeeCode: empCode,
          employeeName: empName,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      toast.success('Ticket created');
      setCreateOpen(false);
      setForm({ subject: '', category: 'IT Support', subcategory: '', priority: 'Medium', description: '', attachment: '' });
      load();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create ticket');
    }
  };

  const handleReply = async () => {
    if (!selected || !replyText.trim()) return;
    try {
      const res = await fetch(`${baseUrl}/operations/tickets/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newComment: { sender: empName, role: 'Employee', text: replyText.trim() },
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error();
      setSelected(data.data);
      setTickets((prev) => prev.map((t) => (t.id === data.data.id ? data.data : t)));
      setReplyText('');
      toast.success('Reply sent');
    } catch {
      toast.error('Failed to send reply');
    }
  };

  const handleFeedback = async () => {
    if (!selected) return;
    try {
      const res = await fetch(`${baseUrl}/operations/tickets/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: ratingVal, feedback: feedbackVal.trim() }),
      });
      const data = await res.json();
      if (!data.success) throw new Error();
      setSelected(data.data);
      setTickets((prev) => prev.map((t) => (t.id === data.data.id ? data.data : t)));
      toast.success('Thank you for your feedback!');
    } catch {
      toast.error('Failed to submit feedback');
    }
  };

  if (loading) {
    return <PageLoader text="Loading helpdesk tickets..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Helpdesk &amp; Support</h1>
          <p className="text-sm text-slate-500 mt-1">Create tickets, track resolution, and chat with support.</p>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus size={16} /> Create Ticket
        </button>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total', val: stats.total, cls: 'text-slate-900' },
          { label: 'Open', val: stats.open, cls: 'text-sky-600' },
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

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, subject..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={priFilter} onChange={(e) => setPriFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
          <option value="All">All Priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm cursor-pointer">
          {STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
        </select>
      </div>

      {/* My Tickets Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading tickets...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No tickets found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                  <th className="py-3.5 px-4">Ticket ID &amp; Subject</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Assigned To</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{t.subject}</div>
                      <div className="text-xs text-slate-500">{t.ticket_code} • {String(t.created_at || '').slice(0, 10)}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{t.category}</td>
                    <td className="py-3.5 px-4 text-slate-600">{t.priority}</td>
                    <td className="py-3.5 px-4 text-slate-600">{t.assigned_to || t.assigned_dept || 'Unassigned'}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700">
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelected(t);
                          setRatingVal(t.rating || 5);
                          setFeedbackVal(t.feedback || '');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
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

      {/* Create Ticket Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Create Support Ticket</h2>
              <button onClick={() => setCreateOpen(false)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <input
                required
                placeholder="Subject *"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm">
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <input
                placeholder="Subcategory (e.g. VPN, Laptop, Payslip)"
                value={form.subcategory}
                onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="Describe your issue in detail..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setForm({ ...form, attachment: file.name });
                }}
                className="text-xs text-slate-600"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="px-4 py-2 rounded-xl text-sm text-slate-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold cursor-pointer">Submit Ticket</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{selected.subject}</h2>
                <p className="text-xs text-slate-500">{selected.ticket_code} • {selected.category} • {selected.priority}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 cursor-pointer"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl">
                <div><span className="text-slate-400">Status:</span> <strong className="text-slate-800">{selected.status}</strong></div>
                <div><span className="text-slate-400">Assigned:</span> <strong className="text-slate-800">{selected.assigned_to || selected.assigned_dept || 'Pending'}</strong></div>
                <div><span className="text-slate-400">Created:</span> <strong className="text-slate-800">{String(selected.created_at || '').slice(0, 10)}</strong></div>
                <div><span className="text-slate-400">Updated:</span> <strong className="text-slate-800">{String(selected.updated_at || selected.created_at || '').slice(0, 10)}</strong></div>
              </div>
              <div className="flex flex-wrap gap-2">
                {selected.status === 'Open' && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(`${baseUrl}/operations/tickets/${selected.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status: 'Closed' }),
                      });
                      const data = await res.json();
                      if (data.success) {
                        setSelected(data.data);
                        setTickets((prev) => prev.map((t) => (t.id === data.data.id ? data.data : t)));
                        toast.success('Ticket cancelled');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Cancel Ticket
                  </button>
                )}
                {(selected.status === 'Resolved' || selected.status === 'Closed') && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(`${baseUrl}/operations/tickets/${selected.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          status: 'Open',
                          newComment: { sender: empName, role: 'Employee', text: 'Requested to reopen ticket' },
                        }),
                      });
                      const data = await res.json();
                      if (data.success) {
                        setSelected(data.data);
                        setTickets((prev) => prev.map((t) => (t.id === data.data.id ? data.data : t)));
                        toast.success('Ticket reopened');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg border border-amber-200 text-xs font-semibold text-amber-700 hover:bg-amber-50 cursor-pointer"
                  >
                    Reopen Ticket
                  </button>
                )}
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase mb-1">Description</h4>
                <p className="text-slate-700">{selected.description || '—'}</p>
              </div>
              {selected.resolution_notes && (
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                  <h4 className="text-xs font-bold text-emerald-700 uppercase mb-1">Resolution Notes</h4>
                  <p className="text-emerald-900">{selected.resolution_notes}</p>
                </div>
              )}

              {/* Conversation */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1"><MessageSquare size={13} /> Conversation</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {(selected.comments || []).map((c: any, idx: number) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <span className="font-bold text-slate-800">{c.sender} ({c.role}):</span> {c.text}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                  <button onClick={handleReply} className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold cursor-pointer">Send</button>
                </div>
              </div>

              {/* Feedback when Resolved/Closed */}
              {(selected.status === 'Resolved' || selected.status === 'Closed') && (
                <div className="border-t border-slate-200 pt-4 space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1"><Star size={13} /> Feedback &amp; Rating</h4>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setRatingVal(n)} className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${ratingVal >= n ? 'bg-amber-400 text-white' : 'bg-slate-100 text-slate-500'}`}>
                        {n} ★
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input value={feedbackVal} onChange={(e) => setFeedbackVal(e.target.value)} placeholder="Share feedback..." className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                    <button onClick={handleFeedback} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Submit</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
