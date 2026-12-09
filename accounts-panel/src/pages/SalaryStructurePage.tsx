import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

interface ComponentRow {
  name: string;
  amount: number;
}

export default function SalaryStructurePage() {
  const [tab, setTab] = useState<'list' | 'add' | 'assign' | 'history'>('list');
  const [structures, setStructures] = useState<any[]>([]);
  const [revisions, setRevisions] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Structure Form State
  const [structureName, setStructureName] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [employeeType, setEmployeeType] = useState('Full-Time');
  const [salaryType, setSalaryType] = useState('Monthly');
  const [basicSalary, setBasicSalary] = useState('25000');
  const [earnings, setEarnings] = useState<ComponentRow[]>([
    { name: 'HRA', amount: 10000 },
    { name: 'Special Allowance', amount: 5000 },
  ]);
  const [deductions, setDeductions] = useState<ComponentRow[]>([
    { name: 'PF', amount: 1800 },
    { name: 'Professional Tax', amount: 200 },
  ]);
  const [employerContrib, setEmployerContrib] = useState('1800');

  // Assign Form State
  const [selectedEmp, setSelectedEmp] = useState('');
  const [selectedStruct, setSelectedStruct] = useState('');
  const [reason, setReason] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState('2026-12-01');

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [strRes, revRes, empRes] = await Promise.all([
        fetch(`${API_BASE}/payroll/salary-structures`, { headers: getHeaders() }),
        fetch(`${API_BASE}/payroll/salary-revisions`, { headers: getHeaders() }),
        fetch(`${API_BASE}/payroll/financial-records`, { headers: getHeaders() }),
      ]);
      const strJson = await strRes.json().catch(() => ({}));
      const revJson = await revRes.json().catch(() => ({}));
      const empJson = await empRes.json().catch(() => ({}));

      if (Array.isArray(strJson?.structures)) setStructures(strJson.structures);
      if (Array.isArray(revJson?.revisions)) setRevisions(revJson.revisions);
      if (Array.isArray(empJson?.records)) setEmployees(empJson.records);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const totalEarnings = earnings.reduce((s, e) => s + Number(e.amount || 0), 0);
  const grossSalary = Number(basicSalary || 0) + totalEarnings;
  const totalDeductions = deductions.reduce((s, d) => s + Number(d.amount || 0), 0);
  const netSalary = Math.max(0, grossSalary - totalDeductions);
  const annualCtc = (grossSalary + Number(employerContrib || 0)) * (salaryType === 'Monthly' ? 12 : 1);

  const handleCreateStructure = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!structureName.trim()) return;
    const res = await fetch(`${API_BASE}/payroll/salary-structures`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        structureName: structureName.trim(),
        department: department.trim(),
        designation: designation.trim(),
        employeeType,
        salaryType,
        basicSalary: Number(basicSalary || 0),
        earnings,
        deductions,
        employerContributions: Number(employerContrib || 0),
        grossSalary,
        netSalary,
        ctc: annualCtc,
      }),
    });
    if (res.ok) {
      setStructureName('');
      setDepartment('');
      setDesignation('');
      await loadAll();
      setTab('list');
    }
  };

  const handleToggleStatus = async (s: any) => {
    const nextStatus = s.status === 'Active' ? 'Inactive' : 'Active';
    await fetch(`${API_BASE}/payroll/salary-structures/${encodeURIComponent(s.id)}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status: nextStatus }),
    });
    setStructures((prev) => prev.map((item) => (item.id === s.id ? { ...item, status: nextStatus } : item)));
  };

  const handleDelete = async (id: string) => {
    await fetch(`${API_BASE}/payroll/salary-structures/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    setStructures((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((x) => x.employeeCode === selectedEmp);
    const str = structures.find((x) => x.id === selectedStruct);
    if (!emp || !str) return;
    const res = await fetch(`${API_BASE}/payroll/salary-structures/assign`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        structureId: str.id,
        structureName: str.structureName,
        revisedCtc: str.ctc,
        reason: reason.trim() || 'Salary Structure Assignment',
        effectiveFrom,
      }),
    });
    if (res.ok) {
      setReason('');
      await loadAll();
      setTab('history');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-950 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
            Compensation &amp; CTC
          </span>
          <h1 className="text-2xl font-bold mt-1">Salary Structure Management</h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure earnings, deductions, employee assignments &amp; revision history
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'list', label: 'Structures List' },
            { id: 'add', label: '+ Add Structure' },
            { id: 'assign', label: 'Assign / Revise' },
            { id: 'history', label: 'Revision History' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${tab === t.id
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'list' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3">SR. No.</th>
                <th className="p-3">ID</th>
                <th className="p-3">Structure Name</th>
                <th className="p-3">Dept / Designation</th>
                <th className="p-3">Type</th>
                <th className="p-3">Net Salary</th>
                <th className="p-3">Annual CTC</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    Loading salary structures...
                  </td>
                </tr>
              ) : structures.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    No salary structures created yet. Click &quot;+ Add Structure&quot; to create one.
                  </td>
                </tr>
              ) : (
                structures.map((s, index) => (
                  <tr key={s.id} className="border-b border-slate-100">
                    <td className="p-3 font-mono text-xs text-slate-500">{index + 1}</td>
                    <td className="p-3 font-mono text-xs text-slate-500">{s.id}</td>
                    <td className="p-3 font-semibold text-slate-900">{s.structureName}</td>
                    <td className="p-3 text-slate-600">
                      {s.department || '—'} • {s.designation || '—'}
                    </td>
                    <td className="p-3">{s.employeeType} ({s.salaryType})</td>
                    <td className="p-3 font-semibold text-emerald-700">
                      ₹{Number(s.netSalary || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="p-3 font-bold text-slate-900">
                      ₹{Number(s.ctc || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${s.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                          }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="p-3 flex gap-2">
                      <button
                        onClick={() => handleToggleStatus(s)}
                        className="text-xs px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 font-semibold cursor-pointer"
                      >
                        {s.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="text-xs px-2.5 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'add' && (
        <form onSubmit={handleCreateStructure} className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-sm">
            <input
              type="text"
              placeholder="Structure Name *"
              value={structureName}
              onChange={(e) => setStructureName(e.target.value)}
              required
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Designation"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <select
              value={employeeType}
              onChange={(e) => setEmployeeType(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option>Full-Time</option>
              <option>Part-Time</option>
              <option>Contract</option>
            </select>
            <select
              value={salaryType}
              onChange={(e) => setSalaryType(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option>Monthly</option>
              <option>Annual</option>
            </select>
            <input
              type="number"
              placeholder="Basic Salary (INR)"
              value={basicSalary}
              onChange={(e) => setBasicSalary(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 shadow-sm">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-900">Earnings Components</h3>
                <button
                  type="button"
                  onClick={() => setEarnings((p) => [...p, { name: 'Custom Allowance', amount: 0 }])}
                  className="text-xs px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold cursor-pointer"
                >
                  + Add Earning
                </button>
              </div>
              {earnings.map((e, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={e.name}
                    onChange={(ev) => {
                      const next = [...earnings];
                      next[i].name = ev.target.value;
                      setEarnings(next);
                    }}
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                  />
                  <input
                    type="number"
                    value={e.amount}
                    onChange={(ev) => {
                      const next = [...earnings];
                      next[i].amount = Number(ev.target.value);
                      setEarnings(next);
                    }}
                    className="w-32 border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                  />
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 shadow-sm">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-slate-900">Deduction Components</h3>
                <button
                  type="button"
                  onClick={() => setDeductions((p) => [...p, { name: 'Other Deduction', amount: 0 }])}
                  className="text-xs px-3 py-1 rounded-lg bg-rose-50 text-rose-700 font-semibold cursor-pointer"
                >
                  + Add Deduction
                </button>
              </div>
              {deductions.map((d, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={d.name}
                    onChange={(ev) => {
                      const next = [...deductions];
                      next[i].name = ev.target.value;
                      setDeductions(next);
                    }}
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                  />
                  <input
                    type="number"
                    value={d.amount}
                    onChange={(ev) => {
                      const next = [...deductions];
                      next[i].amount = Number(ev.target.value);
                      setDeductions(next);
                    }}
                    className="w-32 border border-slate-300 rounded-lg px-3 py-1.5 text-sm"
                  />
                </div>
              ))}
              <div className="pt-2">
                <label className="text-xs text-slate-500">Employer Contributions (INR)</label>
                <input
                  type="number"
                  value={employerContrib}
                  onChange={(e) => setEmployerContrib(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm mt-1"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-950 text-white rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-6 text-sm">
              <div>Gross: <span className="font-bold text-emerald-400">₹{grossSalary.toLocaleString('en-IN')}</span></div>
              <div>Deductions: <span className="font-bold text-rose-400">₹{totalDeductions.toLocaleString('en-IN')}</span></div>
              <div>Net Salary: <span className="font-bold text-white">₹{netSalary.toLocaleString('en-IN')}</span></div>
              <div>Annual CTC: <span className="font-bold text-emerald-400">₹{annualCtc.toLocaleString('en-IN')}</span></div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer"
            >
              Save Salary Structure
            </button>
          </div>
        </form>
      )}

      {tab === 'assign' && (
        <form
          onSubmit={handleAssign}
          className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl mx-auto space-y-4 shadow-sm"
        >
          <h3 className="font-bold text-slate-900">Assign / Revise Employee Salary Structure</h3>
          <select
            value={selectedEmp}
            onChange={(e) => setSelectedEmp(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Select Employee...</option>
            {employees.map((emp) => (
              <option key={emp.employeeCode} value={emp.employeeCode}>
                {emp.fullName} ({emp.employeeCode})
              </option>
            ))}
          </select>
          <select
            value={selectedStruct}
            onChange={(e) => setSelectedStruct(e.target.value)}
            required
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Select Salary Structure...</option>
            {structures.map((s) => (
              <option key={s.id} value={s.id}>
                {s.structureName} — CTC ₹{Number(s.ctc || 0).toLocaleString('en-IN')}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={effectiveFrom}
            onChange={(e) => setEffectiveFrom(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Salary Revision Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer"
          >
            Assign &amp; Record Revision
          </button>
        </form>
      )}

      {tab === 'history' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="p-3">Employee</th>
                <th className="p-3">Structure</th>
                <th className="p-3">Previous CTC</th>
                <th className="p-3">Revised CTC</th>
                <th className="p-3">Increment</th>
                <th className="p-3">Effective From</th>
                <th className="p-3">Reason</th>
              </tr>
            </thead>
            <tbody>
              {revisions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    No salary revisions recorded yet.
                  </td>
                </tr>
              ) : (
                revisions.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100">
                    <td className="p-3 font-semibold">{r.employeeName} ({r.employeeCode})</td>
                    <td className="p-3">{r.structureName}</td>
                    <td className="p-3">₹{Number(r.previousSalary || 0).toLocaleString('en-IN')}</td>
                    <td className="p-3 font-bold text-emerald-700">₹{Number(r.revisedSalary || 0).toLocaleString('en-IN')}</td>
                    <td className="p-3">
                      {r.incrementAmount >= 0 ? '+' : ''}₹{Number(r.incrementAmount || 0).toLocaleString('en-IN')} ({r.incrementPct}%)
                    </td>
                    <td className="p-3">{r.effectiveFrom}</td>
                    <td className="p-3 text-slate-600">{r.reason}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
