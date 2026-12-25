import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Calculator,
  CheckCircle2,
  Clock,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

interface ResignationItem {
  id: string;
  resignationCode: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  lastWorkingDay: string;
  status: string;
  details?: Record<string, any>;
}

interface FnFRecord {
  settlement_code?: string;
  resignation_code: string;
  employee_code: string;
  employee_name: string;
  department: string;
  designation: string;
  last_working_day: string;
  pending_salary: number | string;
  leave_encashment: number | string;
  bonus_incentives: number | string;
  reimbursements: number | string;
  gratuity: number | string;
  notice_recovery: number | string;
  loan_advance_recovery: number | string;
  asset_recovery: number | string;
  tax_deductions: number | string;
  net_payable: number | string;
  clearance_status: string;
  status: string;
  payment_mode: string;
  payment_date: string;
  utr_number: string;
  remarks: string;
}

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'Clearance Pending': 'bg-orange-50 text-orange-700 border-orange-200',
  Approved: 'bg-blue-50 text-blue-700 border-blue-200',
  'Paid / Settled': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Hold: 'bg-rose-50 text-rose-700 border-rose-200',
};

const fmt = (n: number | string | undefined) =>
  `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function FnFSettlement() {
  const [resignations, setResignations] = useState<ResignationItem[]>([]);
  const [fnfMap, setFnfMap] = useState<Record<string, FnFRecord>>({});
  const [summary, setSummary] = useState({
    pending_count: 0,
    clearance_pending_count: 0,
    ready_count: 0,
    ready_amount: 0,
    settled_amount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selected, setSelected] = useState<ResignationItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    pendingSalary: '0',
    leaveEncashment: '0',
    bonusIncentives: '0',
    reimbursements: '0',
    gratuity: '0',
    noticeRecovery: '0',
    loanAdvanceRecovery: '0',
    assetRecovery: '0',
    taxDeductions: '0',
    clearanceStatus: 'Pending',
    status: 'Pending',
    paymentMode: 'Bank Transfer',
    paymentDate: '',
    utrNumber: '',
    remarks: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [resRes, fnfRes] = await Promise.all([
        fetch(`${baseUrl}/resignations`),
        fetch(`${baseUrl}/operations/fnf`),
      ]);
      const resData = await resRes.json();
      const fnfData = await fnfRes.json();
      setResignations(resData.data || resData.resignations || []);
      const map: Record<string, FnFRecord> = {};
      (fnfData.data || []).forEach((rec: FnFRecord) => {
        map[rec.resignation_code] = rec;
      });
      setFnfMap(map);
      if (fnfData.summary) setSummary(fnfData.summary);
    } catch {
      toast.error('Unable to load F&F settlements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resignations
      .map((r) => {
        const rec = fnfMap[r.resignationCode];
        const gross = rec
          ? Number(rec.pending_salary) +
            Number(rec.leave_encashment) +
            Number(rec.bonus_incentives) +
            Number(rec.reimbursements) +
            Number(rec.gratuity)
          : 0;
        const deductions = rec
          ? Number(rec.notice_recovery) +
            Number(rec.loan_advance_recovery) +
            Number(rec.asset_recovery) +
            Number(rec.tax_deductions)
          : 0;
        const status = rec?.status || 'Pending';
        const clearanceStatus =
          rec?.clearance_status ||
          (r.details?.assetsReturned === 'Returned' ? 'Assets Cleared' : 'Pending');
        return { r, rec, gross, deductions, net: gross - deductions, status, clearanceStatus };
      })
      .filter(({ r, status }) => {
        if (statusFilter !== 'All' && status !== statusFilter) return false;
        if (!q) return true;
        return (
          r.resignationCode?.toLowerCase().includes(q) ||
          r.employeeName?.toLowerCase().includes(q) ||
          r.employeeId?.toLowerCase().includes(q) ||
          r.department?.toLowerCase().includes(q)
        );
      });
  }, [resignations, fnfMap, search, statusFilter]);

  const openModal = (r: ResignationItem) => {
    const rec = fnfMap[r.resignationCode];
    setSelected(r);
    setForm({
      pendingSalary: String(rec?.pending_salary ?? 0),
      leaveEncashment: String(rec?.leave_encashment ?? 0),
      bonusIncentives: String(rec?.bonus_incentives ?? 0),
      reimbursements: String(rec?.reimbursements ?? 0),
      gratuity: String(rec?.gratuity ?? 0),
      noticeRecovery: String(rec?.notice_recovery ?? 0),
      loanAdvanceRecovery: String(rec?.loan_advance_recovery ?? 0),
      assetRecovery: String(rec?.asset_recovery ?? 0),
      taxDeductions: String(rec?.tax_deductions ?? 0),
      clearanceStatus:
        rec?.clearance_status ||
        (r.details?.assetsReturned === 'Returned' ? 'All Cleared' : 'Pending'),
      status: rec?.status || 'Pending',
      paymentMode: rec?.payment_mode || 'Bank Transfer',
      paymentDate: rec?.payment_date || '',
      utrNumber: rec?.utr_number || '',
      remarks: rec?.remarks || '',
    });
  };

  const liveGross =
    Number(form.pendingSalary || 0) +
    Number(form.leaveEncashment || 0) +
    Number(form.bonusIncentives || 0) +
    Number(form.reimbursements || 0) +
    Number(form.gratuity || 0);
  const liveDeductions =
    Number(form.noticeRecovery || 0) +
    Number(form.loanAdvanceRecovery || 0) +
    Number(form.assetRecovery || 0) +
    Number(form.taxDeductions || 0);
  const liveNet = liveGross - liveDeductions;

  const saveSettlement = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(
        `${baseUrl}/operations/fnf/${encodeURIComponent(selected.resignationCode)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employeeCode: selected.employeeId,
            employeeName: selected.employeeName,
            department: selected.department,
            designation: selected.designation,
            lastWorkingDay: selected.lastWorkingDay,
            ...form,
          }),
        }
      );
      if (!res.ok) throw new Error();
      toast.success(`F&F Settlement saved for ${selected.employeeName}`);
      setSelected(null);
      await loadData();
    } catch {
      toast.error('Failed to save F&F settlement');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Full &amp; Final Settlement (F&amp;F)</h1>
        <p className="text-sm text-slate-500 mt-1">
          Calculate exit earnings, deductions, clearances, and final payout for resigning employees.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600"><Clock size={20} /></div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Pending Settlements</p>
            <p className="text-xl font-bold text-slate-900">{summary.pending_count}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-orange-50 text-orange-600"><ShieldCheck size={20} /></div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Clearance Pending</p>
            <p className="text-xl font-bold text-slate-900">{summary.clearance_pending_count}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600"><Wallet size={20} /></div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Ready for Payout</p>
            <p className="text-xl font-bold text-slate-900">{summary.ready_count}</p>
            <p className="text-xs text-slate-500">{fmt(summary.ready_amount)}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={20} /></div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Settled / Paid</p>
            <p className="text-xl font-bold text-slate-900">{fmt(summary.settled_amount)}</p>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee, code, or department..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white cursor-pointer"
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Clearance Pending">Clearance Pending</option>
          <option value="Approved">Approved</option>
          <option value="Paid / Settled">Paid / Settled</option>
          <option value="Hold">Hold</option>
        </select>
      </div>

      {/* Settlements Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading F&amp;F settlements...</div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No exit settlements found.</div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase border-b border-slate-200/80">
              <tr>
                <th className="px-4 py-3">Resignation</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">LWD</th>
                <th className="px-4 py-3">Clearance</th>
                <th className="px-4 py-3 text-right">Earnings</th>
                <th className="px-4 py-3 text-right">Deductions</th>
                <th className="px-4 py-3 text-right">Net Payable</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ r, gross, deductions, net, status, clearanceStatus }) => (
                <tr key={r.id || r.resignationCode} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">{r.resignationCode}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{r.employeeName}</div>
                    <div className="text-xs text-slate-500">{r.employeeId} • {r.department}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{r.lastWorkingDay || 'TBD'}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">{clearanceStatus}</td>
                  <td className="px-4 py-3 text-right text-emerald-700 font-medium whitespace-nowrap">{fmt(gross)}</td>
                  <td className="px-4 py-3 text-right text-rose-600 font-medium whitespace-nowrap">{fmt(deductions)}</td>
                  <td className="px-4 py-3 text-right font-bold text-slate-900 whitespace-nowrap">{fmt(net)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full border text-xs font-semibold ${STATUS_STYLES[status] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
                      {status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openModal(r)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Calculator size={13} /> Calculate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Calculation & Payout Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  F&amp;F Calculation — {selected.employeeName}
                </h3>
                <p className="text-xs text-slate-500">
                  {selected.resignationCode} • {selected.employeeId} • LWD: {selected.lastWorkingDay || 'TBD'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Earnings */}
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/70 space-y-2.5">
                <h4 className="text-xs font-bold text-emerald-800 uppercase">Earnings (+)</h4>
                {[
                  ['pendingSalary', 'Pending Salary'],
                  ['leaveEncashment', 'Leave Encashment'],
                  ['bonusIncentives', 'Bonus / Incentives'],
                  ['reimbursements', 'Expense Reimbursements'],
                  ['gratuity', 'Gratuity'],
                ].map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <label className="text-xs text-slate-700">{label}</label>
                    <input
                      type="number"
                      value={(form as any)[key]}
                      onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                      className="w-28 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs text-right"
                    />
                  </div>
                ))}
                <div className="pt-2 border-t border-emerald-200 flex justify-between text-xs font-bold text-emerald-800">
                  <span>Total Earnings</span>
                  <span>{fmt(liveGross)}</span>
                </div>
              </div>

              {/* Deductions */}
              <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-200/70 space-y-2.5">
                <h4 className="text-xs font-bold text-rose-800 uppercase">Deductions (−)</h4>
                {[
                  ['noticeRecovery', 'Notice Period Recovery'],
                  ['loanAdvanceRecovery', 'Loan / Advance Balance'],
                  ['assetRecovery', 'Asset Damage / Loss'],
                  ['taxDeductions', 'PF / ESI / PT / TDS'],
                ].map(([key, label]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <label className="text-xs text-slate-700">{label}</label>
                    <input
                      type="number"
                      value={(form as any)[key]}
                      onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                      className="w-28 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs text-right"
                    />
                  </div>
                ))}
                <div className="pt-2 border-t border-rose-200 flex justify-between text-xs font-bold text-rose-800">
                  <span>Total Deductions</span>
                  <span>{fmt(liveDeductions)}</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 text-white flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide">
                {liveNet >= 0 ? 'Net Payable to Employee' : 'Net Recoverable from Employee'}
              </span>
              <span className="text-lg font-bold">{fmt(liveNet)}</span>
            </div>

            {/* Status & Payout Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Clearance Status</label>
                <select
                  value={form.clearanceStatus}
                  onChange={(e) => setForm((p) => ({ ...p, clearanceStatus: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>All Cleared</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Settlement Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Pending</option>
                  <option>Clearance Pending</option>
                  <option>Approved</option>
                  <option>Paid / Settled</option>
                  <option>Hold</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Mode</label>
                <select
                  value={form.paymentMode}
                  onChange={(e) => setForm((p) => ({ ...p, paymentMode: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Bank Transfer</option>
                  <option>Cheque</option>
                  <option>Payroll Merge</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Date</label>
                <input
                  type="date"
                  value={form.paymentDate}
                  onChange={(e) => setForm((p) => ({ ...p, paymentDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">UTR / Reference Number</label>
                <input
                  type="text"
                  value={form.utrNumber}
                  onChange={(e) => setForm((p) => ({ ...p, utrNumber: e.target.value }))}
                  placeholder="Enter bank UTR or cheque reference..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Remarks</label>
                <textarea
                  rows={2}
                  value={form.remarks}
                  onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))}
                  placeholder="Notes for F&F settlement..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={saveSettlement}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 size={14} /> {saving ? 'Saving...' : 'Save Settlement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
