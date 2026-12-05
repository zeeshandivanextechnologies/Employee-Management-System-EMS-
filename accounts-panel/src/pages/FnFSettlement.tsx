import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function FnFSettlement() {
  const [resignations, setResignations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${baseUrl}/resignations`)
      .then((r) => r.json())
      .then((data) => setResignations(data.data || data.resignations || []))
      .catch(() => toast.error('Unable to load F&F settlements'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Full &amp; Final Settlement (F&amp;F)</h1>
        <p className="text-sm text-slate-500 mt-1">Exit employees pending leave encashment, gratuity, and final payout.</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading...</div>
        ) : resignations.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No exit settlements pending.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {resignations.map((r, idx) => (
              <div key={r.id || idx} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{r.employeeName || r.employee_name || 'Employee'}</p>
                  <p className="text-xs text-slate-500">LWD: {r.lastWorkingDate || r.last_working_date || 'TBD'}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                  {r.status || 'Pending F&F'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
