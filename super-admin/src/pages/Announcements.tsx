import { useEffect, useMemo, useState } from "react";
import {
  Megaphone,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  CalendarClock,
  BarChart3,
  Users,
  CheckCircle2,
  Clock,
  FileText,
  Send,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

type TabKey =
  | "dashboard"
  | "create"
  | "all"
  | "scheduled"
  | "tracking"
  | "reports";

const TABS: { id: TabKey; label: string; icon: any }[] = [
  { id: "dashboard", label: "Announcements Dashboard", icon: BarChart3 },
  { id: "create", label: "Create Announcement", icon: Plus },
  { id: "all", label: "All Announcements", icon: Megaphone },
  { id: "scheduled", label: "Scheduled Announcements", icon: CalendarClock },
  { id: "tracking", label: "Read & Unread Tracking", icon: Users },
  { id: "reports", label: "Announcement Reports", icon: FileText },
];

const CATEGORIES = [
  "Company Updates",
  "Company Events",
  "Policy Updates",
  "HR Announcements",
  "IT & Security Updates",
  "Holiday Announcements",
  "Training & Development",
  "Office Notifications",
  "Emergency Announcements",
];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const AUDIENCES = [
  "All Employees",
  "Selected Departments",
  "Selected Employees",
  "Managers",
  "HR",
];
const STATUSES = ["Draft", "Scheduled", "Published"];

const statusTone: Record<string, string> = {
  Published: "bg-emerald-50 text-emerald-700",
  Draft: "bg-slate-100 text-slate-700",
  Scheduled: "bg-blue-50 text-blue-700",
  Expired: "bg-rose-50 text-rose-700",
};
const priorityTone: Record<string, string> = {
  Low: "bg-slate-100 text-slate-700",
  Medium: "bg-blue-50 text-blue-700",
  High: "bg-amber-50 text-amber-700",
  Urgent: "bg-rose-50 text-rose-700",
};
const fmt = (v?: string) => {
  if (!v) return "-";
  const d = new Date(v);
  return isNaN(d.getTime())
    ? v
    : d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
};
const fmtDT = (v?: string) => {
  if (!v) return "-";
  const d = new Date(v);
  return isNaN(d.getTime())
    ? v
    : d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
};

const emptyForm = () => ({
  title: "",
  category: "Company Updates",
  description: "",
  summary: "",
  attachment: "",
  priority: "Medium",
  targetAudience: "All Employees",
  targetDepartments: [] as string[],
  targetEmployees: [] as string[],
  branch: "",
  publishDate: new Date().toISOString().slice(0, 10),
  publishTime: "09:00",
  expiryDate: "",
  expiryTime: "18:00",
  isPinned: false,
  allowComments: false,
  status: "Published",
  sendEmail: false,
  sendPush: true,
});

export default function Announcements() {
  const baseUrl =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
  const token =
    localStorage.getItem("ems_token") || localStorage.getItem("token") || "";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("ems_user") || "{}");
    } catch {
      return {};
    }
  })();

  const [tab, setTab] = useState<TabKey>("dashboard");
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [report, setReport] = useState<any>({});
  const [departments, setDepartments] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<any>(null);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [form, setForm] = useState<any>(emptyForm());
  const [trackingId, setTrackingId] = useState<string>("");
  const [tracking, setTracking] = useState<any>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [aR, sR, rR, dR, bR, eR] = await Promise.all([
        fetch(`${baseUrl}/announcements`, { headers }),
        fetch(`${baseUrl}/announcements/summary`, { headers }),
        fetch(`${baseUrl}/announcements/reports/overview`, { headers }),
        fetch(`${baseUrl}/super-admin/departments`, { headers }).catch(
          () => null,
        ),
        fetch(`${baseUrl}/super-admin/branches`, { headers }).catch(() => null),
        fetch(`${baseUrl}/employees`, { headers }).catch(() => null),
      ]);
      const [aj, sj, rj] = await Promise.all([aR.json(), sR.json(), rR.json()]);
      setRows(aj.data || []);
      setSummary(sj.data || {});
      setReport(rj.data || {});
      if (dR?.ok) {
        const dj = await dR.json();
        setDepartments(dj.data || dj.departments || []);
      }
      if (bR?.ok) {
        const bj = await bR.json();
        setBranches(bj.data || bj.branches || []);
      }
      if (eR?.ok) {
        const ej = await eR.json();
        setEmployees(ej.data || ej.employees || []);
      }
    } catch {
      toast.error("Failed to load announcements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []); // eslint-disable-line

  const deptName = (d: any) =>
    d?.name || d?.department_name || d?.departmentName || d?.code || "";
  const branchName = (b: any) =>
    b?.name || b?.branch_name || b?.branchName || b?.code || "";

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        const q = query.toLowerCase().trim();
        const mq =
          !q ||
          [r.title, r.category, r.noticeCode, r.createdBy].some((v) =>
            String(v || "")
              .toLowerCase()
              .includes(q),
          );
        const ms = statusFilter === "All" || r.status === statusFilter;
        return mq && ms;
      }),
    [rows, query, statusFilter],
  );

  const scheduledRows = useMemo(
    () => rows.filter((r) => r.status === "Scheduled"),
    [rows],
  );

  const openCreate = (row?: any) => {
    if (row) {
      setEditingId(row.id);
      setForm({
        title: row.title || "",
        category: row.category || "Company Updates",
        description: row.details?.content || row.details?.message || "",
        summary: row.details?.summary || "",
        attachment: row.attachment || "",
        priority: row.priority || "Medium",
        targetAudience: row.targetAudience || "All Employees",
        targetDepartments: row.targetDepartments || [],
        targetEmployees: row.targetEmployees || [],
        branch: row.branch || "",
        publishDate:
          (row.publishDate || "").slice(0, 10) ||
          new Date().toISOString().slice(0, 10),
        publishTime: row.details?.publishTime || "09:00",
        expiryDate: (row.expiryDate || "").slice(0, 10),
        expiryTime: row.details?.expiryTime || "18:00",
        isPinned: !!row.isPinned,
        allowComments: !!row.allowComments,
        status: row.status === "Expired" ? "Draft" : row.status || "Published",
        sendEmail: !!row.details?.sendEmail,
        sendPush: row.details?.sendPush !== false,
      });
    } else {
      setEditingId(null);
      setForm(emptyForm());
    }
    setTab("create");
  };

  const saveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required");
    const publishDateTime = form.publishDate
      ? `${form.publishDate}T${form.publishTime || "09:00"}:00`
      : new Date().toISOString();
    const payload = {
      title: form.title.trim(),
      category: form.category,
      priority: form.priority,
      targetAudience: form.targetAudience,
      department:
        form.targetAudience === "Selected Departments"
          ? form.targetDepartments[0] || ""
          : form.targetAudience === "HR"
            ? "Human Resources"
            : "",
      publishDate: publishDateTime,
      expiryDate: form.expiryDate
        ? `${form.expiryDate}T${form.expiryTime || "18:00"}:00`
        : null,
      isPinned: !!form.isPinned,
      status: form.status,
      branch: form.branch,
      attachment: form.attachment,
      allowComments: !!form.allowComments,
      targetDepartments: form.targetDepartments,
      targetEmployees: form.targetEmployees,
      createdBy: user?.fullName || "Super Admin",
      details: {
        summary: form.summary,
        content: form.description,
        postedBy: user?.fullName || "Super Admin",
        publishTime: form.publishTime,
        expiryTime: form.expiryTime,
        sendEmail: !!form.sendEmail,
        sendPush: !!form.sendPush,
      },
    };
    try {
      const url = editingId
        ? `${baseUrl}/announcements/${editingId}`
        : `${baseUrl}/announcements`;
      const r = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers,
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Failed");
      toast.success(
        editingId
          ? "Announcement updated"
          : form.status === "Scheduled"
            ? "Announcement scheduled"
            : form.status === "Draft"
              ? "Draft saved"
              : "Announcement published",
      );
      setEditingId(null);
      setForm(emptyForm());
      setTab("all");
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    }
  };

  const removeAnnouncement = async (id: string | number) => {
    if (!confirm("Delete this announcement?")) return;
    const r = await fetch(`${baseUrl}/announcements/${id}`, {
      method: "DELETE",
      headers,
    });
    if (!r.ok) {
      toast.error("Delete failed");
      return;
    }
    toast.success("Announcement deleted");
    if (selected?.id === id) setSelected(null);
    loadAll();
  };

  const publishNow = async (row: any) => {
    const r = await fetch(`${baseUrl}/announcements/${row.id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        status: "Published",
        publishDate: new Date().toISOString(),
      }),
    });
    if (r.ok) {
      toast.success("Announcement published");
      loadAll();
    } else toast.error("Failed to publish");
  };

  const loadTracking = async (id: string) => {
    if (!id) return;
    setTrackingLoading(true);
    try {
      const r = await fetch(`${baseUrl}/announcements/${id}/reads`, {
        headers,
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Failed");
      setTracking(j.data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load tracking");
    } finally {
      setTrackingLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "tracking" && trackingId) loadTracking(trackingId);
  }, [tab, trackingId]); // eslint-disable-line

  const toggleMulti = (
    key: "targetDepartments" | "targetEmployees",
    value: string,
  ) => {
    setForm((p: any) => {
      const arr = Array.isArray(p[key]) ? p[key] : [];
      return {
        ...p,
        [key]: arr.includes(value)
          ? arr.filter((x: string) => x !== value)
          : [...arr, value],
      };
    });
  };
  const statCards = [
    {
      label: "Total Announcements",
      value: summary.total ?? 0,
      icon: <Megaphone size={20} />,
      color: "text-violet-600 bg-violet-50",
    },
    {
      label: "Published",
      value: summary.published ?? 0,
      icon: <CheckCircle2 size={20} />,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Draft",
      value: summary.draft ?? 0,
      icon: <FileText size={20} />,
      color: "text-slate-600 bg-slate-100",
    },
    {
      label: "Scheduled",
      value: summary.scheduled ?? 0,
      icon: <Clock size={20} />,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Expired",
      value: summary.expired ?? 0,
      icon: <CalendarClock size={20} />,
      color: "text-rose-600 bg-rose-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Announcements</h1>
          <p className="text-sm text-slate-500 mt-1">
            Company-wide broadcasts, scheduling, tracking and reports.
          </p>
        </div>
        <button
          onClick={() => openCreate()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
        >
          <Plus size={16} /> Create Announcement
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${tab === t.id ? "bg-violet-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">Loading Timesheet...</span>
        </div>
      ) : null}

      {!loading && tab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statCards.map((c) => (
              <div
                key={c.label}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">
                    {c.label}
                  </p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {String(c.value).padStart(2, "0")}
                  </p>
                </div>
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}
                >
                  {c.icon}
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Recent Announcements
              </h3>
              <div className="space-y-3">
                {rows.slice(0, 6).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {r.title}
                      </p>
                      <p className="text-xs text-slate-400">
                        {r.category} • {fmt(r.publishDate)}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${statusTone[r.status] || "bg-slate-100 text-slate-600"}`}
                    >
                      {r.status}
                    </span>
                  </div>
                ))}
                {rows.length === 0 && (
                  <p className="text-sm text-slate-400">
                    No announcements yet.
                  </p>
                )}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Category Distribution
              </h3>
              <div className="space-y-2">
                {CATEGORIES.map((c) => {
                  const count = rows.filter((r) => r.category === c).length;
                  return (
                    <div
                      key={c}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-slate-700">{c}</span>
                      <span className="font-semibold text-slate-900">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
      {!loading && tab === "create" && (
        <form
          onSubmit={saveAnnouncement}
          className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 max-w-5xl"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? "Edit Announcement" : "Create Announcement"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Fill details and publish, schedule, or save as draft.
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm());
                }}
                className="text-sm text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                Announcement Title *
              </span>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, title: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                placeholder="Enter announcement title"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Category
              </span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, category: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Priority
              </span>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, priority: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                Summary
              </span>
              <input
                value={form.summary}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, summary: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                placeholder="Short summary"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                Announcement Description
              </span>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, description: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm min-h-[120px]"
                placeholder="Full announcement content..."
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                Announcement Image / Attachment (URL)
              </span>
              <input
                value={form.attachment}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, attachment: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                placeholder="https://... or file link"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Target Audience
              </span>
              <select
                value={form.targetAudience}
                onChange={(e) =>
                  setForm((p: any) => ({
                    ...p,
                    targetAudience: e.target.value,
                  }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {AUDIENCES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Branch Selection
              </span>
              <select
                value={form.branch}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, branch: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="">All Branches</option>
                {branches.map((b: any) => (
                  <option key={b.id || branchName(b)} value={branchName(b)}>
                    {branchName(b)}
                  </option>
                ))}
              </select>
            </label>

            {form.targetAudience === "Selected Departments" && (
              <div className="block md:col-span-2">
                <span className="text-xs font-semibold text-slate-600">
                  Select Departments
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {departments.map((d: any) => {
                    const name = deptName(d);
                    const on = form.targetDepartments.includes(name);
                    return (
                      <button
                        type="button"
                        key={d.id || name}
                        onClick={() => toggleMulti("targetDepartments", name)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${on ? "bg-violet-600 text-white border-violet-600" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"}`}
                      >
                        {name}
                      </button>
                    );
                  })}
                  {departments.length === 0 && (
                    <span className="text-xs text-slate-400">
                      No departments found.
                    </span>
                  )}
                </div>
              </div>
            )}
            {form.targetAudience === "Selected Employees" && (
              <div className="block md:col-span-2">
                <span className="text-xs font-semibold text-slate-600">
                  Select Employees
                </span>
                <div className="mt-2 max-h-44 overflow-y-auto border border-slate-200 rounded-xl p-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {employees.map((emp: any) => {
                    const id = emp.id || emp.employee_code;
                    const on = form.targetEmployees.includes(id);
                    return (
                      <label
                        key={id}
                        className="inline-flex items-center gap-2 text-sm text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => toggleMulti("targetEmployees", id)}
                        />{" "}
                        <span className="truncate">
                          {emp.name || emp.full_name}{" "}
                          <span className="text-slate-400">({id})</span>
                        </span>
                      </label>
                    );
                  })}
                  {employees.length === 0 && (
                    <span className="text-xs text-slate-400">
                      No employees found.
                    </span>
                  )}
                </div>
              </div>
            )}

            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Publish Date
              </span>
              <input
                type="date"
                value={form.publishDate}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, publishDate: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Publish Time
              </span>
              <input
                type="time"
                value={form.publishTime}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, publishTime: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Expiry Date
              </span>
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, expiryDate: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Expiry Time
              </span>
              <input
                type="time"
                value={form.expiryTime}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, expiryTime: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Status
              </span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p: any) => ({ ...p, status: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end gap-6 pb-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={!!form.isPinned}
                  onChange={(e) =>
                    setForm((p: any) => ({ ...p, isPinned: e.target.checked }))
                  }
                />{" "}
                Pin Announcement
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={!!form.allowComments}
                  onChange={(e) =>
                    setForm((p: any) => ({
                      ...p,
                      allowComments: e.target.checked,
                    }))
                  }
                />{" "}
                Allow Comments
              </label>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-600 mb-2">
              Notifications (on publish)
            </p>
            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={!!form.sendPush}
                  onChange={(e) =>
                    setForm((p: any) => ({ ...p, sendPush: e.target.checked }))
                  }
                />{" "}
                Employee App / Panel Notification
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={!!form.sendEmail}
                  onChange={(e) =>
                    setForm((p: any) => ({ ...p, sendEmail: e.target.checked }))
                  }
                />{" "}
                Email Notification (optional)
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm());
                setTab("all");
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
            >
              <Send size={15} />{" "}
              {editingId
                ? "Update"
                : form.status === "Draft"
                  ? "Save Draft"
                  : form.status === "Scheduled"
                    ? "Schedule"
                    : "Publish"}{" "}
              Announcement
            </button>
          </div>
        </form>
      )}
      {!loading && (tab === "all" || tab === "scheduled") && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search announcements..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            {tab === "all" && (
              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="All">Status: All</option>
                  {["Draft", "Scheduled", "Published", "Expired"].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  {[
                    "Announcement ID",
                    "Title",
                    "Category",
                    "Target Audience",
                    "Created By",
                    "Publish Date",
                    "Expiry Date",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3 font-semibold ${h === "Actions" ? "text-right" : ""}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(tab === "scheduled" ? scheduledRows : filtered).length ===
                  0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      {tab === "scheduled"
                        ? "No scheduled announcements."
                        : "No announcements found."}
                    </td>
                  </tr>
                ) : (
                  (tab === "scheduled" ? scheduledRows : filtered).map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-violet-700">
                        {r.noticeCode}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 max-w-[240px] truncate">
                          {r.title}
                        </div>
                        {r.isPinned && (
                          <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                            Pinned
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{r.category}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {r.targetAudience}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {r.createdBy || "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {fmt(r.publishDate)}
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {fmt(r.expiryDate)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusTone[r.status] || "bg-slate-100 text-slate-600"}`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelected(r)}
                            className="p-2 rounded-lg hover:bg-violet-50 text-slate-500 hover:text-violet-700 cursor-pointer"
                            title="View"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => openCreate(r)}
                            className="p-2 rounded-lg hover:bg-blue-50 text-slate-500 hover:text-blue-700 cursor-pointer"
                            title="Edit"
                          >
                            <Pencil size={16} />
                          </button>
                          {r.status === "Scheduled" && (
                            <button
                              onClick={() => publishNow(r)}
                              className="px-2 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Publish
                            </button>
                          )}
                          <button
                            onClick={() => removeAnnouncement(r.id)}
                            className="p-2 rounded-lg hover:bg-rose-50 text-slate-500 hover:text-rose-700 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 size={16} />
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
      )}
      {!loading && tab === "tracking" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3 justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Read & Unread Tracking
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Employee-wise read status and reach for an announcement.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={trackingId}
                onChange={(e) => {
                  setTrackingId(e.target.value);
                  setTracking(null);
                }}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white min-w-[260px]"
              >
                <option value="">Select announcement</option>
                {rows.map((r) => (
                  <option key={r.id} value={String(r.id)}>
                    {r.noticeCode} — {r.title}
                  </option>
                ))}
              </select>
              <button
                onClick={() => loadTracking(trackingId)}
                disabled={!trackingId || trackingLoading}
                className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                Load
              </button>
            </div>
          </div>

          {tracking && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: "Total Target Employees",
                    value: tracking.totalTarget,
                  },
                  { label: "Viewed Count", value: tracking.viewedCount },
                  { label: "Unread Count", value: tracking.unreadCount },
                  {
                    label: "Read Percentage",
                    value: `${tracking.readPercentage}%`,
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="bg-white rounded-2xl border border-slate-200 p-5"
                  >
                    <p className="text-xs font-semibold text-slate-500 uppercase">
                      {c.label}
                    </p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {c.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900">
                    Employee-wise Read Status
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tracking.announcement?.title}
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                      <tr>
                        {[
                          "Employee Code",
                          "Employee Name",
                          "Department",
                          "Status",
                          "Read At",
                        ].map((h) => (
                          <th key={h} className="px-4 py-3 font-semibold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tracking.rows?.length ? (
                        tracking.rows.map((r: any) => (
                          <tr
                            key={r.employeeCode}
                            className="hover:bg-slate-50/70"
                          >
                            <td className="px-4 py-3 font-medium text-slate-800">
                              {r.employeeCode}
                            </td>
                            <td className="px-4 py-3 text-slate-700">
                              {r.name}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {r.department || "-"}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-semibold ${r.status === "Read" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                              >
                                {r.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                              {r.readAt ? fmtDT(r.readAt) : "-"}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-10 text-center text-slate-400"
                          >
                            No target employees found for this audience.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
          {!tracking && !trackingLoading && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
              Select an announcement and click Load to view tracking.
            </div>
          )}
          {trackingLoading && (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
              Loading tracking...
            </div>
          )}
        </div>
      )}

      {!loading && tab === "reports" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Announcements", value: report.total ?? 0 },
              {
                label: "Published",
                value: rows.filter((r) => r.status === "Published").length,
              },
              {
                label: "Total Active Employees",
                value: report.totalActiveEmployees ?? 0,
              },
              {
                label: "Avg Read % (Published)",
                value: (() => {
                  const pub = (report.announcements || []).filter(
                    (a: any) => a.status === "Published",
                  );
                  if (!pub.length) return "0%";
                  return `${Math.round(pub.reduce((s: number, a: any) => s + Number(a.readPercentage || 0), 0) / pub.length)}%`;
                })(),
              },
            ].map((c) => (
              <div
                key={c.label}
                className="bg-white rounded-2xl border border-slate-200 p-5"
              >
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  {c.label}
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {c.value}
                </p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Monthly Announcement Report
              </h3>
              <div className="space-y-2">
                {Object.entries(report.byMonth || {})
                  .sort((a: any, b: any) =>
                    String(b[0]).localeCompare(String(a[0])),
                  )
                  .map(([m, c]: any) => (
                    <div key={m} className="flex justify-between text-sm">
                      <span className="text-slate-700">{m}</span>
                      <span className="font-semibold text-slate-900">{c}</span>
                    </div>
                  ))}
                {!Object.keys(report.byMonth || {}).length && (
                  <p className="text-sm text-slate-400">No data.</p>
                )}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Department-wise Reach (Reads)
              </h3>
              <div className="space-y-2">
                {Object.entries(report.byDept || {}).map(([d, v]: any) => (
                  <div key={d} className="flex justify-between text-sm">
                    <span className="text-slate-700">{d}</span>
                    <span className="font-semibold text-slate-900">
                      {v.reads} reads{" "}
                      <span className="text-slate-400 font-normal">
                        / {v.total} employees
                      </span>
                    </span>
                  </div>
                ))}
                {!Object.keys(report.byDept || {}).length && (
                  <p className="text-sm text-slate-400">No data.</p>
                )}
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">
                Announcement Engagement Report
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    {[
                      "Announcement",
                      "Category",
                      "Status",
                      "Target",
                      "Viewed",
                      "Unread",
                      "Read %",
                    ].map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(report.announcements || []).map((a: any) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">
                          {a.title}
                        </div>
                        <div className="text-xs text-slate-400">
                          {a.noticeCode}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{a.category}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusTone[a.status] || "bg-slate-100 text-slate-600"}`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {a.targetCount}
                      </td>
                      <td className="px-4 py-3 text-emerald-700 font-semibold">
                        {a.viewedCount}
                      </td>
                      <td className="px-4 py-3 text-amber-700 font-semibold">
                        {a.unreadCount}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {a.readPercentage}%
                      </td>
                    </tr>
                  ))}
                  {!(report.announcements || []).length && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-8 text-center text-slate-400"
                      >
                        No data.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full">
                    {selected.category}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${priorityTone[selected.priority] || "bg-slate-100 text-slate-600"}`}
                  >
                    {selected.priority}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusTone[selected.status] || "bg-slate-100 text-slate-600"}`}
                  >
                    {selected.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-2">
                  {selected.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {selected.noticeCode} • Created by{" "}
                  {selected.createdBy || "Super Admin"}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              {[
                ["Target Audience", selected.targetAudience],
                ["Branch", selected.branch || "All"],
                ["Publish Date", fmtDT(selected.publishDate)],
                ["Expiry Date", fmtDT(selected.expiryDate)],
                ["Pinned", selected.isPinned ? "Yes" : "No"],
                ["Comments Allowed", selected.allowComments ? "Yes" : "No"],
              ].map(([k, v]: any) => (
                <div key={k} className="bg-slate-50 rounded-xl p-3">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">
                    {k}
                  </div>
                  <div className="text-slate-800 mt-1">{v || "-"}</div>
                </div>
              ))}
            </div>
            {selected.details?.summary && (
              <p className="font-medium text-slate-800">
                {selected.details.summary}
              </p>
            )}
            <div className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
              {selected.details?.content ||
                selected.details?.message ||
                "No additional details provided."}
            </div>
            {selected.attachment && (
              <a
                href={selected.attachment}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-violet-700 underline break-all"
              >
                Open attachment / reference
              </a>
            )}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setTrackingId(String(selected.id));
                  setSelected(null);
                  setTab("tracking");
                  setTimeout(() => loadTracking(String(selected.id)), 0);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                View Tracking
              </button>
              <button
                onClick={() => {
                  const r = selected;
                  setSelected(null);
                  openCreate(r);
                }}
                className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
              >
                Edit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
