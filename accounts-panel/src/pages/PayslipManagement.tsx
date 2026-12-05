import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function PayslipManagement() {
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${baseUrl}/payroll`)
      .then((r) => r.json())
      .then((data) => setPayrolls(data.data || data.payrolls || []))
      .catch(() => toast.error('Unable to load payslips'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Payslip Management</h1>
        <p className="text-sm text-slate-500 mt-1">View, reissue, and track monthly employee payslips.</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading payslips...</div>
        ) : payrolls.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No payslips found.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {payrolls.map((p) => (
              <div key={p.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{p.employeeName || p.employeeId}</p>
                  <p className="text-xs text-slate-500">{p.salaryMonth || 'Monthly'} • Net: ₹{Number(p.netSalary ?? p.netPay ?? 0).toLocaleString()}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                  {p.status || 'Generated'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
