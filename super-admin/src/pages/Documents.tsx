import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

type TabId = 'all' | 'upload' | 'verification' | 'expiry' | 'reports';

export default function Documents() {
  const [tab, setTab] = useState<TabId>('all');
  const [docs, setDocs] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Upload form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Employee');
  const [employeeName, setEmployeeName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [description, setDescription] = useState('');
  const [fileData, setFileData] = useState('');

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
      const [dR, eR] = await Promise.all([
        fetch(`${baseUrl}/documents`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
        fetch(`${baseUrl}/employees`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
      ]);
      setDocs(dR?.data || dR?.documents || []);
      setEmployees(eR?.data || eR?.employees || []);
    } catch {
      toast.error('Unable to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await fetch(`${baseUrl}/documents`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          personName: employeeName || 'Company',
          category,
          docType: title.trim(),
          docName: title.trim(),
          expiryDate,
          notes: description.trim(),
          fileData,
          status: 'Pending',
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Document uploaded');
      setTitle('');
      setDescription('');
      setExpiryDate('');
      setFileData('');
      await loadAll();
      setTab('all');
    } catch {
      toast.error('Failed to upload document');
    }
  };

  const handleStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/documents/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Document ${status}`);
      await loadAll();
    } catch {
      toast.error('Failed to update document status');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${baseUrl}/documents/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      toast.success('Document removed');
      await loadAll();
    } catch {
      toast.error('Failed to delete document');
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return docs.filter((d) => {
      const matchSearch =
        !q ||
        (d.doc_name || d.title || d.name || '').toLowerCase().includes(q) ||
        (d.person_name || d.employeeName || '').toLowerCase().includes(q) ||
        (d.category || '').toLowerCase().includes(q);
      const matchCat = catFilter === 'All' || (d.category || 'Employee') === catFilter;
      const matchStatus = statusFilter === 'All' || (d.status || 'Pending') === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }, [docs, search, catFilter, statusFilter]);

  const exportCsv = () => {
    const header = 'ID,Title,Category,Employee,Expiry,Status\n';
    const rows = filtered
      .map((d) =>
        [
          d.id || '',
          `"${d.title || d.name || ''}"`,
          d.category || '',
          `"${d.employeeName || ''}"`,
          d.expiryDate || '',
          d.status || 'Pending',
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `documents-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Documents...</span>
      </div>
    );
  }

  const pendingCount = docs.filter((d) => (d.status || 'Pending') === 'Pending').length;
  const verifiedCount = docs.filter((d) => d.status === 'Verified').length;
  const rejectedCount = docs.filter((d) => d.status === 'Rejected').length;
  const expiringDocs = docs.filter((d) => d.expiryDate);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Documents</h1>
          <p className="text-sm text-slate-500 mt-1">
            Employee, Company, HR &amp; Policy documents, verification &amp; expiry tracking
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Documents' },
            { id: 'upload', label: '+ Upload Document' },
            { id: 'verification', label: `Verification (${pendingCount})` },
            { id: 'expiry', label: 'Expiry Tracking' },
            { id: 'reports', label: 'Reports' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as TabId)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition ${tab === t.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Documents', val: docs.length },
          { label: 'Pending Verification', val: pendingCount },
          { label: 'Verified Documents', val: verifiedCount },
          { label: 'Rejected Documents', val: rejectedCount },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {tab === 'all' && (
        <>
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 shadow-sm">
            <input
              type="text"
              placeholder="Search document, employee or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm">
              <option value="All">All Categories</option>
              <option value="Employee">Employee</option>
              <option value="Company">Company</option>
              <option value="HR">HR</option>
              <option value="Policy">Policy</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm">
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className='p-3'>SR. No.</th>
                  <th className="p-3">Document</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Expiry</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500">
                      No documents found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((d, i) => (
                    <tr key={d.id || i} className="border-b border-slate-100">
                      <td className='p-3'>{i + 1}</td>
                      <td className="p-3 font-semibold text-slate-900">{d.doc_name || d.title || d.name || '—'}</td>
                      <td className="p-3">{d.category || 'Employee'}</td>
                      <td className="p-3">{d.person_name || d.employeeName || '—'}</td>
                      <td className="p-3 text-xs text-slate-500">{d.expiry_date || d.expiryDate || '—'}</td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                          {d.status || 'Pending'}
                        </span>
                      </td>
                      <td className="p-3 flex gap-1.5">
                        {d.file_data ? (
                          <a
                            href={d.file_data}
                            download={d.doc_name || d.title || 'document'}
                            className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 text-xs font-semibold cursor-pointer"
                          >
                            Download
                          </a>
                        ) : null}
                        {d.status !== 'Verified' && (
                          <button onClick={() => handleStatus(d.id, 'Verified')} className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer">
                            Verify
                          </button>
                        )}
                        <button onClick={() => handleDelete(d.id)} className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'upload' && (
        <form onSubmit={handleUpload} className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl space-y-4 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Upload New Document</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" placeholder="Document Title *" value={title} onChange={(e) => setTitle(e.target.value)} required className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm">
              <option>Employee</option>
              <option>Company</option>
              <option>HR</option>
              <option>Policy</option>
            </select>
            <select value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm">
              <option value="">Select Employee (Optional)...</option>
              {employees.map((e) => {
                const name = e.name || e.full_name || 'Employee';
                return <option key={e.id || name} value={name}>{name}</option>;
              })}
            </select>
            <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm" />
          </div>
          <textarea rows={3} placeholder="Document Description..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-slate-200 rounded-xl p-3 text-sm" />
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Attach File (PDF, JPG, PNG, DOC)
            </label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => setFileData(String(reader.result || ''));
                reader.readAsDataURL(file);
              }}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer">
            Upload Document
          </button>
        </form>
      )}

      {tab === 'verification' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className='p-3'>SR. No.</th>
                <th className="p-3">Document</th>
                <th className="p-3">Employee</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {docs.filter((d) => (d.status || 'Pending') === 'Pending').map((d, i) => (
                <tr key={d.id || i} className="border-b border-slate-100">
                  <td className='p-3'>{i + 1}</td>
                  <td className="p-3 font-semibold">{d.doc_name || d.title || d.name || '—'}</td>
                  <td className="p-3">{d.person_name || d.employeeName || '—'}</td>
                  <td className="p-3">{d.status || 'Pending'}</td>
                  <td className="p-3 flex gap-2">
                    <button onClick={() => handleStatus(d.id, 'Verified')} className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer">Verify</button>
                    <button onClick={() => handleStatus(d.id, 'Rejected')} className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer">Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'expiry' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2 shadow-sm">
          <h2 className="font-bold text-slate-900">Expiry &amp; Renewal Tracking</h2>
          {expiringDocs.length === 0 ? (
            <p className="text-sm text-slate-500">No documents with expiry dates.</p>
          ) : (
            expiringDocs.map((d, i) => (
              <div key={d.id || i} className="flex justify-between border-b border-slate-100 pb-2 text-sm">
                <span className="font-medium">{d.doc_name || d.title || d.name || 'Document'} ({d.person_name || d.employeeName || 'Company'})</span>
                <span className="text-xs font-semibold text-amber-700">Expires: {d.expiry_date || d.expiryDate}</span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-between shadow-sm">
          <div className="text-sm text-slate-600">
            Total: <span className="font-bold">{docs.length}</span> • Verified: <span className="font-bold text-emerald-600">{verifiedCount}</span> • Pending: <span className="font-bold text-amber-600">{pendingCount}</span>
          </div>
          <button onClick={exportCsv} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer">
            Export CSV
          </button>
        </div>
      )}
    </div>
  );
}
