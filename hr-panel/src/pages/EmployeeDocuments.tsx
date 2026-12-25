import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Eye, Download, Pencil, CheckCircle2, XCircle, Trash2, X } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';


interface DocRow {
  id: string;
  person_id: string;
  person_name: string;
  category: string;
  doc_type: string;
  doc_name: string;
  expiry_date: string;
  status: string;
  file_data: string;
}

const statuses = [
  'All',
  'Pending',
  'Submitted',
  'Under Review',
  'Verified',
  'Rejected',
  'Resubmission Required',
];

export default function EmployeeDocuments() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<DocRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [previewDoc, setPreviewDoc] = useState<DocRow | null>(null);

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    fetch(`${baseUrl}/documents`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.documents)) setRows(d.documents);
      })
      .catch(() => {
        toast.error('Unable to load documents');
      })
      .finally(() => setLoading(false));
  }, [baseUrl]);

  const handleStatus = async (row: DocRow, nextStatus: string) => {
    try {
      const res = await fetch(`${baseUrl}/documents/${row.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: nextStatus } : r)));
      toast.success(`${row.doc_type} marked ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDownload = async (row: DocRow) => {
    if (!row.file_data || !row.file_data.startsWith('data:')) {
      toast.error('No file uploaded for this record');
      return;
    }
    const mime = row.file_data.match(/^data:([^;]+);/)?.[1] || 'application/octet-stream';
    const ext = mime === 'application/pdf' ? 'pdf' : mime.split('/')[1] || 'bin';
    const res = await fetch(row.file_data);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${row.doc_type.replace(/\s+/g, '_')}_${row.id}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success(`Downloading ${row.doc_type}`);
  };

  const handleDelete = async (row: DocRow) => {
    if (!window.confirm(`Delete document ${row.doc_type} (${row.id})?`)) return;
    try {
      const res = await fetch(`${baseUrl}/documents/${row.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success(`Document ${row.id} deleted`);
    } catch {
      toast.error('Failed to delete document');
    }
  };

  const filtered = rows.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    const matchesQuery = Object.values(r).some((v) =>
      String(v || '').toLowerCase().includes(query.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  if (loading) {
    return <PageLoader text="Loading documents..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employee Documents</h1>
          <p className="text-sm text-slate-500 mt-1">Centralized document verification, preview, and expiry tracking.</p>
        </div>
        <button
          onClick={() => navigate('/upload-document')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Upload Document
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
              placeholder="Search documents..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Doc ID</th>
                <th className="py-3 px-4">Employee / Candidate</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Document Type</th>
                <th className="py-3 px-4">Expiry</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    No documents found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {row.person_name} {row.person_id ? `(${row.person_id})` : ''}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{row.category}</td>
                    <td className="py-3 px-4 text-slate-600">{row.doc_type}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.expiry_date ? String(row.expiry_date).slice(0, 10) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.status === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700'
                          : row.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setPreviewDoc(row)} title="View" className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer">
                          <Eye size={15} />
                        </button>
                        <button onClick={() => handleDownload(row)} title="Download" className="p-1.5 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer">
                          <Download size={15} />
                        </button>
                        <button onClick={() => navigate(`/upload-document?edit=${row.id}`)} title="Replace / Edit" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer">
                          <Pencil size={15} />
                        </button>
                        <button onClick={() => handleStatus(row, 'Verified')} title="Verify" className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer">
                          <CheckCircle2 size={15} />
                        </button>
                        <button onClick={() => handleStatus(row, 'Rejected')} title="Reject" className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 cursor-pointer">
                          <XCircle size={15} />
                        </button>
                        <button onClick={() => handleDelete(row)} title="Delete" className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer">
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

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">{previewDoc.doc_type}</h3>
                <p className="text-xs text-slate-500">{previewDoc.person_name} ({previewDoc.id})</p>
              </div>
              <button type="button" onClick={() => setPreviewDoc(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center max-h-[65vh] overflow-auto">
              {previewDoc.file_data?.startsWith('data:image/') ? (
                <img src={previewDoc.file_data} alt={previewDoc.doc_type} className="max-h-[55vh] mx-auto rounded-lg object-contain" />
              ) : previewDoc.file_data?.startsWith('data:application/pdf') ? (
                <iframe src={previewDoc.file_data} title={previewDoc.doc_type} className="w-full h-[55vh] rounded-lg border-0" />
              ) : (
                <div className="text-sm text-slate-600">No preview available for this document.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Employee Portal Uploaded Documents */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Employee Portal Uploaded Documents</h2>
            <p className="text-xs text-slate-500">Documents uploaded by employees from Employee Portal for verification</p>
          </div>
          <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
            {rows.length} Documents
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Doc ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Document Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No employee portal documents found.
                  </td>
                </tr>
              ) : (
                rows.map((d, idx) => (
                  <tr key={`emp-doc-${d.id}`} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{d.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {d.person_name} <span className="text-xs text-slate-400">({d.person_id})</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{d.doc_type || d.category}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${d.status === 'Verified'
                          ? 'bg-emerald-50 text-emerald-700'
                          : d.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {d.status || 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {d.status === 'Verified' || d.status === 'Rejected' ? (
                        <span className="text-xs font-medium text-slate-400">Processed</span>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={async () => {
                              const r = await fetch(`${baseUrl}/documents/${d.id}/status`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Verified' }),
                              });
                              if (r.ok) {
                                setRows((prev) => prev.map((x) => (x.id === d.id ? { ...x, status: 'Verified' } : x)));
                                toast.success('Document verified');
                              }
                            }}
                            title="Verify"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                          >
                            <CheckCircle2 size={15} />
                          </button>
                          <button
                            onClick={async () => {
                              const r = await fetch(`${baseUrl}/documents/${d.id}/status`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Rejected' }),
                              });
                              if (r.ok) {
                                setRows((prev) => prev.map((x) => (x.id === d.id ? { ...x, status: 'Rejected' } : x)));
                                toast.success('Document rejected');
                              }
                            }}
                            title="Reject"
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <XCircle size={15} />
                          </button>
                        </div>
                      )}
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
