import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 bg-white';
const labelCls = 'block text-xs font-semibold text-slate-600 mb-1.5';

const REPORT_TYPES = [
  'Employee Report',
  'Attendance Report',
  'Leave Report',
  'Salary Report',
  'Appraisal Report',
  'Training Report',
  'Recruitment Report',
  'Performance Report',
  'Attrition & Exit Report',
];

const FORMATS = ['PDF', 'Excel (XLSX)', 'CSV'];
const STATUSES = ['Ready', 'Processing', 'Archived'];

interface EmployeeOption {
  id: string;
  employee_id?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
}

export default function GenerateReportPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const baseUrl = API_BASE;

  const [departments, setDepartments] = useState<string[]>([]);
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [loading, setLoading] = useState(Boolean(editId));
  const [saving, setSaving] = useState(false);

  const [reportCode, setReportCode] = useState(() => `RPT-${Date.now().toString().slice(-6)}`);
  const [title, setTitle] = useState('');
  const [reportType, setReportType] = useState('');
  const [department, setDepartment] = useState('');
  const [employeeName, setEmployeeName] = useState('');
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [format, setFormat] = useState('');
  const [generatedBy, setGeneratedBy] = useState('');
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetch(`${baseUrl}/account`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.data?.fullName) setGeneratedBy(res.data.fullName);
      })
      .catch(() => { });

    fetch(`${baseUrl}/employees/meta`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const list = res?.departments || res?.data?.departments;
        if (Array.isArray(list)) {
          setDepartments(list);
        }
      })
      .catch(() => { });

    fetch(`${baseUrl}/employees`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const list = res?.data || res?.employees || [];
        if (Array.isArray(list)) setEmployees(list);
      })
      .catch(() => { });
  }, [baseUrl]);

  useEffect(() => {
    if (!editId) return;
    setLoading(true);
    fetch(`${baseUrl}/hr-reports/${encodeURIComponent(editId)}`)
      .then((r) => r.json())
      .then((res) => {
        if (!res?.success || !res?.data) {
          toast.error(res?.message || 'Report not found');
          return;
        }
        const d = res.data;
        setReportCode(d.reportCode || editId);
        setTitle(d.title || '');
        setReportType(d.reportType || 'Employee Report');
        setDepartment(d.department || 'All Departments');
        setEmployeeName(d.details?.employeeName || 'All Employees');
        if (d.details?.fromDate) setFromDate(d.details.fromDate);
        if (d.details?.toDate) setToDate(d.details.toDate);
        setFormat(d.format || 'PDF');
        setGeneratedBy(d.generatedBy || 'HR Admin');
        setStatus(d.status || 'Ready');
        setNotes(d.details?.notes || '');
      })
      .catch(() => toast.error('Failed to load report'))
      .finally(() => setLoading(false));
  }, [editId, baseUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !reportType || !fromDate || !toDate) {
      toast.error('Title, Report Type, From Date, and To Date are required');
      return;
    }

    setSaving(true);
    try {
      const periodLabel = `${fromDate} to ${toDate}`;
      const payload = {
        reportCode,
        title: title.trim(),
        reportType,
        department,
        period: periodLabel,
        format,
        generatedBy: generatedBy.trim(),
        status,
        details: {
          employeeName,
          fromDate,
          toDate,
          notes: notes.trim(),
        },
      };

      const url = editId
        ? `${baseUrl}/hr-reports/${encodeURIComponent(editId)}`
        : `${baseUrl}/hr-reports`;
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to save report');
      }
      toast.success(editId ? 'Report updated' : 'Report generated');
      navigate('/reports');
    } catch (err: any) {
      toast.error(err.message || 'Failed to save report');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PageLoader text="Loading report details..." />;
  }

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/reports')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {editId ? 'Update HR Report' : 'Generate HR Report'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Configure employee, attendance, leave, salary, appraisal, training, or recruitment reports.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Report ID (Auto)</label>
              <input type="text" value={reportCode} readOnly className={`${inputCls} bg-slate-50 text-slate-500`} />
            </div>
            <div>
              <label className={labelCls}>Report Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Monthly Attendance & Leave Summary"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Report Type *</label>
              <select value={reportType} onChange={(e) => setReportType(e.target.value)} className={inputCls}>
                {REPORT_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Department</label>
              <select value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls}>
                <option>All Departments</option>
                {departments.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Employee</label>
              <select value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} className={inputCls}>
                <option>All Employees</option>
                {employees.map((emp) => {
                  const idVal = emp.employee_id || emp.id;
                  const nameVal = emp.name || [emp.first_name, emp.last_name].filter(Boolean).join(' ');
                  return (
                    <option key={idVal} value={`${nameVal} (${idVal})`}>
                      {nameVal} ({idVal})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className={labelCls}>Report Format</label>
              <select value={format} onChange={(e) => setFormat(e.target.value)} className={inputCls}>
                {FORMATS.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>From Date *</label>
              <input type="date" required value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>To Date *</label>
              <input type="date" required value={toDate} onChange={(e) => setToDate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Generated By</label>
              <input
                type="text"
                value={generatedBy}
                onChange={(e) => setGeneratedBy(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Report Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Report Notes / Filters</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Include any specific metrics, filters, or executive summary notes..."
                className={inputCls}
              />
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/reports')}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? 'Saving...' : editId ? 'Update Report' : 'Generate Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
