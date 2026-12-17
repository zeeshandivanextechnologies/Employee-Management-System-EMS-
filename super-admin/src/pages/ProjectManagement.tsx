import { useCallback, useEffect, useMemo, useState } from 'react';
import Chart from 'react-apexcharts';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';

const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api/v1';
const ROOT = '/super-admin/projects';

async function apiFetch(path: string, options: RequestInit = {}) {
  const token =
    localStorage.getItem('ems_token') ||
    localStorage.getItem('token') ||
    localStorage.getItem('superAdminToken') ||
    '';
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || 'Request failed');
  return data;
}

type Field = {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'date' | 'email' | 'url' | 'select' | 'multiselect';
  optionsKey?: string;
  required?: boolean;
  group?: string;
};
type Column = { key: string; label: string };
type Section = {
  key: string;
  label: string;
  table: string;
  projectRef?: string;
  columns: Column[];
  fields: Field[];
  defaultStatus?: string;
};
type Tab = { key: string; label: string; sections?: string[]; special?: boolean };
type Report = { key: string; label: string; section: string; status?: string };

type ProjectMeta = {
  tabs: Tab[];
  sections: Record<string, Section>;
  reports: Report[];
  options: Record<string, any[]>;
  stats: { key: string; label: string; value: any; tone?: string }[];
  charts: { key: string; title: string; type: string; labels: string[]; series: number[] }[];
  progressMeta: { label: string; value: any }[];
  detailGroups: { label: string; keys: string[] }[];
  collections: Record<string, any[]>;
  projectFormGroups: string[];
};

type FormState = { section: string; row?: any; mode: 'create' | 'edit' };

const tones: Record<string, string> = {
  violet: 'bg-violet-50 text-violet-700',
  indigo: 'bg-indigo-50 text-indigo-700',
  amber: 'bg-amber-50 text-amber-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  slate: 'bg-slate-100 text-slate-700',
  rose: 'bg-rose-50 text-rose-700',
  purple: 'bg-purple-50 text-purple-700',
  sky: 'bg-sky-50 text-sky-700',
};

const statIcons: Record<string, any> = {
  totalProjects: FolderKanban,
  activeProjects: Clock,
  upcomingProjects: CalendarDays,
  completedProjects: CheckCircle2,
  onHoldProjects: AlertTriangle,
  delayedProjects: AlertTriangle,
  totalTeams: Users,
  totalMembers: Users,
};

function normalizeOptions(list: any[] = []) {
  return list.map((item) =>
    typeof item === 'object'
      ? { value: String(item.value ?? item.id ?? ''), label: String(item.label ?? item.name ?? item.full_name ?? '') }
      : { value: String(item), label: String(item) }
  );
}

function labelFor(value: any, key: string, options: Record<string, any[]>) {
  if (value === null || value === undefined || value === '') return '—';
  if (Array.isArray(value)) {
    return value
      .map((v) => {
        if (typeof v === 'object') return v.employeeName || v.name || v.label || v.employee_name || JSON.stringify(v);
        if (key === 'employeeIds') return normalizeOptions(options.employees).find((o) => o.value === String(v))?.label || String(v);
        return String(v);
      })
      .join(', ');
  }
  if (typeof value === 'object') return String(value.label || value.name || value.full_name || JSON.stringify(value));
  if (key === 'project_id' || key === 'projectId') {
    return normalizeOptions(options.projects).find((o) => o.value === String(value))?.label || String(value);
  }
  if (key === 'employee_id' || key === 'reported_by' || key === 'assigned_to' || key === 'owner' || key === 'reportedBy') {
    return normalizeOptions(options.employees).find((o) => o.value === String(value))?.label || String(value);
  }
  if (key === 'task_id') {
    return normalizeOptions(options.tasks).find((o) => o.value === String(value))?.label || String(value);
  }
  const text = String(value);
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : text;
}

function statusTone(status: string) {
  const s = status.toLowerCase();
  if (s.includes('complete') || s.includes('resolved') || s.includes('active')) return 'bg-emerald-50 text-emerald-700';
  if (s.includes('progress') || s.includes('review') || s.includes('monitor')) return 'bg-indigo-50 text-indigo-700';
  if (s.includes('delay') || s.includes('block') || s.includes('cancel') || s.includes('closed')) return 'bg-rose-50 text-rose-700';
  if (s.includes('hold') || s.includes('pending') || s.includes('plan') || s.includes('draft')) return 'bg-amber-50 text-amber-700';
  return 'bg-violet-50 text-violet-700';
}

function FieldInput({
  field,
  value,
  options,
  onChange,
}: {
  field: Field;
  value: any;
  options: Record<string, any[]>;
  onChange: (value: any) => void;
}) {
  if (field.type === 'textarea') {
    return (
      <textarea
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20"
      />
    );
  }

  if (field.type === 'select') {
    const opts = normalizeOptions(options[field.optionsKey || ''] || []);
    return (
      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20"
      >
        <option value="">— Select —</option>
        {opts.map((o) => (
          <option key={`${o.value}-${o.label}`} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  }

  if (field.type === 'multiselect') {
    const opts = normalizeOptions(options[field.optionsKey || ''] || []);
    const selected: string[] = Array.isArray(value) ? value.map(String) : [];
    return (
      <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-300 divide-y divide-slate-100">
        {opts.length === 0 && <p className="p-3 text-xs text-slate-400">No options available from backend.</p>}
        {opts.map((o) => (
          <label key={`${o.value}-${o.label}`} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer">
            <input
              type="checkbox"
              checked={selected.includes(o.value)}
              onChange={(e) =>
                onChange(e.target.checked ? [...selected, o.value] : selected.filter((v) => v !== o.value))
              }
              className="accent-violet-600"
            />
            {o.label}
          </label>
        ))}
      </div>
    );
  }

  return (
    <input
      type={field.type || 'text'}
      value={value ?? ''}
      onChange={(e) => onChange(field.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)}
      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20"
    />
  );
}

function FormModal({
  title,
  fields,
  values,
  options,
  groups,
  saving,
  projectActions = false,
  onChange,
  onClose,
  onSave,
}: {
  title: string;
  fields: Field[];
  values: Record<string, any>;
  options: Record<string, any[]>;
  groups?: string[];
  saving: boolean;
  projectActions?: boolean;
  onChange: (key: string, value: any) => void;
  onClose: () => void;
  onSave: (status?: string) => void;
}) {
  const grouped = useMemo(() => {
    const names = groups && groups.length ? groups : Array.from(new Set(fields.map((f) => f.group || 'Details')));
    return names.map((name) => ({ name, fields: fields.filter((f) => (f.group || 'Details') === name) }));
  }, [fields, groups]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-3xl max-h-[90vh] rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
            <X size={18} />
          </button>
        </div>
        <div className="p-6 space-y-6 overflow-y-auto">
          {grouped.map((group) => (
            group.fields.length > 0 && (
              <div key={group.name} className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wide text-violet-600 border-b border-violet-100 pb-2">{group.name}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {group.fields.map((field) => (
                    <div key={field.key} className={field.type === 'textarea' || field.type === 'multiselect' ? 'sm:col-span-2' : ''}>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                        {field.label}{field.required ? <span className="text-rose-500"> *</span> : null}
                      </label>
                      <FieldInput field={field} value={values[field.key]} options={options} onChange={(v) => onChange(field.key, v)} />
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button onClick={onClose} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer">
            Cancel
          </button>
          {projectActions && (
            <>
              <button onClick={() => onSave('Draft')} disabled={saving} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer">
                Save as Draft
              </button>
              <button onClick={() => onSave('Published')} disabled={saving} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer">
                Publish Project
              </button>
            </>
          )}
          <button onClick={() => onSave()} disabled={saving} className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50 cursor-pointer">
            {saving ? 'Saving...' : projectActions ? 'Create Project' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

function RecordsPanel({
  section,
  rows,
  options,
  onAdd,
  onEdit,
  onDelete,
}: {
  section: Section;
  rows: any[];
  options: Record<string, any[]>;
  onAdd: () => void;
  onEdit: (row: any) => void;
  onDelete: (row: any) => void;
}) {
  const [query, setQuery] = useState('');
  const filtered = rows.filter((row) =>
    !query.trim() || Object.values(row).some((v) => labelFor(v, '', options).toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-200">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{section.label}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{filtered.length} of {rows.length} records</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${section.label.toLowerCase()}...`}
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>
          {section.fields.length > 0 && (
            <button onClick={onAdd} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer">
              <Plus size={15} /> Add
            </button>
          )}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>{section.columns.map((c) => <th key={c.key} className="p-3 whitespace-nowrap">{c.label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 && (
              <tr><td colSpan={section.columns.length} className="p-8 text-center text-slate-500">No records found.</td></tr>
            )}
            {filtered.map((row, idx) => (
              <tr key={row.id || idx} className="hover:bg-slate-50">
                {section.columns.map((col) => {
                  const raw = row[col.key];
                  const text = labelFor(raw, col.key, options);
                  if (col.key === 'status') {
                    return <td key={col.key} className="p-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTone(text)}`}>{text}</span></td>;
                  }
                  if (col.key === 'progress') {
                    const pct = Number(raw || 0);
                    return (
                      <td key={col.key} className="p-3 min-w-32">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-violet-500" style={{ width: `${Math.min(Math.max(pct, 0), 100)}%` }} /></div>
                          <span className="text-xs font-semibold text-slate-600">{pct}%</span>
                        </div>
                      </td>
                    );
                  }
                  if (typeof raw === 'string' && raw.startsWith('http')) {
                    return <td key={col.key} className="p-3"><a href={raw} target="_blank" rel="noreferrer" className="text-violet-600 hover:underline">Open</a></td>;
                  }
                  return <td key={col.key} className="p-3 text-slate-700 whitespace-nowrap max-w-64 truncate" title={text}>{text}</td>;
                })}
                <td className="p-3">
                  <div className="flex items-center gap-1.5">
                    {section.fields.length > 0 && (
                      <>
                        <button onClick={() => onEdit(row)} title="Edit" className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 cursor-pointer"><Pencil size={15} /></button>
                        <button onClick={() => onDelete(row)} title="Delete" className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 size={15} /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TimelineVisuals({ rows, options }: { rows: any[]; options: Record<string, any[]> }) {
  const [mode, setMode] = useState<'calendar' | 'gantt'>('calendar');
  const events = rows.filter((r) => r.start_date || r.deadline || r.startDate);
  const anchor = events[0]?.start_date || new Date().toISOString().slice(0, 10);
  const [year, month] = anchor.slice(0, 7).split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const leadingBlanks = new Date(year, month - 1, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const byDay = (day: number) =>
    events.filter((e) => String(e.start_date || '').slice(8, 10) === String(day).padStart(2, '0'));

  const dated = events.filter((e) => e.start_date && e.end_date);
  const min = dated.length ? Math.min(...dated.map((e) => new Date(e.start_date).getTime())) : Date.now();
  const max = dated.length ? Math.max(...dated.map((e) => new Date(e.end_date).getTime())) : min + 86400000;
  const span = Math.max(max - min, 86400000);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Timeline View</h3>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
          {(['calendar', 'gantt'] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${mode === m ? 'bg-white text-violet-600 shadow-sm' : 'text-slate-500'}`}>{m}</button>
          ))}
        </div>
      </div>
      {mode === 'calendar' ? (
        <div className="grid grid-cols-7 gap-1">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="text-center text-[11px] font-semibold uppercase text-slate-400">{d}</div>
          ))}
          {Array.from({ length: leadingBlanks }, (_, i) => <div key={`blank-${i}`} className="min-h-20" />)}
          {days.map((day) => {
            const items = byDay(day);
            return (
              <div key={day} className={`min-h-20 rounded-lg border p-1.5 ${items.length ? 'border-violet-200 bg-violet-50/50' : 'border-slate-100'}`}>
                <div className="text-[11px] font-semibold text-slate-400">{day}</div>
                {items.slice(0, 2).map((item, i) => (
                  <div key={i} className="mt-1 truncate text-[10px] text-violet-700" title={labelFor(item.title, 'title', options)}>
                    {labelFor(item.title, 'title', options)}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {dated.length === 0 && <p className="text-sm text-slate-500">No dated activities available.</p>}
          {dated.map((e, i) => {
            const left = ((new Date(e.start_date).getTime() - min) / span) * 100;
            const width = Math.max(((new Date(e.end_date).getTime() - new Date(e.start_date).getTime()) / span) * 100, 3);
            return (
              <div key={e.id || i} className="grid grid-cols-12 items-center gap-2">
                <div className="col-span-3 truncate text-xs text-slate-600" title={labelFor(e.title, 'title', options)}>{labelFor(e.title, 'title', options)}</div>
                <div className="col-span-9 h-6 rounded-lg bg-slate-100 relative overflow-hidden">
                  <div className="absolute top-0 h-full rounded-lg bg-violet-500/80" style={{ left: `${left}%`, width: `${width}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ProjectManagement() {
  const [meta, setMeta] = useState<ProjectMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('dashboard');
  const [projectId, setProjectId] = useState('');
  const [form, setForm] = useState<FormState | null>(null);
  const [values, setValues] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [reportFilter, setReportFilter] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`${ROOT}/overview`);
      if (res?.success && res?.data) {
        setMeta(res.data);
        setTab((prev) => (res.data.tabs || []).some((t: Tab) => t.key === prev) ? prev : res.data.tabs?.[0]?.key || 'dashboard');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load project management data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const options = meta?.options || {};
  const sections = meta?.sections || {};
  const projects = meta?.collections?.projects || [];
  const selectedProject = projects.find((p) => p.id === projectId) || projects[0] || null;

  const relatedRows = (sectionKey: string) => {
    const section = sections[sectionKey];
    const rows = meta?.collections?.[sectionKey] || [];
    if (!selectedProject || !section?.projectRef) return rows;
    const ref = section.projectRef;
    return rows.filter((r) => {
      const value = String(r[ref] ?? '');
      return value === String(selectedProject.id) || value === String(selectedProject.projectCode) || value === String(selectedProject.projectName) || r.projectName === selectedProject.projectName;
    });
  };

  const openForm = (sectionKey: string, row?: any) => {
    const section = sections[sectionKey];
    if (!section) return;
    const initial: Record<string, any> = {};
    section.fields.forEach((f) => {
      const raw = row?.[f.key] ?? row?.[f.key.replace(/Id$/, '_id')];
      initial[f.key] = raw !== undefined ? raw : f.type === 'multiselect' ? [] : '';
    });
    if (!row && section.defaultStatus) initial.status = section.defaultStatus;
    setValues(initial);
    setForm({ section: sectionKey, row, mode: row ? 'edit' : 'create' });
  };

  const saveForm = async (forcedStatus?: string) => {
    if (!form) return;
    const section = sections[form.section];
    if (!section) return;
    const payload: Record<string, any> = { ...values };
    if (forcedStatus) payload.status = forcedStatus;
    let user: any = {};
    try { user = JSON.parse(localStorage.getItem('ems_user') || '{}'); } catch { /* ignore */ }
    payload.createdBy = user?.fullName || user?.email || 'Super Admin';
    setSaving(true);
    try {
      const suffix = form.row?.id ? `/${encodeURIComponent(form.row.id)}` : '';
      const method = form.row?.id ? 'PUT' : 'POST';
      await apiFetch(`${ROOT}/records/${form.section}${suffix}`, {
        method,
        body: JSON.stringify(payload),
      });
      toast.success(form.mode === 'edit' ? `${section.label} updated` : `${section.label} saved`);
      setForm(null);
      await loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save record');
    } finally {
      setSaving(false);
    }
  };

  const removeRecord = async (sectionKey: string, row: any) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await apiFetch(`${ROOT}/records/${sectionKey}/${encodeURIComponent(row.id)}`, {
        method: 'DELETE',
        body: JSON.stringify({ performedBy: 'Super Admin' }),
      });
      toast.success('Record deleted');
      await loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete record');
    }
  };

  const exportReport = async (report: Report) => {
    try {
      const res = await apiFetch(`${ROOT}/reports/${report.key}`);
      const cols: Column[] = res?.data?.columns || [];
      const rows: any[] = res?.data?.rows || [];
      const escape = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [cols.map((c) => escape(c.label)).join(','), ...rows.map((r) => cols.map((c) => escape(labelFor(r[c.key], c.key, options))).join(','))];
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.key}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`${report.label} exported`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to export report');
    }
  };

  const getField = (project: any, key: string) =>
    project?.[key] !== undefined ? project[key] : project?.details?.[key];

  const panel = (sectionKey: string, rowsOverride?: any[]) => {
    const section = sections[sectionKey];
    if (!section) return null;
    const rows = rowsOverride ?? meta?.collections?.[sectionKey] ?? [];
    return (
      <RecordsPanel
        section={section}
        rows={rows}
        options={options}
        onAdd={() => openForm(sectionKey)}
        onEdit={(row) => openForm(sectionKey, row)}
        onDelete={(row) => removeRecord(sectionKey, row)}
      />
    );
  };

  if (loading || !meta) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Loading project management data...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Project Management</h1>
          <p className="text-sm text-slate-500 mt-1">Company-wide project control, execution tracking and reporting.</p>
        </div>
        {tab === 'projects' && sections.projects && (
          <button onClick={() => openForm('projects')} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 cursor-pointer">
            <Plus size={16} /> Create Project
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(meta.tabs || []).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition cursor-pointer ${
              tab === t.key ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(meta.stats || []).map((s) => {
              const Icon = statIcons[s.key] || LayoutDashboard;
              return (
                <div key={s.key} className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">{s.label}</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{s.value}</p>
                  </div>
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${tones[s.tone || 'violet']}`}><Icon size={20} /></div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {(meta.charts || []).map((chart) => (
              <div key={chart.key} className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-bold text-slate-900 mb-2">{chart.title}</h3>
                <Chart
                  type={chart.type as any}
                  height={240}
                  series={(chart.type === 'bar' ? [{ name: chart.title, data: chart.series }] : chart.series) as any}
                  options={{
                    chart: { type: chart.type as any, toolbar: { show: false }, fontFamily: 'inherit' },
                    labels: chart.type === 'bar' ? undefined : chart.labels,
                    xaxis: chart.type === 'bar' ? { categories: chart.labels } : undefined,
                    legend: { position: 'bottom', fontSize: '11px' },
                    noData: { text: 'No data yet' },
                    plotOptions: { pie: { donut: { size: '62%' } } },
                  } as any}
                />
              </div>
            ))}
          </div>

          {sections.projects && panel('projects', projects.slice(0, 10))}
        </div>
      )}

      {(meta.tabs || []).filter((t) => t.sections?.length).map((t) => {
        if (t.key !== tab) return null;
        return (
          <div key={t.key} className="space-y-4">
            {t.key === 'timeline' && panel('timeline')}
            {t.key === 'timeline' && <TimelineVisuals rows={meta.collections?.timeline || []} options={options} />}
            {t.sections!.filter((s) => !(t.key === 'timeline' && s === 'timeline')).map((s) => panel(s))}
          </div>
        );
      })}

      {tab === 'details' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Project Details</h3>
              <p className="text-xs text-slate-500 mt-0.5">Select a project to view its complete record.</p>
            </div>
            <select
              value={selectedProject?.id || ''}
              onChange={(e) => setProjectId(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm min-w-64"
            >
              {projects.length === 0 && <option value="">No projects available</option>}
              {normalizeOptions(options.projects).map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>

          {selectedProject ? (
            <>
              {(meta.detailGroups || []).map((group) => (
                <div key={group.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 mb-3">{group.label}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
                    {group.keys.map((key) => {
                      const raw = getField(selectedProject, key);
                      const text = labelFor(raw, key, options);
                      return (
                        <div key={key}>
                          <p className="text-[11px] uppercase font-semibold text-slate-400">{key.replace(/([A-Z])/g, ' $1')}</p>
                          {typeof raw === 'string' && raw.startsWith('http') ? (
                            <a href={raw} target="_blank" rel="noreferrer" className="text-sm text-violet-600 hover:underline">Open document</a>
                          ) : (
                            <p className="text-sm text-slate-800 mt-0.5 break-words">{text}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {['members', 'milestones', 'tasks', 'budgets', 'documents', 'issues'].filter((k) => sections[k]).map((key) => (
                  <div key={key}>{panel(key, relatedRows(key))}</div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">No project details available.</div>
          )}
        </div>
      )}

      {tab === 'progress' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(meta.progressMeta || []).map((p) => (
              <div key={p.label} className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-xs font-semibold uppercase text-slate-500">{p.label}</p>
                <p className="text-xl font-bold text-slate-900 mt-1">{p.value}</p>
              </div>
            ))}
          </div>
          {sections.updates && panel('updates')}
        </div>
      )}

      {tab === 'reports' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(meta.reports || []).filter((r) => r.label.toLowerCase().includes(reportFilter.toLowerCase())).map((r) => (
            <div key={r.key} className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center"><FileText size={18} /></div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{r.label}</p>
                  <p className="text-xs text-slate-500 capitalize">{r.section.replace(/([A-Z])/g, ' ')}</p>
                </div>
              </div>
              <button onClick={() => exportReport(r)} title="Export CSV" className="p-2 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 cursor-pointer"><Download size={17} /></button>
            </div>
          ))}
          <div className="md:col-span-2 lg:col-span-3">
            <input value={reportFilter} onChange={(e) => setReportFilter(e.target.value)} placeholder="Filter reports..." className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>
      )}

      {form && sections[form.section] && (
        <FormModal
          title={form.mode === 'edit' ? `Edit ${sections[form.section].label}` : form.section === 'projects' ? 'Create Project' : `Add ${sections[form.section].label}`}
          fields={sections[form.section].fields}
          values={values}
          options={options}
          groups={form.section === 'projects' ? meta.projectFormGroups : undefined}
          saving={saving}
          projectActions={form.section === 'projects'}
          onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))}
          onClose={() => setForm(null)}
          onSave={saveForm}
        />
      )}
    </div>
  );
}
