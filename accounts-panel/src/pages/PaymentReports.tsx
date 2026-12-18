import { useEffect, useState } from 'react';
import { Download, RefreshCw, Search, IndianRupee, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

type PaymentRow = {
    id: string | number;
    employeeCode: string;
    employeeName: string;
    department: string;
    paymentType: string;
    amount: number;
    paymentMode: string;
    utrNumber: string;
    status: string;
    paymentDate: string;
};

type Summary = {
    totalDisbursed: number;
    pendingAmount: number;
    failedAmount: number;
    totalTransactions: number;
};

const fmtINR = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function PaymentReports() {
    const [rows, setRows] = useState<PaymentRow[]>([]);
    const [summary, setSummary] = useState<Summary>({
        totalDisbursed: 0,
        pendingAmount: 0,
        failedAmount: 0,
        totalTransactions: 0,
    });
    const [loading, setLoading] = useState(true);
    const [typeFilter, setTypeFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [search, setSearch] = useState('');

    const baseUrl =
        (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
        'http://localhost:5000/api/v1';

    const loadReports = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('accountsToken') || localStorage.getItem('token') || '';
            const params = new URLSearchParams({
                type: typeFilter,
                status: statusFilter,
                search,
            });
            const res = await fetch(`${baseUrl}/accounts/payment-reports?${params.toString()}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            });
            const json = await res.json();
            if (json?.success) {
                setRows(Array.isArray(json.data) ? json.data : []);
                if (json.summary) setSummary(json.summary);
            } else {
                toast.error(json?.message || 'Failed to load payment reports');
            }
        } catch {
            toast.error('Network error loading payment reports');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReports();
    }, [typeFilter, statusFilter]);

    const exportCsv = () => {
        if (rows.length === 0) {
            toast.error('No records to export');
            return;
        }
        const headers = ['Employee Code', 'Employee Name', 'Department', 'Type', 'Amount', 'Mode', 'UTR / Ref', 'Date', 'Status'];
        const csvRows = [
            headers.join(','),
            ...rows.map((r) =>
                [
                    r.employeeCode,
                    `"${String(r.employeeName || '').replace(/"/g, '""')}"`,
                    `"${String(r.department || '').replace(/"/g, '""')}"`,
                    r.paymentType,
                    r.amount,
                    r.paymentMode,
                    r.utrNumber || '—',
                    String(r.paymentDate || '').slice(0, 10),
                    r.status,
                ].join(',')
            ),
        ];
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Payment_Reports_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Payment report exported');
    };

    const badgeCls = (st: string) => {
        const s = String(st || '').toLowerCase();
        if (['paid', 'settled', 'completed'].includes(s)) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        if (['failed', 'rejected', 'on-hold'].includes(s)) return 'bg-rose-50 text-rose-700 border-rose-200';
        return 'bg-amber-50 text-amber-700 border-amber-200';
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Payment Reports</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Consolidated salary, expense & payout reconciliation ledger
                    </p>
                </div>
                <div className="flex items-center gap-2.5">
                    <button
                        onClick={loadReports}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700"
                    >
                        <RefreshCw size={15} /> Refresh
                    </button>
                    <button
                        onClick={exportCsv}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm"
                    >
                        <Download size={15} /> Export CSV
                    </button>
                </div>
            </div>

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 size={20} />
                    </div>
                    <div>
                        <div className="text-xs font-semibold text-slate-500 uppercase">Total Disbursed</div>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">{fmtINR(summary.totalDisbursed)}</div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Clock size={20} />
                    </div>
                    <div>
                        <div className="text-xs font-semibold text-slate-500 uppercase">Pending Payouts</div>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">{fmtINR(summary.pendingAmount)}</div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                        <AlertCircle size={20} />
                    </div>
                    <div>
                        <div className="text-xs font-semibold text-slate-500 uppercase">Failed / On-Hold</div>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">{fmtINR(summary.failedAmount)}</div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                        <IndianRupee size={20} />
                    </div>
                    <div>
                        <div className="text-xs font-semibold text-slate-500 uppercase">Transactions</div>
                        <div className="text-xl font-bold text-slate-900 mt-0.5">{summary.totalTransactions}</div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && loadReports()}
                        placeholder="Search employee name, code or UTR..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                </div>
                <div className="flex flex-wrap gap-2.5">
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                        <option value="All">All Types</option>
                        <option value="Salary">Salary</option>
                        <option value="Expense">Expense</option>
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                        <option value="All">All Status</option>
                        <option value="Paid">Paid</option>
                        <option value="Pending">Pending</option>
                        <option value="Failed">Failed</option>
                    </select>
                </div>
            </div>

            {/* Ledger Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200/80 text-xs font-semibold text-slate-500 uppercase">
                                <th className="py-3.5 px-4">Employee</th>
                                <th className="py-3.5 px-4">Department</th>
                                <th className="py-3.5 px-4">Type</th>
                                <th className="py-3.5 px-4">Amount</th>
                                <th className="py-3.5 px-4">Mode</th>
                                <th className="py-3.5 px-4">UTR / Ref No.</th>
                                <th className="py-3.5 px-4">Date</th>
                                <th className="py-3.5 px-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="py-12 text-center">
                                        <div className="flex flex-col items-center justify-center gap-3">
                                            <div className="h-8 w-8 rounded-full border-[3px] border-emerald-100 border-t-emerald-600 animate-spin" />
                                            <p className="text-sm font-medium text-slate-600">Loading payment reports...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : rows.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-10 text-center text-slate-400">
                                        No payment records found.
                                    </td>
                                </tr>
                            ) : (
                                rows.map((r, idx) => (
                                    <tr key={`${r.paymentType}-${r.id}-${idx}`} className="hover:bg-slate-50/70">
                                        <td className="py-3.5 px-4">
                                            <div className="font-semibold text-slate-900">{r.employeeName}</div>
                                            <div className="text-xs text-slate-400">{r.employeeCode}</div>
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-600">{r.department}</td>
                                        <td className="py-3.5 px-4">
                                            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700">
                                                {r.paymentType}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-4 font-bold text-slate-900">{fmtINR(r.amount)}</td>
                                        <td className="py-3.5 px-4 text-slate-600">{r.paymentMode}</td>
                                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600">{r.utrNumber || '—'}</td>
                                        <td className="py-3.5 px-4 text-slate-500">{String(r.paymentDate || '').slice(0, 10) || '—'}</td>
                                        <td className="py-3.5 px-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeCls(r.status)}`}>
                                                {r.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
