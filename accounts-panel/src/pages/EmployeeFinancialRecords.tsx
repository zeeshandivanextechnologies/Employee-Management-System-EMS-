import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

interface FinancialRecord {
  employeeCode: string;
  fullName: string;
  department: string;
  designation: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  ctc: number;
  lastIncrement: string;
}

export default function EmployeeFinancialRecords() {
  const [records, setRecords] = useState<FinancialRecord[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    fetch(`${API_BASE}/payroll/financial-records`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.records)) setRecords(data.records);
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const filtered = records.filter(
    (r) =>
      r.fullName.toLowerCase().includes(search.toLowerCase()) ||
      r.employeeCode.toLowerCase().includes(search.toLowerCase()) ||
      r.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employee Financial Records</h1>
          <p className="text-sm text-slate-500">
            Salary, increment, deduction &amp; bank account records
          </p>
        </div>
        <input
          type="text"
          placeholder="Search employee or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full md:w-72"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3">Employee</th>
              <th className="p-3">Department</th>
              <th className="p-3">Bank Name</th>
              <th className="p-3">Account No.</th>
              <th className="p-3">IFSC</th>
              <th className="p-3">CTC</th>
              <th className="p-3">Last Increment</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-500">
                  Loading financial records...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-500">
                  No financial records found.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.employeeCode} className="border-b border-slate-100">
                  <td className="p-3 font-medium text-slate-800">
                    {r.fullName} ({r.employeeCode})
                  </td>
                  <td className="p-3">{r.department || '—'}</td>
                  <td className="p-3">{r.bankName}</td>
                  <td className="p-3">{r.accountNumber}</td>
                  <td className="p-3">{r.ifsc}</td>
                  <td className="p-3 font-semibold">
                    {r.ctc ? `₹${Number(r.ctc).toLocaleString()}` : '—'}
                  </td>
                  <td className="p-3">{r.lastIncrement}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
