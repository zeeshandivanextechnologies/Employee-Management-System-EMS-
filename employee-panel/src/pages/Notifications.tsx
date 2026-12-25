import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface NotifItem {
  id: string;
  type: string;
  message: string;
  date: string;
  to: string;
}

export default function Notifications() {
  const navigate = useNavigate();
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeId = stored.employeeCode || '';

  const [rows, setRows] = useState<NotifItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/dashboard/employee-notifications?employeeId=${encodeURIComponent(employeeId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && Array.isArray(d.data)) setRows(d.data);
      })
      .catch(() => toast.error('Failed to load notifications'))
      .finally(() => setLoading(false));
  }, [employeeId, baseUrl]);

  const markAllRead = () => {
    setReadIds(rows.map((r) => r.id));
    toast.success('All notifications marked as read');
  };

  if (loading) {
    return <PageLoader text="Loading notifications..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">Task assignments, leave approvals, notices, and trainings.</p>
        </div>
        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <CheckCheck size={16} />
          Mark All Read
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <Bell size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Recent Alerts</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Notification</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading notifications...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No notifications found.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => {
                  const isRead = readIds.includes(r.id);
                  return (
                    <tr
                      key={r.id}
                      onClick={() => {
                        if (!isRead) setReadIds((prev) => [...prev, r.id]);
                        navigate(r.to);
                      }}
                      className="hover:bg-slate-50/70 cursor-pointer"
                    >
                      <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700">
                          {r.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">{r.message}</td>
                      <td className="py-3 px-4 text-slate-500">{r.date}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${isRead ? 'bg-slate-100 text-slate-600' : 'bg-amber-50 text-amber-700'
                            }`}
                        >
                          {isRead ? 'Read' : 'Unread'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
