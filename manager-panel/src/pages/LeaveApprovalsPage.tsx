import { useEffect, useState } from 'react';
import { Check, X, CalendarDays } from 'lucide-react';
import toast from 'react-hot-toast';

interface LeaveReq {
  id: string;
  name: string;
  type: string;
  dates: string;
  days: number;
  reason: string;
  status: string;
}

export default function LeaveApprovalsPage() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
  const [requests, setRequests] = useState<LeaveReq[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    fetch(`${baseUrl}/leaves`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const rows = d?.leaves || d?.data || d?.requests || [];
        setRequests(
          rows.map((r: any) => ({
            id: String(r.id),
            name: r.employee_name || r.employeeName || 'Employee',
            type: r.leave_type || r.leaveType || 'Leave',
            dates: `${(r.from_date || r.fromDate || '').slice(0, 10)} – ${(r.to_date || r.toDate || '').slice(0, 10)}`,
            days: Number(r.days || 1),
            reason: r.reason || '—',
            status: r.status || 'Pending',
          }))
        );
      })
      .catch(() => toast.error('Failed to load leave requests'))
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const updateStatus = async (id: string, status: 'Approved' | 'Rejected') => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/leaves/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        toast.error('Failed to update leave status');
        return;
      }
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      toast.success(`Leave ${status}`);
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Leave Approvals</h1>
        <p className="text-sm text-slate-500 mt-1">
          Approve or reject team leave requests before forwarding to HR.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {requests.map((req) => (
          <div key={req.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <CalendarDays size={18} />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{req.name}</div>
                  <div className="text-xs text-slate-500">{req.id} • {req.type} ({req.days}d)</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                {req.status}
              </span>
            </div>

            <div className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3">
              <div className="text-xs font-semibold text-slate-400 mb-1">Dates: {req.dates}</div>
              {req.reason}
            </div>

            {req.status === 'Pending' && (
              <div className="flex gap-2.5">
                <button
                  onClick={() => updateStatus(req.id, 'Approved')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Check size={15} /> Approve
                </button>
                <button
                  onClick={() => updateStatus(req.id, 'Rejected')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                >
                  <X size={15} /> Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
