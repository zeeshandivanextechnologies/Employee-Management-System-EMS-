import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function TaxReports() {
  const [payrolls, setPayrolls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${baseUrl}/payroll`)
      .then((r) => r.json())
      .then((data) => setPayrolls(data.data || data.payrolls || []))
      .catch(() => toast.error('Unable to load tax reports'))
      .finally(() => setLoading(false));
  }, []);

  const totals = useMemo(() => {
    return payrolls.reduce(
      (acc, p) => {
        acc.pf += Number(p.pf || 0);
        acc.pt += Number(p.professionalTax || 0);
        acc.tds += Number(p.tds || 0);
        return acc;
      },
      { pf: 0, pt: 0, tds: 0 }
    );
  }, [payrolls]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tax &amp; Statutory Reports</h1>
        <p className="text-sm text-slate-500 mt-1">Live TDS, Provident Fund (PF), and Professional Tax summary.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Total TDS Deducted</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">₹{totals.tds.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Total PF Contribution</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">₹{totals.pf.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <p className="text-xs font-medium text-slate-500">Professional Tax</p>
          <p className="text-2xl font-bold text-sky-600 mt-1">₹{totals.pt.toLocaleString()}</p>
        </div>
      </div>
      {loading && <p className="text-sm text-slate-500">Loading statutory data...</p>}
    </div>
  );
}
