import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Pencil, ShieldCheck, CheckCircle2, Trash2, FileText, Printer, X } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

interface OnboardingRow {
  id: string;
  candidate_name: string;
  employee_code: string;
  department: string;
  designation: string;
  joining_date: string;
  status: string;
  details?: Record<string, any>;
}

const statuses = [
  'All',
  'Not Started',
  'In Progress',
  'Documents Pending',
  'Verification Pending',
  'Completed',
  'On Hold',
];

export default function Onboarding() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<OnboardingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [offerRow, setOfferRow] = useState<OnboardingRow | null>(null);
  const [loadingOffer, setLoadingOffer] = useState(false);

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/recruitment/onboarding`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.records)) setRows(d.records);
      })
      .catch(() => {
        toast.error('Unable to load onboarding records');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleStatusUpdate = async (row: OnboardingRow, nextStatus: string) => {
    try {
      const res = await fetch(`${baseUrl}/recruitment/onboarding/${row.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: nextStatus } : r)));
      toast.success(`${row.candidate_name} marked ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (row: OnboardingRow) => {
    if (!window.confirm(`Delete onboarding ${row.id}?`)) return;
    try {
      const res = await fetch(`${baseUrl}/recruitment/onboarding/${row.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Onboarding ${row.id} deleted`);
    } catch {
      toast.error('Failed to delete onboarding');
    }
  };

  const handleOpenOfferLetter = async (row: OnboardingRow) => {
    setLoadingOffer(true);
    try {
      const res = await fetch(`${baseUrl}/recruitment/onboarding/${row.id}`);
      const data = res.ok ? await res.json() : null;
      setOfferRow(data?.record || row);
    } catch {
      setOfferRow(row);
    } finally {
      setLoadingOffer(false);
    }
  };

  const handlePrintOfferLetter = () => {
    if (!offerRow) return;
    const d = offerRow.details || {};
    const issueDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
    const joiningDate = offerRow.joining_date ? String(offerRow.joining_date).slice(0, 10) : 'TBD';
    const win = window.open('', '_blank', 'width=850,height=1000');
    if (!win) {
      toast.error('Please allow popups to print/download PDF');
      return;
    }
    win.document.write(`
      <html>
        <head>
          <title>Offer Letter - ${offerRow.candidate_name}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 48px; color: #1e293b; line-height: 1.6; }
            .header { border-bottom: 3px solid #e11d48; padding-bottom: 16px; margin-bottom: 28px; display: flex; justify-content: space-between; align-items: center; }
            .brand { font-size: 22px; font-weight: 800; color: #0f172a; }
            .sub { font-size: 12px; color: #64748b; }
            .title { text-align: center; font-size: 18px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin: 24px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            td { border: 1px solid #e2e8f0; padding: 10px 12px; font-size: 13px; }
            td.label { background: #f8fafc; font-weight: 700; width: 35%; }
            .sig { margin-top: 56px; display: flex; justify-content: space-between; }
            .sig-box { width: 42%; border-top: 1px solid #94a3b8; padding-top: 8px; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div><div class="brand">EMS People</div><div class="sub">Human Resources Department</div></div>
            <div class="sub" style="text-align:right">Date of Issue: ${issueDate}<br/>Ref: ${offerRow.id}</div>
          </div>
          <div class="title">Offer of Employment</div>
          <p>Dear <strong>${offerRow.candidate_name}</strong>,</p>
          <p>We are pleased to offer you the position of <strong>${offerRow.designation || 'Team Member'}</strong> in the <strong>${offerRow.department || 'General'}</strong> department. We look forward to welcoming you to our team.</p>
          <table>
            <tr><td class="label">Candidate Name</td><td>${offerRow.candidate_name}</td></tr>
            <tr><td class="label">Employee ID</td><td>${offerRow.employee_code || 'Assigned on Joining'}</td></tr>
            <tr><td class="label">Email</td><td>${d.personalEmail || d.officialEmail || '—'}</td></tr>
            <tr><td class="label">Mobile</td><td>${d.mobile || '—'}</td></tr>
            <tr><td class="label">Designation</td><td>${offerRow.designation || '—'}</td></tr>
            <tr><td class="label">Department</td><td>${offerRow.department || '—'}</td></tr>
            <tr><td class="label">Employment Type</td><td>${d.employmentType || 'Full-Time'}</td></tr>
            <tr><td class="label">Date of Joining</td><td>${joiningDate}</td></tr>
            <tr><td class="label">Work Location</td><td>${d.workLocation || 'Head Office'}</td></tr>
          </table>
          <p>Please sign and return a copy of this letter to confirm your acceptance of this offer.</p>
          <div class="sig">
            <div class="sig-box"><strong>Authorized Signatory</strong><br/>Human Resources</div>
            <div class="sig-box"><strong>Candidate Acceptance</strong><br/>${offerRow.candidate_name}</div>
          </div>
          <script>window.onload = function(){ window.print(); }</script>
        </body>
      </html>
    `);
    win.document.close();
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  if (loading) {
    return <PageLoader text="Loading onboarding records..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Onboarding</h1>
          <p className="text-sm text-slate-500 mt-1">Track new hire checklists, document verification, and activation.</p>
        </div>
        <button
          onClick={() => navigate('/start-onboarding')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Start Onboarding
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${statusFilter === s ? 'bg-rose-600 text-white' : 'bg-white border border-slate-200 text-slate-600'
              }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search onboarding..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Onboarding ID</th>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Employee ID</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Joining Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No onboarding records found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.candidate_name}</td>
                    <td className="py-3 px-4 text-slate-600">{row.employee_code || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{row.department || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{row.designation || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.joining_date ? String(row.joining_date).slice(0, 10) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : row.status === 'In Progress'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenOfferLetter(row)}
                          title="Generate Offer Letter"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <FileText size={15} />
                        </button>
                        <button
                          onClick={() => navigate(`/start-onboarding?edit=${row.id}`)}
                          title="Edit / Verify Checklist"
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(row, 'Verification Pending')}
                          title="Verify Documents"
                          className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer"
                        >
                          <ShieldCheck size={15} />
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(row, 'Completed')}
                          title="Complete Onboarding"
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                        >
                          <CheckCircle2 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          title="Delete Onboarding"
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

      {/* Offer Letter Preview Modal */}
      {(offerRow || loadingOffer) && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Offer Letter Preview</h3>
                <p className="text-xs text-slate-500">Auto-filled from live onboarding record</p>
              </div>
              <button
                type="button"
                onClick={() => setOfferRow(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {loadingOffer || !offerRow ? (
              <div className="py-10 text-center text-sm text-slate-500">Loading offer letter details...</div>
            ) : (
              <div className="border border-slate-200 rounded-xl p-6 space-y-4 bg-white">
                <div className="flex items-start justify-between border-b-2 border-rose-600 pb-3">
                  <div>
                    <div className="text-lg font-extrabold text-slate-900">EMS People</div>
                    <div className="text-xs text-slate-500">Human Resources Department</div>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <div>Issue Date: {new Date().toLocaleDateString('en-IN')}</div>
                    <div>Ref: {offerRow.id}</div>
                  </div>
                </div>

                <div className="text-center text-sm font-bold uppercase tracking-wider text-slate-800">
                  Offer of Employment
                </div>

                <p className="text-sm text-slate-700">
                  Dear <strong>{offerRow.candidate_name}</strong>, we are pleased to offer you the position of{' '}
                  <strong>{offerRow.designation || 'Team Member'}</strong> in the{' '}
                  <strong>{offerRow.department || 'General'}</strong> department.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 rounded-xl p-4 border border-slate-200/70">
                  <div><span className="text-slate-500">Candidate:</span> <strong className="text-slate-900">{offerRow.candidate_name}</strong></div>
                  <div><span className="text-slate-500">Employee ID:</span> <strong className="text-slate-900">{offerRow.employee_code || 'Assigned on Joining'}</strong></div>
                  <div><span className="text-slate-500">Email:</span> <strong className="text-slate-900">{offerRow.details?.personalEmail || offerRow.details?.officialEmail || '—'}</strong></div>
                  <div><span className="text-slate-500">Mobile:</span> <strong className="text-slate-900">{offerRow.details?.mobile || '—'}</strong></div>
                  <div><span className="text-slate-500">Designation:</span> <strong className="text-slate-900">{offerRow.designation || '—'}</strong></div>
                  <div><span className="text-slate-500">Department:</span> <strong className="text-slate-900">{offerRow.department || '—'}</strong></div>
                  <div><span className="text-slate-500">Joining Date:</span> <strong className="text-slate-900">{offerRow.joining_date ? String(offerRow.joining_date).slice(0, 10) : 'TBD'}</strong></div>
                  <div><span className="text-slate-500">Work Location:</span> <strong className="text-slate-900">{offerRow.details?.workLocation || 'Head Office'}</strong></div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-8 text-xs text-slate-600">
                  <div className="border-t border-slate-300 pt-2"><strong>Authorized Signatory</strong><br />Human Resources</div>
                  <div className="border-t border-slate-300 pt-2"><strong>Candidate Acceptance</strong><br />{offerRow.candidate_name}</div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOfferRow(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={loadingOffer || !offerRow}
                onClick={handlePrintOfferLetter}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Printer size={14} /> Print / Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
