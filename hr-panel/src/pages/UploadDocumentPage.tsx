import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Upload, Eye, X, ArrowLeft } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500';
const labelCls = 'block text-xs font-semibold text-slate-500 mb-1';

const categoryMap: Record<string, string[]> = {
  'Personal Documents': [
    'Aadhaar Card',
    'PAN Card',
    'Passport',
    'Driving Licence',
    'Passport Size Photo',
  ],
  'Educational Documents': [
    '10th Marksheet',
    '12th Marksheet',
    'Graduation Certificate',
    'Post Graduation Certificate',
    'Diploma Certificate',
  ],
  'Employment Documents': [
    'Previous Company Offer Letter',
    'Experience Letter',
    'Relieving Letter',
    'Salary Slip',
    'Appointment Letter',
  ],
  'Bank Documents': ['Bank Passbook', 'Cancelled Cheque', 'Bank Account Proof'],
};

interface PersonOpt {
  id: string;
  name: string;
}

export default function UploadDocumentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [people, setPeople] = useState<PersonOpt[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);


  const [form, setForm] = useState({
    documentId: '',
    personId: '',
    personName: '',
    category: '',
    docType: '',
    docName: '',
    docNumber: '',
    fileData: '',
    issueDate: '',
    expiryDate: '',
    issuedBy: '',
    uploadDate: new Date().toISOString().slice(0, 10),
    status: '',
    notes: '',
  });

  const baseUrl = API_BASE;

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`${baseUrl}/employees`).then((r) => (r.ok ? r.json() : { employees: [] })),
      fetch(`${baseUrl}/recruitment/candidates`).then((r) => (r.ok ? r.json() : { candidates: [] })),
    ])
      .then(([empRes, canRes]) => {
        const list: PersonOpt[] = [
          ...(Array.isArray(empRes?.employees)
            ? empRes.employees.map((e: { id: string; name: string }) => ({ id: e.id, name: e.name }))
            : []),
          ...(Array.isArray(canRes?.candidates)
            ? canRes.candidates.map((c: { id: string; full_name: string }) => ({ id: c.id, name: c.full_name }))
            : []),
        ];
        setPeople(list);
      })
      .catch(() => { })
      .finally(() => setLoading(false));

    if (editId) {
      fetch(`${baseUrl}/documents/${editId}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const doc = d?.document;
          if (doc) {
            setForm((prev) => ({
              ...prev,
              documentId: doc.id,
              personId: doc.person_id || '',
              personName: doc.person_name || '',
              category: doc.category || prev.category,
              docType: doc.doc_type || prev.docType,
              docName: doc.doc_name || '',
              docNumber: doc.doc_number || '',
              fileData: doc.file_data || '',
              issueDate: doc.issue_date ? String(doc.issue_date).slice(0, 10) : '',
              expiryDate: doc.expiry_date ? String(doc.expiry_date).slice(0, 10) : '',
              issuedBy: doc.issued_by || '',
              status: doc.status || 'Submitted',
              notes: doc.notes || '',
            }));
          }
        })
        .catch(() => { });
    }
  }, [baseUrl, editId]);

  const setField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handlePersonSelect = (id: string) => {
    const p = people.find((x) => x.id === id);
    if (!p) {
      setField('personId', id);
      return;
    }
    setForm((prev) => ({ ...prev, personId: p.id, personName: p.name }));
  };

  const handleCategoryChange = (cat: string) => {
    const firstType = categoryMap[cat]?.[0] || '';
    setForm((prev) => ({ ...prev, category: cat, docType: firstType }));
  };

  const handleFileChange = (file?: File) => {
    if (!file) {
      setField('fileData', '');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({
          ...prev,
          fileData: reader.result as string,
          docName: prev.docName || file.name,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(
        editId ? `${baseUrl}/documents/${editId}` : `${baseUrl}/documents`,
        {
          method: editId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || 'Failed to save document');
        return;
      }
      toast.success(
        editId
          ? `Document ${editId} updated!`
          : `Document ${data?.document?.id || ''} uploaded!`
      );
      navigate('/documents');
    } catch {
      toast.error('Unable to reach backend server');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading document form..." />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-3">

        <button type="button" onClick={() => navigate('/documents')} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer">
          <ArrowLeft size={16} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? `Update / Replace Document (${editId})` : 'Upload Document'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload and verify employee or candidate documents in PostgreSQL.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Document ID (Auto Generated)</label>
              <input type="text" readOnly value={form.documentId} className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Candidate / Employee ID</label>
              <select value={form.personId} onChange={(e) => handlePersonSelect(e.target.value)} className={inputCls}>
                <option value="">Select Employee / Candidate</option>
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Candidate / Employee Name *</label>
              <input type="text" required value={form.personName} onChange={(e) => setField('personName', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Document Category *</label>
              <select value={form.category} onChange={(e) => handleCategoryChange(e.target.value)} className={inputCls}>
                {Object.keys(categoryMap).map((cat) => (
                  <option key={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Document Type *</label>
              <select value={form.docType} onChange={(e) => setField('docType', e.target.value)} className={inputCls}>
                {(categoryMap[form.category] || []).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Document Name</label>
              <input type="text" value={form.docName} onChange={(e) => setField('docName', e.target.value)} placeholder="e.g. Aadhaar Front & Back" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Document Number</label>
              <input type="text" value={form.docNumber} onChange={(e) => setField('docNumber', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Document Issue Date</label>
              <input type="date" value={form.issueDate} onChange={(e) => setField('issueDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Document Expiry Date (If Applicable)</label>
              <input type="date" value={form.expiryDate} onChange={(e) => setField('expiryDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Issued By</label>
              <input type="text" value={form.issuedBy} onChange={(e) => setField('issuedBy', e.target.value)} placeholder="e.g. UIDAI / University" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Upload Date</label>
              <input type="date" value={form.uploadDate} onChange={(e) => setField('uploadDate', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Verification Status</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputCls}>
                <option>Pending</option>
                <option>Submitted</option>
                <option>Under Review</option>
                <option>Verified</option>
                <option>Rejected</option>
                <option>Resubmission Required</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Upload Document (PDF / JPG / PNG)</label>
              <input type="file" accept=".pdf,image/*" onChange={(e) => handleFileChange(e.target.files?.[0])} className={inputCls} />
              {form.fileData ? (
                <div className="mt-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
                  <span className="font-semibold">✓ File ready</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setPreviewOpen(true)} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                      <Eye size={13} /> Preview
                    </button>
                    <button type="button" onClick={() => setField('fileData', '')} className="inline-flex items-center gap-1 font-semibold cursor-pointer">
                      <X size={13} /> Remove
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className={labelCls}>Additional Notes</label>
              <input type="text" value={form.notes} onChange={(e) => setField('notes', e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
          >
            <Upload size={16} />
            {submitting ? 'Saving...' : editId ? 'Update Document' : 'Upload Document'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/documents')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
          >
            <X size={16} />
            Cancel
          </button>
        </div>
      </form>

      {previewOpen && form.fileData && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">{form.docType}</h3>
              <button type="button" onClick={() => setPreviewOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center max-h-[65vh] overflow-auto">
              {form.fileData.startsWith('data:image/') ? (
                <img src={form.fileData} alt={form.docType} className="max-h-[55vh] mx-auto rounded-lg object-contain" />
              ) : form.fileData.startsWith('data:application/pdf') ? (
                <iframe src={form.fileData} title={form.docType} className="w-full h-[55vh] rounded-lg border-0" />
              ) : (
                <div className="text-sm text-slate-600">Preview not available for this file type.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
