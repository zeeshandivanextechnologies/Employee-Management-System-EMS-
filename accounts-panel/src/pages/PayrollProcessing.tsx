import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function PayrollProcessing() {
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/payroll`);
      const data = await res.json();
      setPayrolls(data.data || data.payrolls || []);
    } catch {
      toast.error('Unable to load payrolls');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/payroll/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setPayrolls((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      toast.success(`Payroll marked ${status}`);
    } catch {
      toast.error('Failed to update payroll');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Payroll Processing</h1>
        <p className="text-sm text-slate-500 mt-1">Verify, approve, and lock monthly employee payrolls.</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading payrolls...</div>
        ) : payrolls.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No payroll records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                  <th className="py-3.5 px-4">Employee</th>
                  <th className="py-3.5 px-4">Month</th>
                  <th className="py-3.5 px-4">Net Salary</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payrolls.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{p.employeeName || p.employeeId}</td>
                    <td className="py-3.5 px-4 text-slate-600">{p.salaryMonth || 'Monthly'}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">₹{Number(p.netSalary ?? p.netPay ?? 0).toLocaleString()}</td>
                    <td className="py-3.5 px-4">
                      <select
                        value={p.status || 'Pending'}
                        onChange={(e) => updateStatus(p.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold cursor-pointer"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Pending">Pending</option>
                        <option value="Verified">Verified</option>
                        <option value="Processed">Processed</option>
                        <option value="Paid">Paid</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
