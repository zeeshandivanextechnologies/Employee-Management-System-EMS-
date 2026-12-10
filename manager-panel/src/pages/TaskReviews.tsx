import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function TaskReviews() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [feedback, setFeedback] = useState('');

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/tasks`, { headers: getHeaders() });
      const data = await res.json();
      setTasks(data?.data || data?.tasks || []);
    } catch {
      toast.error('Unable to load tasks for review');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleReviewAction = async (status: string) => {
    if (!selected?.id) return;
    try {
      const res = await fetch(`${baseUrl}/tasks/${encodeURIComponent(selected.id)}`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({
          status,
          remarks: feedback.trim() || selected.remarks || '',
        }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Task marked as ${status}`);
      setSelected(null);
      setFeedback('');
      await loadTasks();
    } catch {
      toast.error('Failed to update task review');
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return tasks.filter((t) => {
      const s = (t.status || '').toLowerCase();
      const matchFilter =
        filter === 'All' ||
        (filter === 'Pending Review' && (s.includes('review') || s === 'done')) ||
        (filter === 'Approved' && s === 'completed') ||
        (filter === 'Changes Requested' && s.includes('progress'));
      const matchSearch =
        !q ||
        (t.title || t.taskTitle || '').toLowerCase().includes(q) ||
        (t.assigneeName || '').toLowerCase().includes(q) ||
        (t.projectName || '').toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });
  }, [tasks, filter, search]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Task Reviews...</span>
      </div>
    );
  }

  const pendingReviewCount = tasks.filter((t) => (t.status || '').toLowerCase().includes('review')).length;
  const approvedCount = tasks.filter((t) => (t.status || '').toLowerCase() === 'completed').length;
  const changesCount = tasks.filter((t) => (t.status || '').toLowerCase().includes('progress')).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Task Reviews</h1>
        <p className="text-sm text-slate-500 mt-1">
          Review submitted deliverables, code/QA quality, and approve or request changes
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tasks', val: tasks.length },
          { label: 'Pending Review', val: pendingReviewCount },
          { label: 'Approved / Completed', val: approvedCount },
          { label: 'In Progress / Changes', val: changesCount },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 shadow-sm">
        <input
          type="text"
          placeholder="Search task, assignee or project..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="All">All Tasks</option>
          <option value="Pending Review">Pending Review</option>
          <option value="Approved">Approved</option>
          <option value="Changes Requested">Changes Requested</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3">Task ID</th>
              <th className="p-3">Title</th>
              <th className="p-3">Project</th>
              <th className="p-3">Assignee</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-500">
                  No tasks found for review.
                </td>
              </tr>
            ) : (
              filtered.map((t, i) => (
                <tr key={t.id || i} className="border-b border-slate-100">
                  <td className="p-3 font-mono text-xs text-slate-500">{t.id}</td>
                  <td className="p-3 font-semibold text-slate-900">{t.title || t.taskTitle}</td>
                  <td className="p-3">{t.projectName || '—'}</td>
                  <td className="p-3">{t.assigneeName || '—'}</td>
                  <td className="p-3">{t.priority || 'Medium'}</td>
                  <td className="p-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                      {t.status || 'Pending'}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => {
                        setSelected(t);
                        setFeedback(t.remarks || '');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Review Modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-start border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900">{selected.title || selected.taskTitle}</h3>
                <p className="text-xs text-slate-500">
                  {selected.id} • Assignee: {selected.assigneeName || '—'}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            {selected.description ? (
              <p className="text-sm text-slate-600">{selected.description}</p>
            ) : null}
            <textarea
              rows={3}
              placeholder="Add code/QA review feedback..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-3 text-sm"
            />
            <div className="flex flex-wrap justify-end gap-2">
              <button
                onClick={() => handleReviewAction('In Progress')}
                className="px-4 py-2 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
              >
                Request Changes
              </button>
              <button
                onClick={() => handleReviewAction('Completed')}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                Approve &amp; Complete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
