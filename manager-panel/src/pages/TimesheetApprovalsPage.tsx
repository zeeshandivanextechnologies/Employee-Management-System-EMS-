import { useEffect, useState } from 'react';
import { Check, X, Timer } from 'lucide-react';
import toast from 'react-hot-toast';

interface TimesheetItem {
  id: string;
  name: string;
  week: string;
  breakdown: { project: string; hours: number }[];
  status: string;
}

export default function TimesheetApprovalsPage() {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
  const [sheets, setSheets] = useState<TimesheetItem[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    fetch(`${baseUrl}/timesheets`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const rows = d?.data || d?.timesheets || [];
        setSheets(
          rows.map((r: any) => ({
            id: String(r.id),
            name: r.employeeName || r.employee_name || 'Employee',
            week: r.weekRange || r.date || 'Current Week',
            breakdown: Array.isArray(r.details?.breakdown)
              ? r.details.breakdown
              : [{ project: r.projectName || r.project_name || 'General', hours: Number(r.totalHours ?? r.total_hours ?? 0) }],
            status: r.status || 'Pending',
          }))
        );
      })
      .catch(() => toast.error('Failed to load timesheets'));
  }, [baseUrl]);

  const updateStatus = async (id: string, status: 'Approved' | 'Rejected') => {
    const token = localStorage.getItem('ems_token');
    try {
      const res = await fetch(`${baseUrl}/timesheets/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        toast.error('Failed to update timesheet');
        return;
      }
      setSheets((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
      toast.success(`Timesheet ${status}`);
    } catch {
      toast.error('Unable to reach backend');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Timesheet Approvals</h1>
        <p className="text-sm text-slate-500 mt-1">
          Review project-wise work hours before approving weekly timesheets.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sheets.map((sheet) => {
          const total = sheet.breakdown.reduce((sum, b) => sum + b.hours, 0);
          return (
            <div key={sheet.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Timer size={18} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{sheet.name}</div>
                    <div className="text-xs text-slate-500">{sheet.id} • {sheet.week}</div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                  {sheet.status}
                </span>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 space-y-1.5 text-sm">
                {sheet.breakdown.map((b) => (
                  <div key={b.project} className="flex justify-between text-slate-600">
                    <span>{b.project}</span>
                    <span className="font-semibold text-slate-800">{b.hours}h</span>
                  </div>
                ))}
                <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold text-slate-900">
                  <span>Total Hours</span>
                  <span>{total}h</span>
                </div>
              </div>

              {sheet.status === 'Pending' && (
                <div className="flex gap-2.5">
                  <button
                    onClick={() => updateStatus(sheet.id, 'Approved')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Check size={15} /> Approve
                  </button>
                  <button
                    onClick={() => updateStatus(sheet.id, 'Rejected')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                  >
                    <X size={15} /> Reject
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
