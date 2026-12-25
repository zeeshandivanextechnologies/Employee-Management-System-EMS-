import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Search, Loader2, Pencil, Trash2, X } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1';

const PAYMENT_MODES = ['Bank Transfer', 'UPI', 'Cheque', 'Cash'];
const PAYMENT_STATUSES = ['Pending', 'Processing', 'Paid', 'Failed'];

export default function Salary() {
  const navigate = useNavigate();
  const baseUrl = API_BASE;

  const [rows, setRows] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // 1. Employee Information
  const [employeeCode, setEmployeeCode] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [joiningDate, setJoiningDate] = useState('');
  const [salaryMonth, setSalaryMonth] = useState(() => new Date().toISOString().slice(0, 7));

  // 2. Earnings
  const [basic, setBasic] = useState('0');
  const [hra, setHra] = useState('0');
  const [conveyance, setConveyance] = useState('0');
  const [medical, setMedical] = useState('0');
  const [special, setSpecial] = useState('0');
  const [otherAllowance, setOtherAllowance] = useState('0');
  const [bonus, setBonus] = useState('0');
  const [overtime, setOvertime] = useState('0');

  // 3. Deductions
  const [pf, setPf] = useState('0');
  const [esi, setEsi] = useState('0');
  const [pt, setPt] = useState('0');
  const [tds, setTds] = useState('0');
  const [loanDed, setLoanDed] = useState('0');
  const [advanceDed, setAdvanceDed] = useState('0');
  const [otherDed, setOtherDed] = useState('0');

  // 4. Final Salary & Payment
  const [paymentDate, setPaymentDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paymentMode, setPaymentMode] = useState('Bank Transfer');
  const [transactionId, setTransactionId] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('Pending');

  // 6. Additional
  const [payslipAttachment, setPayslipAttachment] = useState('');
  const [remarks, setRemarks] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  const [approvedBy, setApprovedBy] = useState('');
  const [approvalDate, setApprovalDate] = useState('');

  const loadData = () => {
    setLoading(true);
    fetch(`${baseUrl}/accounts/salary-structures`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.structures || d?.data || [];
        if (Array.isArray(list)) setRows(list);
      })
      .catch(() => toast.error('Unable to load salary structures'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    fetch(`${baseUrl}/employees`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.employees || d?.data || [];
        if (Array.isArray(list)) setEmployees(list);
      })
      .catch(() => { });
  }, [baseUrl]);

  const grossSalary =
    Number(basic || 0) +
    Number(hra || 0) +
    Number(conveyance || 0) +
    Number(medical || 0) +
    Number(special || 0) +
    Number(otherAllowance || 0) +
    Number(bonus || 0) +
    Number(overtime || 0);

  const totalDeductions =
    Number(pf || 0) +
    Number(esi || 0) +
    Number(pt || 0) +
    Number(tds || 0) +
    Number(loanDed || 0) +
    Number(advanceDed || 0) +
    Number(otherDed || 0);

  const netSalary = grossSalary - totalDeductions;

  const handleEmployeeSelect = (code: string) => {
    setEmployeeCode(code);
    const emp = employees.find((x) => (x.id || x.employee_id) === code);
    if (emp) {
      setDepartment(emp.department || '');
      setDesignation(emp.designation || '');
      setJoiningDate(emp.joining_date ? String(emp.joining_date).slice(0, 10) : '');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeCode) {
      toast.error('Please select an employee');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${baseUrl}/accounts/salary-structure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeId: employeeCode,
          basic: Number(basic || 0),
          hra: Number(hra || 0),
          conveyance: Number(conveyance || 0),
          special:
            Number(medical || 0) +
            Number(special || 0) +
            Number(otherAllowance || 0) +
            Number(bonus || 0) +
            Number(overtime || 0),
          pf:
            Number(pf || 0) +
            Number(esi || 0) +
            Number(tds || 0) +
            Number(loanDed || 0) +
            Number(advanceDed || 0) +
            Number(otherDed || 0),
          pt: Number(pt || 0),
          gross: grossSalary,
          deductions: totalDeductions,
          net: netSalary,
          salaryMonth,
          paymentDate,
          paymentMode,
          transactionId,
          paymentStatus,
          payslipAttachment,
          remarks,
          createdBy,
          approvedBy,
          approvalDate,
        }),
      });
      if (!res.ok) throw new Error('Failed to save salary structure');
      toast.success('Salary structure saved');
      setModalOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save salary structure');
    } finally {
      setSaving(false);
    }
  };

  const filtered = rows.filter((r) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      String(r.employee_name || '').toLowerCase().includes(q) ||
      String(r.employee_code || '').toLowerCase().includes(q)
    );
  });

  if (loading) {
    return <PageLoader text="Loading salary records..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employee Salary</h1>
          <p className="text-sm text-slate-500 mt-1">Manage employee salary structures, allowances, and net pay.</p>
        </div>
        <button
          onClick={() => navigate('/add-salary')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Add Salary Structure
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by employee..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Basic</th>
                <th className="py-3 px-4">HRA</th>
                <th className="py-3 px-4">Allowances</th>
                <th className="py-3 px-4">Deductions</th>
                <th className="py-3 px-4">Net Salary</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-rose-600" /> Loading salary structures...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No salary structures found.
                  </td>
                </tr>
              ) : (
                filtered.map((r, idx) => (
                  <tr key={r.id || idx} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {r.employee_name} <span className="text-xs text-slate-400">({r.employee_code})</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">₹{Number(r.basic_salary || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-600">₹{Number(r.hra || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-600">₹{Number(r.allowances || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 text-rose-600">₹{Number(r.deductions || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">₹{Number(r.net_salary || 0).toLocaleString()}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/add-salary?edit=${encodeURIComponent(r.employee_code)}`)}
                          title="Edit Salary"
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={async () => {
                            if (!window.confirm(`Delete salary structure for ${r.employee_name}?`)) return;
                            const res = await fetch(`${baseUrl}/accounts/salary-structure/${encodeURIComponent(r.employee_code)}`, {
                              method: 'DELETE',
                            });
                            if (res.ok) {
                              setRows((prev) => prev.filter((x) => x.employee_code !== r.employee_code));
                              toast.success('Salary structure deleted');
                            } else {
                              toast.error('Failed to delete');
                            }
                          }}
                          title="Delete Salary"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-3xl p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Add Salary Structure</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-5">
              {/* 1. Employee Information */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600">1. Employee Information</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Employee Name *</label>
                    <select required value={employeeCode} onChange={(e) => handleEmployeeSelect(e.target.value)} className={inputCls}>
                      <option value="">Select Employee</option>
                      {employees.map((e) => (
                        <option key={e.id} value={e.id}>{e.name} ({e.id})</option>
                      ))}
                    </select>
                  </div>
                  <div><label className={labelCls}>Employee ID</label><input type="text" readOnly value={employeeCode} className={`${inputCls} bg-slate-50 text-slate-500`} /></div>
                  <div><label className={labelCls}>Department</label><input type="text" readOnly value={department} className={`${inputCls} bg-slate-50 text-slate-500`} /></div>
                  <div><label className={labelCls}>Designation</label><input type="text" readOnly value={designation} className={`${inputCls} bg-slate-50 text-slate-500`} /></div>
                  <div><label className={labelCls}>Joining Date</label><input type="text" readOnly value={joiningDate} className={`${inputCls} bg-slate-50 text-slate-500`} /></div>
                  <div><label className={labelCls}>Salary Month</label><input type="month" value={salaryMonth} onChange={(e) => setSalaryMonth(e.target.value)} className={inputCls} /></div>
                </div>
              </div>

              {/* 2. Salary Structure (Earnings) */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600">2. Salary Structure (Earnings)</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div><label className={labelCls}>Basic Salary</label><input type="number" value={basic} onChange={(e) => setBasic(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>HRA</label><input type="number" value={hra} onChange={(e) => setHra(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Conveyance Allowance</label><input type="number" value={conveyance} onChange={(e) => setConveyance(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Medical Allowance</label><input type="number" value={medical} onChange={(e) => setMedical(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Special Allowance</label><input type="number" value={special} onChange={(e) => setSpecial(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Other Allowance</label><input type="number" value={otherAllowance} onChange={(e) => setOtherAllowance(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Bonus / Incentive</label><input type="number" value={bonus} onChange={(e) => setBonus(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Overtime Amount</label><input type="number" value={overtime} onChange={(e) => setOvertime(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Gross Salary (Auto)</label><input type="text" readOnly value={`₹${grossSalary.toLocaleString()}`} className={`${inputCls} bg-slate-50 font-bold text-sky-700`} /></div>
                </div>
              </div>

              {/* 3. Salary Deductions */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600">3. Salary Deductions</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div><label className={labelCls}>Provident Fund (PF)</label><input type="number" value={pf} onChange={(e) => setPf(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>ESI</label><input type="number" value={esi} onChange={(e) => setEsi(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Professional Tax</label><input type="number" value={pt} onChange={(e) => setPt(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>TDS</label><input type="number" value={tds} onChange={(e) => setTds(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Loan Deduction</label><input type="number" value={loanDed} onChange={(e) => setLoanDed(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Advance Salary Ded.</label><input type="number" value={advanceDed} onChange={(e) => setAdvanceDed(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Other Deductions</label><input type="number" value={otherDed} onChange={(e) => setOtherDed(e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Total Deductions (Auto)</label><input type="text" readOnly value={`₹${totalDeductions.toLocaleString()}`} className={`${inputCls} bg-slate-50 font-bold text-rose-600`} /></div>
                </div>
              </div>

              {/* 4. Final Salary Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600">4. Final Salary Details</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div><label className={labelCls}>Net Salary (Auto)</label><input type="text" readOnly value={`₹${netSalary.toLocaleString()}`} className={`${inputCls} bg-emerald-50 font-bold text-emerald-700`} /></div>
                  <div><label className={labelCls}>Payment Date</label><input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} className={inputCls} /></div>
                  <div>
                    <label className={labelCls}>Payment Mode</label>
                    <select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)} className={inputCls}>
                      {PAYMENT_MODES.map((m) => <option key={m}>{m}</option>)}
                    </select>
                  </div>
                  <div><label className={labelCls}>Transaction ID</label><input type="text" value={transactionId} onChange={(e) => setTransactionId(e.target.value)} placeholder="TXN-..." className={inputCls} /></div>
                  <div>
                    <label className={labelCls}>Payment Status</label>
                    <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} className={inputCls}>
                      {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* 5. Additional Fields */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600">5. Additional Fields</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className={labelCls}>Payslip Attachment</label>
                    <input type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPayslipAttachment(f.name); }} className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:bg-rose-50 file:text-rose-700" />
                  </div>
                  <div><label className={labelCls}>Approved By</label><input type="text" value={approvedBy} onChange={(e) => setApprovedBy(e.target.value)} placeholder="Approver Name" className={inputCls} /></div>
                  <div><label className={labelCls}>Approval Date</label><input type="date" value={approvalDate} onChange={(e) => setApprovalDate(e.target.value)} className={inputCls} /></div>
                  <div className="sm:col-span-2"><label className={labelCls}>Salary Remarks</label><input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional remarks..." className={inputCls} /></div>
                  <div><label className={labelCls}>Created By (Auto)</label><input type="text" readOnly value={createdBy} className={`${inputCls} bg-slate-50 text-slate-500`} /></div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Salary'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
