import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function SalaryStructurePage() {
  const [structures, setStructures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${baseUrl}/payroll`)
      .then((r) => r.json())
      .then((data) => setStructures(data.data || data.payrolls || []))
      .catch(() => toast.error('Unable to load salary structures'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Salary Structure</h1>
        <p className="text-sm text-slate-500 mt-1">Employee salary structures synced with backend payroll.</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading...</div>
        ) : structures.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No salary structures found.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {structures.map((s, idx) => (
              <div key={s.id || idx} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{s.employeeName || s.employeeId || 'Employee'}</p>
                  <p className="text-xs text-slate-500">{s.salaryMonth || 'Monthly'}</p>
                </div>
                <span className="font-bold text-emerald-700">₹{Number(s.netSalary ?? s.netPay ?? 0).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
