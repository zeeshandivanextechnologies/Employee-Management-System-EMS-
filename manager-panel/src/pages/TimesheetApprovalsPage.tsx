import { useState } from 'react';
import { Check, X, Timer } from 'lucide-react';

interface TimesheetItem {
  id: string;
  name: string;
  week: string;
  breakdown: { project: string; hours: number }[];
  status: 'Pending' | 'Approved' | 'Rejected';
}

const initialSheets: TimesheetItem[] = [
  {
    id: 'TS-881',
    name: 'Mohit Rao',
    week: 'Week 48 (24–30 Nov)',
    breakdown: [
      { project: 'EMS Backend API', hours: 22 },
      { project: 'FinTech CRM', hours: 14 },
      { project: 'Team Meetings', hours: 4 },
    ],
    status: 'Pending',
  },
  {
    id: 'TS-882',
    name: 'Rahul Sharma',
    week: 'Week 48 (24–30 Nov)',
    breakdown: [
      { project: 'EMS Frontend', hours: 30 },
      { project: 'Code Reviews', hours: 8 },
      { project: 'Standups', hours: 4 },
    ],
    status: 'Approved',
  },
];

export default function TimesheetApprovalsPage() {
  const [sheets, setSheets] = useState<TimesheetItem[]>(initialSheets);

  const updateStatus = (id: string, status: 'Approved' | 'Rejected') => {
    setSheets((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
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
