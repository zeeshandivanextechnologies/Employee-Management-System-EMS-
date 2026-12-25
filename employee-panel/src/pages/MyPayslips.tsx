import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
// @ts-ignore
import { jsPDF } from 'jspdf';
import { FileText, Download, Eye, X, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

export default function MyPayslips() {
  const baseUrl = API_BASE;

  const stored = (() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const employeeId = stored.employeeCode || '';
  const employeeName = stored.fullName || '';

  const [payslips, setPayslips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/accounts/salary-structures`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.structures || d?.data || [];
        if (Array.isArray(list)) {
          const mine = list.filter(
            (s: any) =>
              s.employee_code === employeeId ||
              (employeeName && s.employee_name?.toLowerCase() === employeeName.toLowerCase())
          );
          setPayslips(
            mine.map((s: any, idx: number) => {
              const dt = s.details || {};
              const basic = Number(s.basic_salary || 0);
              const hra = Number(s.hra || 0);
              const allowances = Number(s.allowances || 0);
              const deductions = Number(s.deductions || 0);
              const net = Number(s.net_salary || basic + hra + allowances - deductions);
              return {
                id: s.id || idx,
                payslipCode: `PAY-${s.employee_code}-${dt.salaryMonth || new Date().toISOString().slice(0, 7)}`,
                employeeCode: s.employee_code,
                employeeName: s.employee_name || employeeName,
                salaryMonth: dt.salaryMonth || new Date().toISOString().slice(0, 7),
                basic,
                hra,
                allowances,
                gross: basic + hra + allowances,
                deductions,
                net,
                paymentMode: dt.paymentMode || 'Bank Transfer',
                paymentStatus: dt.paymentStatus || 'Paid',
                paymentDate: dt.paymentDate || new Date().toISOString().slice(0, 10),
                transactionId: dt.transactionId || '—',
              };
            })
          );
        }
      })
      .catch(() => toast.error('Failed to load payslips'))
      .finally(() => setLoading(false));
  }, [employeeId, employeeName, baseUrl]);

  useEffect(() => {
    document.body.style.overflow = selected ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [selected]);

  const downloadPayslip = (p: any) => {
    try {
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      doc.setFontSize(18);
      doc.setTextColor(2, 132, 199);
      doc.text('EMS Tech Pvt. Ltd.', 15, 20);
      doc.setFontSize(11);
      doc.setTextColor(71, 85, 105);
      doc.text(`Salary Payslip — ${p.salaryMonth}`, 15, 27);
      doc.text(`Payslip ID: ${p.payslipCode}`, 135, 20);
      doc.text(`Date: ${p.paymentDate}`, 135, 27);

      doc.setDrawColor(2, 132, 199);
      doc.line(15, 32, 195, 32);

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(11);
      doc.text(`Employee: ${p.employeeName} (${p.employeeCode})`, 15, 42);
      doc.text(`Payment Mode: ${p.paymentMode}   |   Status: ${p.paymentStatus}`, 15, 49);

      let y = 62;
      const rows: [string, string][] = [
        ['Basic Salary', `Rs. ${p.basic.toLocaleString()}`],
        ['House Rent Allowance (HRA)', `Rs. ${p.hra.toLocaleString()}`],
        ['Allowances', `Rs. ${p.allowances.toLocaleString()}`],
        ['Gross Pay', `Rs. ${p.gross.toLocaleString()}`],
        ['Total Deductions', `-Rs. ${p.deductions.toLocaleString()}`],
        ['Net Pay', `Rs. ${p.net.toLocaleString()}`],
      ];

      rows.forEach(([label, val], idx) => {
        if (idx === 5) {
          doc.setFillColor(240, 249, 255);
          doc.rect(15, y - 5, 180, 9, 'F');
          doc.setFont('helvetica', 'bold');
        } else if (idx === 3) {
          doc.setFont('helvetica', 'bold');
        } else {
          doc.setFont('helvetica', 'normal');
        }
        doc.text(label, 18, y);
        doc.text(val, 190, y, { align: 'right' });
        doc.setDrawColor(226, 232, 240);
        doc.line(15, y + 3, 195, y + 3);
        y += 10;
      });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('This is a computer-generated payslip.', 15, y + 10);

      doc.save(`${p.payslipCode}.pdf`);
      toast.success(`Downloaded ${p.payslipCode}.pdf`);
    } catch {
      toast.error('Failed to generate PDF');
    }
  };

  if (loading) {
    return <PageLoader text="Loading payslips..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Payslips</h1>
          <p className="text-sm text-slate-500 mt-1">View and download your monthly salary slips.</p>
        </div>
        <button
          onClick={() => {
            if (payslips.length === 0) {
              toast.error('No payslip available');
              return;
            }
            downloadPayslip(payslips[0]);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Download size={16} />
          Download Latest Payslip
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <FileText size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Payslip History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Payslip ID</th>
                <th className="py-3 px-4">Month</th>
                <th className="py-3 px-4">Gross Pay</th>
                <th className="py-3 px-4">Deductions</th>
                <th className="py-3 px-4">Net Pay</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading payslips...
                    </div>
                  </td>
                </tr>
              ) : payslips.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No payslips available yet.
                  </td>
                </tr>
              ) : (
                payslips.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{p.payslipCode}</td>
                    <td className="py-3 px-4 text-slate-600">{p.salaryMonth}</td>
                    <td className="py-3 px-4 text-slate-600">₹{p.gross.toLocaleString()}</td>
                    <td className="py-3 px-4 text-rose-600">₹{p.deductions.toLocaleString()}</td>
                    <td className="py-3 px-4 font-bold text-emerald-700">₹{p.net.toLocaleString()}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${p.paymentStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {p.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button onClick={() => setSelected(p)} title="View Payslip" className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 cursor-pointer">
                          <Eye size={15} />
                        </button>
                        <button onClick={() => downloadPayslip(p)} title="Download" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer">
                          <Download size={15} />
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

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Payslip ({selected.salaryMonth})</h3>
                <p className="text-xs text-slate-500">{selected.payslipCode}</p>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Basic Salary</span><span className="font-medium">₹{selected.basic.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">HRA</span><span className="font-medium">₹{selected.hra.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Allowances</span><span className="font-medium">₹{selected.allowances.toLocaleString()}</span></div>
              <div className="flex justify-between border-t border-slate-100 pt-2"><span className="text-slate-500">Gross Pay</span><span className="font-semibold">₹{selected.gross.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Deductions</span><span className="font-semibold text-rose-600">-₹{selected.deductions.toLocaleString()}</span></div>
              <div className="flex justify-between border-t border-slate-100 pt-2"><span className="font-bold text-slate-900">Net Pay</span><span className="font-bold text-emerald-700">₹{selected.net.toLocaleString()}</span></div>
              <div className="flex justify-between text-xs text-slate-500 pt-2"><span>Mode: {selected.paymentMode}</span><span>Status: {selected.paymentStatus}</span></div>
            </div>
            <button
              onClick={() => downloadPayslip(selected)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Download size={15} /> Download Payslip
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
