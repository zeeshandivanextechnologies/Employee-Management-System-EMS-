import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FolderOpen, Plus, X, Loader2 } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const DOC_TYPES = [
  'Aadhaar Card',
  'PAN Card',
  'Resume / CV',
  'Education Certificate',
  'Experience Letter',
  'Offer / Joining Letter',
  'Other',
];

export default function MyDocuments() {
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

  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [docType, setDocType] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [fileData, setFileData] = useState('');
  const [fileName, setFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadDocs = () => {
    setLoading(true);
    fetch(`${baseUrl}/documents`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = d?.documents || d?.data || [];
        if (Array.isArray(list)) {
          const mine = list.filter(
            (doc: any) =>
              (!doc.person_id && !doc.employee_id) ||
              doc.person_id === employeeId ||
              doc.employee_id === employeeId ||
              (employeeName &&
                (doc.person_name?.toLowerCase() === employeeName.toLowerCase() ||
                  doc.employee_name?.toLowerCase() === employeeName.toLowerCase()))
          );
          setRows(mine);
        }
      })
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDocs();
  }, [employeeId]);

  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [modalOpen]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docType) {
      toast.error('Document Type is required');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personId: employeeId,
          personName: employeeName,
          category: docType,
          docType,
          documentType: docType,
          docNumber: docNumber.trim(),
          fileName: fileName || `${docType}.pdf`,
          fileData,
          status: 'Pending',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || data?.message || 'Failed to upload document');
      toast.success('Document uploaded for HR verification');
      setModalOpen(false);
      setDocNumber('');
      setFileData('');
      setFileName('');
      loadDocs();
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload document');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading documents..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Documents</h1>
          <p className="text-sm text-slate-500 mt-1">View verified KYC documents and upload missing files.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Upload Document
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <FolderOpen size={16} className="text-sky-600" />
          <h2 className="text-sm font-bold text-slate-900">Document Vault</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Doc ID</th>
                <th className="py-3 px-4">Document Type</th>
                <th className="py-3 px-4">Document No.</th>
                <th className="py-3 px-4">Uploaded On</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm">
                      <Loader2 size={16} className="animate-spin text-sky-600" /> Loading documents...
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No documents uploaded yet.
                  </td>
                </tr>
              ) : (
                rows.map((r, idx) => (
                  <tr key={r.id || idx} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{r.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{r.category || r.doc_type || r.document_type || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{r.doc_number || '—'}</td>
                    <td className="py-3 px-4 text-slate-600">{String(r.created_at || '').slice(0, 10) || '—'}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${r.status === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700'
                          : r.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {r.status || 'Pending'}
                      </span>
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
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Upload Document</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Document Type *</label>
                <select value={docType} onChange={(e) => setDocType(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white">
                  {DOC_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Document Number (Optional)</label>
                <input type="text" value={docNumber} onChange={(e) => setDocNumber(e.target.value)} placeholder="e.g. ABCDE1234F" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Select File (PDF / Image)</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setFileName(f.name);
                    const reader = new FileReader();
                    reader.onload = () => setFileData(String(reader.result || ''));
                    reader.readAsDataURL(f);
                  }}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700"
                />
                {fileName && <div className="text-[11px] text-emerald-600 mt-1">Selected: {fileName}</div>}
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50">
                  {submitting ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
