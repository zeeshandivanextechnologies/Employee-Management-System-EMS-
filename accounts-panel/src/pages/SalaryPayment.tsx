import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const fmt = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default function SalaryPayment() {
    const [runs, setRuns] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [paymentMethod, setPaymentMethod] = useState('NEFT');
    const [selected, setSelected] = useState<any>(null);

    const getHeaders = () => {
        const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
        return {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };
    };

    const loadRuns = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${baseUrl}/payroll/runs`, { headers: getHeaders() });
            const data = await res.json();
            setRuns((data.runs || []).filter((r: any) => r.status === 'Approved' || r.status === 'Paid' || r.status === 'On Hold'));
        } catch {
            toast.error('Unable to load salary payments');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRuns();
    }, []);

    const payments = useMemo(() => {
        const list: any[] = [];
        runs.forEach((run) => {
            (run.items || []).forEach((item: any, idx: number) => {
                list.push({
                    paymentId: `PMT-${run.id}-${idx + 1}`,
                    payrollId: run.id,
                    month: run.month,
                    paymentDate: run.payrollDate,
                    method: paymentMethod,
                    ...item,
                });
            });
        });
        return list;
    }, [runs, paymentMethod]);

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        return payments.filter((p) => {
            const matchSearch =
                !q ||
                (p.fullName || '').toLowerCase().includes(q) ||
                (p.employeeCode || '').toLowerCase().includes(q) ||
                (p.department || '').toLowerCase().includes(q);
            const matchStatus = statusFilter === 'All' || p.paymentStatus === statusFilter;
            return matchSearch && matchStatus;
        });
    }, [payments, search, statusFilter]);

    const handleBulkProcess = async (payrollId: string, status: string) => {
        try {
            const res = await fetch(`${baseUrl}/payroll/runs/${encodeURIComponent(payrollId)}/status`, {
                method: 'PATCH',
                headers: getHeaders(),
                body: JSON.stringify({ status }),
            });
            if (!res.ok) throw new Error();
            toast.success(`Batch ${payrollId} marked as ${status}`);
            await loadRuns();
        } catch {
            toast.error('Failed to process salary payment');
        }
    };

    const handleExportBankCSV = () => {
        if (filtered.length === 0) {
            toast.error('No payment records to export');
            return;
        }
        const headers = [
            'Payment ID',
            'Payroll ID',
            'Employee Code',
            'Employee Name',
            'Department',
            'Bank Account',
            'IFSC Code',
            'Net Salary',
            'Payment Method',
            'Payment Date',
            'Status',
            'Narration',
        ];
        const escapeCsv = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const rows = filtered.map((p) => [
            p.paymentId,
            p.payrollId,
            p.employeeCode,
            p.fullName,
            p.department || '',
            p.bankAccount || '',
            p.ifsc || '',
            Number(p.netSalary || 0).toFixed(2),
            p.method || paymentMethod,
            p.paymentDate || '',
            p.paymentStatus || '',
            `Salary ${p.month || ''}`.trim(),
        ].map(escapeCsv).join(','));
        const csv = [headers.map(escapeCsv).join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `bank-payout-${paymentMethod.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast.success(`Exported ${filtered.length} records for ${paymentMethod}`);
    };

    const totalPayable = payments.reduce((s, p) => s + Number(p.netSalary || 0), 0);
    const totalPaid = payments
        .filter((p) => p.paymentStatus === 'Paid')
        .reduce((s, p) => s + Number(p.netSalary || 0), 0);
    const pendingAmt = totalPayable - totalPaid;
    const paidEmployees = payments.filter((p) => p.paymentStatus === 'Paid').length;

    return (
        <div className=" space-y-6 ">
            <div className="bg-slate-950 rounded-2xl p-6 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-4 border border-slate-800">
                <div>
                    <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
                        Bank Disbursements
                    </span>
                    <h1 className="text-2xl font-bold mt-1">Salary Payment</h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Disburse approved payrolls, track bank transfers &amp; manage payment batches
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="bg-slate-900 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm font-semibold"
                    >
                        <option value="NEFT">NEFT</option>
                        <option value="RTGS">RTGS</option>
                        <option value="IMPS">IMPS</option>
                        <option value="Bank Bulk Transfer">Bank Bulk Transfer</option>
                    </select>
                    <button
                        type="button"
                        onClick={handleExportBankCSV}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl px-4 py-2 text-sm font-bold cursor-pointer whitespace-nowrap"
                    >
                        Export Bank CSV ({paymentMethod})
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'Total Salary Payable', val: fmt(totalPayable) },
                    { label: 'Total Salary Paid', val: fmt(totalPaid) },
                    { label: 'Pending Payments', val: fmt(pendingAmt) },
                    { label: 'Employees Paid', val: paidEmployees },
                ].map((c) => (
                    <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                        <div className="text-xs font-semibold text-slate-500">{c.label}</div>
                        <div className="text-xl font-bold text-slate-900 mt-1">{c.val}</div>
                    </div>
                ))}
            </div>

            {/* Batch Actions */}
            {runs.filter((r) => r.status === 'Approved').length > 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-sm">
                    <h2 className="text-sm font-bold text-slate-900">Approved Batches Ready for Disbursement</h2>
                    <div className="flex flex-wrap gap-3">
                        {runs
                            .filter((r) => r.status === 'Approved')
                            .map((r) => (
                                <div
                                    key={r.id}
                                    className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5"
                                >
                                    <div className="text-sm">
                                        <span className="font-bold text-slate-900">{r.month}</span>{' '}
                                        <span className="text-slate-500">({fmt(r.netSalary)})</span>
                                    </div>
                                    <button
                                        onClick={() => handleBulkProcess(r.id, 'Paid')}
                                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                                    >
                                        Process Batch ({paymentMethod})
                                    </button>
                                </div>
                            ))}
                    </div>
                </div>
            ) : null}

            {/* Filters */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 shadow-sm">
                <input
                    type="text"
                    placeholder="Search employee name, ID or department..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                >
                    <option value="All">All Statuses</option>
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                </select>
            </div>

            {/* Payments Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <tr>
                            <th className="p-3">Payment ID</th>
                            <th className="p-3">Employee</th>
                            <th className="p-3">Bank / IFSC</th>
                            <th className="p-3">Month</th>
                            <th className="p-3">Net Salary</th>
                            <th className="p-3">Method</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={8} className="p-6 text-center text-slate-500">
                                    Loading salary payments...
                                </td>
                            </tr>
                        ) : filtered.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="p-6 text-center text-slate-500">
                                    No salary payment records found.
                                </td>
                            </tr>
                        ) : (
                            filtered.map((p) => (
                                <tr key={p.paymentId} className="border-b border-slate-100">
                                    <td className="p-3 font-mono text-xs text-slate-500">{p.paymentId}</td>
                                    <td className="p-3 font-semibold text-slate-900">
                                        {p.fullName} ({p.employeeCode})
                                    </td>
                                    <td className="p-3 text-xs text-slate-600">
                                        {p.bankAccount} • {p.ifsc}
                                    </td>
                                    <td className="p-3">{p.month}</td>
                                    <td className="p-3 font-bold text-emerald-700">{fmt(p.netSalary)}</td>
                                    <td className="p-3">{p.method}</td>
                                    <td className="p-3">
                                        <span
                                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${p.paymentStatus === 'Paid'
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'bg-amber-50 text-amber-700'
                                                }`}
                                        >
                                            {p.paymentStatus}
                                        </span>
                                    </td>
                                    <td className="p-3">
                                        <button
                                            onClick={() => setSelected(p)}
                                            className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold cursor-pointer"
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {selected ? (
                <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
                        <div className="flex justify-between items-center border-b pb-3">
                            <h3 className="font-bold text-slate-900">Payment Details — {selected.paymentId}</h3>
                            <button
                                onClick={() => setSelected(null)}
                                className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div>Employee: <span className="font-semibold">{selected.fullName} ({selected.employeeCode})</span></div>
                            <div>Payroll ID: <span className="font-semibold">{selected.payrollId}</span></div>
                            <div>Bank Account: <span className="font-semibold">{selected.bankAccount}</span></div>
                            <div>IFSC Code: <span className="font-semibold">{selected.ifsc}</span></div>
                            <div>Method: <span className="font-semibold">{selected.method}</span></div>
                            <div>Net Payable: <span className="font-bold text-emerald-700">{fmt(selected.netSalary)}</span></div>
                            <div>Status: <span className="font-semibold">{selected.paymentStatus}</span></div>
                        </div>
                        <div className="flex justify-end pt-2">
                            <button
                                onClick={() => setSelected(null)}
                                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
