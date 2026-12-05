import { useState } from 'react';
import { Check, X, CalendarDays } from 'lucide-react';

interface LeaveReq {
  id: string;
  name: string;
  type: string;
  dates: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

const initialRequests: LeaveReq[] = [
  { id: 'LV-204', name: 'Amit Verma', type: 'Casual Leave', dates: '05–06 Dec 2026', days: 2, reason: 'Family function in Jaipur', status: 'Pending' },
  { id: 'LV-205', name: 'Mohit Rao', type: 'Sick Leave', dates: '04 Dec 2026', days: 1, reason: 'Fever and doctor consultation', status: 'Pending' },
];

export default function LeaveApprovalsPage() {
  const [requests, setRequests] = useState<LeaveReq[]>(initialRequests);

  const updateStatus = (id: string, status: 'Approved' | 'Rejected') => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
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
