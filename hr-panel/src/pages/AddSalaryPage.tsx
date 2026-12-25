import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { API_BASE } from '../services/api';
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

const PAYMENT_MODES = ['Bank Transfer', 'UPI', 'Cheque', 'Cash'];
const PAYMENT_STATUSES = ['Pending', 'Processing', 'Paid', 'Failed'];

export default function AddSalaryPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const baseUrl =
    API_BASE;

  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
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

  // 5. Additional
  const [payslipAttachment, setPayslipAttachment] = useState('');
  const [remarks, setRemarks] = useState('');
  const [createdBy, setCreatedBy] = useState('');
  const [approvedBy, setApprovedBy] = useState('');
  const [approvalDate, setApprovalDate] = useState('');

  useEffect(() => {
    setLoading(true);
    const promises: Promise<any>[] = [
      fetch(`${baseUrl}/account`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.data?.fullName) setCreatedBy(d.data.fullName);
        })
        .catch(() => { }),
      fetch(`${baseUrl}/employees`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const list = d?.employees || d?.data || [];
          if (Array.isArray(list)) {
            setEmployees(list);
            if (editId) {
              const emp = list.find((x: any) => (x.id || x.employee_id) === editId);
              if (emp) {
                setEmployeeCode(editId);
                setDepartment(emp.department || '');
                setDesignation(emp.designation || '');
                setJoiningDate(emp.joining_date ? String(emp.joining_date).slice(0, 10) : '');
              }
            }
          }
        })
        .catch(() => { }),
    ];

    if (editId) {
      promises.push(
        fetch(`${baseUrl}/accounts/salary-structures`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            const list = d?.structures || d?.data || [];
            const existing = Array.isArray(list) ? list.find((s: any) => s.employee_code === editId) : null;
            if (existing) {
              const dt = existing.details || {};
              setBasic(String(existing.basic_salary ?? 0));
              setHra(String(existing.hra ?? 0));
              setSpecial(String(existing.allowances ?? 0));
            setConveyance('0');
            setMedical('0');
            setPf(String(dt.pf ?? existing.deductions ?? 0));
            setPt(String(dt.pt ?? 0));
            if (dt.salaryMonth) setSalaryMonth(dt.salaryMonth);
            if (dt.paymentDate) setPaymentDate(dt.paymentDate);
            if (dt.paymentMode) setPaymentMode(dt.paymentMode);
            if (dt.transactionId) setTransactionId(dt.transactionId);
            if (dt.paymentStatus) setPaymentStatus(dt.paymentStatus);
            if (dt.remarks) setRemarks(dt.remarks);
            if (dt.approvedBy) setApprovedBy(dt.approvedBy);
            if (dt.approvalDate) setApprovalDate(dt.approvalDate);
          }
        })
        .catch(() => {})
      );
    }

    Promise.all(promises).finally(() => setLoading(false));
  }, [baseUrl, editId]);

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
      navigate('/salary');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save salary structure');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading salary form..." />;
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => navigate('/salary')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{editId ? 'Edit Salary Structure' : 'Add Salary Structure'}</h1>
          <p className="text-sm text-slate-500 mt-0.5">Configure employee earnings, deductions, payment mode, and net pay.</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">1. Employee Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Employee Name *</label>
              <select required value={employeeCode} onChange={(e) => handleEmployeeSelect(e.target.value)} className={inputCls}>
                <option value="">Select Employee</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name} ({e.id})</option>
                ))}
              </select>
            </div>
            <div><label className={labelCls}>Employee ID</label><input type="text" readOnly value={employeeCode} className={`${inputCls} `} /></div>
            <div><label className={labelCls}>Department</label><input type="text" readOnly value={department} className={`${inputCls} `} /></div>
            <div><label className={labelCls}>Designation</label><input type="text" readOnly value={designation} className={`${inputCls} `} /></div>
            <div><label className={labelCls}>Joining Date</label><input type="text" readOnly value={joiningDate} className={`${inputCls} `} /></div>
            <div><label className={labelCls}>Salary Month</label><input type="month" value={salaryMonth} onChange={(e) => setSalaryMonth(e.target.value)} className={inputCls} /></div>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">2. Salary Structure (Earnings)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">3. Salary Deductions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div><label className={labelCls}>Provident Fund (PF)</label><input type="number" value={pf} onChange={(e) => setPf(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>ESI</label><input type="number" value={esi} onChange={(e) => setEsi(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Professional Tax</label><input type="number" value={pt} onChange={(e) => setPt(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>TDS</label><input type="number" value={tds} onChange={(e) => setTds(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Loan Deduction</label><input type="number" value={loanDed} onChange={(e) => setLoanDed(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Advance Salary Ded.</label><input type="number" value={advanceDed} onChange={(e) => setAdvanceDed(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Other Deductions</label><input type="number" value={otherDed} onChange={(e) => setOtherDed(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Total Deductions (Auto)</label><input type="text" readOnly value={`₹${totalDeductions.toLocaleString()}`} className={`${inputCls} bg-slate-50 font-bold text-rose-600`} /></div>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">4. Final Salary Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-800">5. Additional Fields</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Payslip Attachment</label>
              <input type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPayslipAttachment(f.name); }} className="w-full text-xs text-slate-600 file:mr-2 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-rose-50 file:text-rose-700" />
            </div>
            <div><label className={labelCls}>Approved By</label><input type="text" value={approvedBy} onChange={(e) => setApprovedBy(e.target.value)} placeholder="Approver Name" className={inputCls} /></div>
            <div><label className={labelCls}>Approval Date</label><input type="date" value={approvalDate} onChange={(e) => setApprovalDate(e.target.value)} className={inputCls} /></div>
            <div className="sm:col-span-2"><label className={labelCls}>Salary Remarks</label><input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional remarks..." className={inputCls} /></div>
            <div><label className={labelCls}>Created By (Auto)</label><input type="text" readOnly value={createdBy} className={`${inputCls} bg-slate-50 text-slate-500`} /></div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={() => navigate('/salary')} className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer">
            {saving ? 'Saving...' : 'Save Salary Structure'}
          </button>
        </div>
      </form>
    </div>
  );
}
