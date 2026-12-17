import { useEffect, useMemo, useState } from "react";
import {
  LifeBuoy,
  Ticket,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Users,
  BarChart3,
  Settings,
  Star,
  Search,
  Plus,
  X,
  Eye,
  Send,
  ArrowUpRight,
  UserCog,
  ShieldCheck,
  MessageSquare,
  Download,
} from "lucide-react";
import toast from "react-hot-toast";

type TabKey =
  | "dashboard"
  | "tickets"
  | "assign"
  | "team"
  | "sla"
  | "escalations"
  | "feedback"
  | "reports"
  | "settings";

const TABS: { id: TabKey; label: string; icon: any }[] = [
  { id: "dashboard", label: "Helpdesk Dashboard", icon: BarChart3 },
  { id: "tickets", label: "All Support Tickets", icon: Ticket },
  { id: "assign", label: "Assign Tickets", icon: UserCog },
  { id: "team", label: "Support Team", icon: Users },
  { id: "sla", label: "SLA Management", icon: Clock },
  { id: "escalations", label: "Escalation Management", icon: ArrowUpRight },
  { id: "feedback", label: "Employee Feedback", icon: Star },
  { id: "reports", label: "Helpdesk Reports", icon: ShieldCheck },
  { id: "settings", label: "Helpdesk Settings", icon: Settings },
];

const STATUS_OPTIONS = [
  "New",
  "Open",
  "Assigned",
  "In Progress",
  "On Hold",
  "Resolved",
  "Closed",
  "Reopened",
];
const PRIORITY_OPTIONS = ["Low", "Medium", "High", "Urgent"];
const CATEGORY_OPTIONS = [
  "IT Support",
  "HR Support",
  "Payroll Support",
  "Attendance",
  "Leave Support",
  "Software / Development",
  "Network Support",
  "Access Request",
  "Hardware Request",
  "General Support",
];

const statusTone: Record<string, string> = {
  New: "bg-blue-50 text-blue-700",
  Open: "bg-violet-50 text-violet-700",
  Assigned: "bg-indigo-50 text-indigo-700",
  "In Progress": "bg-amber-50 text-amber-700",
  "On Hold": "bg-slate-100 text-slate-700",
  Resolved: "bg-emerald-50 text-emerald-700",
  Closed: "bg-gray-100 text-gray-700",
  Reopened: "bg-rose-50 text-rose-700",
};
const priorityTone: Record<string, string> = {
  Low: "bg-slate-100 text-slate-700",
  Medium: "bg-blue-50 text-blue-700",
  High: "bg-orange-50 text-orange-700",
  Urgent: "bg-rose-50 text-rose-700",
};

const fmtDate = (v?: string) => {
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
const fmtDateTime = (v?: string) => {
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

export default function Helpdesk() {
  const baseUrl =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
  const token =
    localStorage.getItem("ems_token") || localStorage.getItem("token") || "";
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const [tab, setTab] = useState<TabKey>("dashboard");
  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({});
  const [agents, setAgents] = useState<any[]>([]);
  const [slaPolicies, setSlaPolicies] = useState<any[]>([]);
  const [escalations, setEscalations] = useState<any[]>([]);
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [reports, setReports] = useState<any>({});
  const [settings, setSettings] = useState<any>({});
  const [departments, setDepartments] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [selected, setSelected] = useState<any | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showAgentModal, setShowAgentModal] = useState(false);
  const [showSlaModal, setShowSlaModal] = useState(false);
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [editingAgent, setEditingAgent] = useState<any>(null);
  const [editingSla, setEditingSla] = useState<any>(null);

  const [ticketForm, setTicketForm] = useState<any>({
    employeeCode: "",
    employeeName: "",
    employeeEmail: "",
    employeeDepartment: "",
    employeeDesignation: "",
    category: "IT Support",
    subject: "",
    description: "",
    priority: "Medium",
    attachment: "",
  });
  const [agentForm, setAgentForm] = useState<any>({
    name: "",
    email: "",
    department: "",
    designation: "Support Agent",
    availability: "Available",
    status: "Active",
  });
  const [slaForm, setSlaForm] = useState<any>({
    name: "",
    priority: "Medium",
    responseMinutes: 60,
    resolutionHours: 24,
    workingHours: "09:30 - 18:30",
    holidayConfig: "Company Holidays",
    escalationEnabled: true,
    status: "Active",
  });
  const [escalateForm, setEscalateForm] = useState<any>({
    ticketId: "",
    ticketCode: "",
    level: 1,
    escalatedTo: "",
    reason: "",
  });
  const [commentText, setCommentText] = useState("");

  const loadAll = async () => {
    setLoading(true);
    try {
      const [tR, sR, aR, slaR, eR, fR, repR, setR, dR, empR] =
        await Promise.all([
          fetch(`${baseUrl}/operations/tickets`, { headers }),
          fetch(`${baseUrl}/operations/tickets/summary`, { headers }),
          fetch(`${baseUrl}/operations/helpdesk/agents`, { headers }),
          fetch(`${baseUrl}/operations/helpdesk/sla`, { headers }),
          fetch(`${baseUrl}/operations/helpdesk/escalations`, { headers }),
          fetch(`${baseUrl}/operations/helpdesk/feedback`, { headers }),
          fetch(`${baseUrl}/operations/helpdesk/reports`, { headers }),
          fetch(`${baseUrl}/operations/helpdesk/settings`, { headers }),
          fetch(`${baseUrl}/super-admin/departments`, { headers }).catch(
            () => null,
          ),
          fetch(`${baseUrl}/employees`, { headers }).catch(() => null),
        ]);
      const [tj, sj, aj, slaj, ej, fj, rj, setj] = await Promise.all([
        tR.json(),
        sR.json(),
        aR.json(),
        slaR.json(),
        eR.json(),
        fR.json(),
        repR.json(),
        setR.json(),
      ]);
      setTickets(tj.data || tj.tickets || []);
      setSummary(sj.data || {});
      setAgents(aj.data || []);
      setSlaPolicies(slaj.data || []);
      setEscalations(ej.data || []);
      setFeedbacks(fj.data || []);
      setReports(rj.data || {});
      setSettings(setj.data || {});
      if (dR?.ok) {
        const dj = await dR.json();
        setDepartments(dj.data || dj.departments || []);
      }
      if (empR?.ok) {
        const ej2 = await empR.json();
        setEmployees(ej2.data || ej2.employees || []);
      }
    } catch {
      toast.error("Failed to load helpdesk data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []); // eslint-disable-line

  const refreshTicketInState = (updated: any) => {
    setTickets((prev: any[]) =>
      prev.map((t: any) => (t.id === updated.id ? updated : t)),
    );
    setSelected((prev: any) => (prev?.id === updated.id ? updated : prev));
  };

  const createTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const r = await fetch(`${baseUrl}/operations/tickets`, {
        method: "POST",
        headers,
        body: JSON.stringify(ticketForm),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Failed");
      toast.success("Ticket created");
      setShowCreate(false);
      setTicketForm({
        employeeCode: "",
        employeeName: "",
        employeeEmail: "",
        employeeDepartment: "",
        employeeDesignation: "",
        category: "IT Support",
        subject: "",
        description: "",
        priority: "Medium",
        attachment: "",
      });
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Create failed");
    }
  };

  const updateTicket = async (
    id: number,
    payload: any,
    msg = "Ticket updated",
  ) => {
    try {
      const r = await fetch(`${baseUrl}/operations/tickets/${id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Failed");
      refreshTicketInState(j.data);
      toast.success(msg);
      loadAll();
      return j.data;
    } catch (err: any) {
      toast.error(err.message || "Update failed");
      return null;
    }
  };

  const saveAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingAgent
        ? `${baseUrl}/operations/helpdesk/agents/${editingAgent.id}`
        : `${baseUrl}/operations/helpdesk/agents`;
      const r = await fetch(url, {
        method: editingAgent ? "PATCH" : "POST",
        headers,
        body: JSON.stringify(agentForm),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Failed");
      toast.success(editingAgent ? "Agent updated" : "Agent added");
      setShowAgentModal(false);
      setEditingAgent(null);
      setAgentForm({
        name: "",
        email: "",
        department: "",
        designation: "Support Agent",
        availability: "Available",
        status: "Active",
      });
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    }
  };

  const deleteAgent = async (id: number) => {
    if (!confirm("Delete this support agent?")) return;
    await fetch(`${baseUrl}/operations/helpdesk/agents/${id}`, {
      method: "DELETE",
      headers,
    });
    toast.success("Agent deleted");
    loadAll();
  };

  const saveSla = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingSla
        ? `${baseUrl}/operations/helpdesk/sla/${editingSla.id}`
        : `${baseUrl}/operations/helpdesk/sla`;
      const r = await fetch(url, {
        method: editingSla ? "PATCH" : "POST",
        headers,
        body: JSON.stringify(slaForm),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Failed");
      toast.success(editingSla ? "SLA updated" : "SLA created");
      setShowSlaModal(false);
      setEditingSla(null);
      setSlaForm({
        name: "",
        priority: "Medium",
        responseMinutes: 60,
        resolutionHours: 24,
        workingHours: "09:30 - 18:30",
        holidayConfig: "Company Holidays",
        escalationEnabled: true,
        status: "Active",
      });
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    }
  };

  const deleteSla = async (id: number) => {
    if (!confirm("Delete SLA policy?")) return;
    await fetch(`${baseUrl}/operations/helpdesk/sla/${id}`, {
      method: "DELETE",
      headers,
    });
    toast.success("SLA deleted");
    loadAll();
  };

  const saveEscalation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const t = tickets.find(
        (x) => String(x.id) === String(escalateForm.ticketId),
      );
      const payload = {
        ...escalateForm,
        ticketCode: t?.ticket_code || escalateForm.ticketCode,
        ticketId: Number(escalateForm.ticketId),
      };
      const r = await fetch(`${baseUrl}/operations/helpdesk/escalations`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Failed");
      toast.success("Ticket escalated");
      setShowEscalateModal(false);
      setEscalateForm({
        ticketId: "",
        ticketCode: "",
        level: 1,
        escalatedTo: "",
        reason: "",
      });
      loadAll();
    } catch (err: any) {
      toast.error(err.message || "Escalation failed");
    }
  };

  const saveSettings = async () => {
    try {
      const r = await fetch(`${baseUrl}/operations/helpdesk/settings`, {
        method: "PUT",
        headers,
        body: JSON.stringify(settings),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.message || "Failed");
      setSettings(j.data);
      toast.success("Settings saved");
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    }
  };

  const exportData = (name: string, data: any) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported");
  };

  const filteredTickets = useMemo(
    () =>
      tickets.filter((t) => {
        const q = search.toLowerCase();
        const matchQ =
          !q ||
          [
            t.ticket_code,
            t.employee_name,
            t.employee_code,
            t.subject,
            t.category,
            t.assigned_to,
          ].some((v) =>
            String(v || "")
              .toLowerCase()
              .includes(q),
          );
        const matchS = statusFilter === "All" || t.status === statusFilter;
        const matchP =
          priorityFilter === "All" || t.priority === priorityFilter;
        const matchD =
          deptFilter === "All" ||
          t.assigned_dept === deptFilter ||
          t.employee_department === deptFilter;
        return matchQ && matchS && matchP && matchD;
      }),
    [tickets, search, statusFilter, priorityFilter, deptFilter],
  );

  const deptName = (d: any) =>
    d?.name || d?.department_name || d?.departmentName || "";

  const onPickEmployee = (code: string) => {
    const emp = employees.find((e) => (e.id || e.employee_code) === code);
    setTicketForm((p: any) => ({
      ...p,
      employeeCode: code,
      employeeName: emp?.name || emp?.full_name || "",
      employeeEmail: emp?.email || "",
      employeeDepartment: emp?.department || "",
      employeeDesignation: emp?.designation || "",
    }));
  };

  const openAgentModal = (a?: any) => {
    setEditingAgent(a || null);
    setAgentForm(
      a
        ? {
          name: a.name,
          email: a.email || "",
          department: a.department || "",
          designation: a.designation || "Support Agent",
          availability: a.availability || "Available",
          status: a.status || "Active",
        }
        : {
          name: "",
          email: "",
          department: "",
          designation: "Support Agent",
          availability: "Available",
          status: "Active",
        },
    );
    setShowAgentModal(true);
  };
  const openSlaModal = (s?: any) => {
    setEditingSla(s || null);
    setSlaForm(
      s
        ? {
          name: s.name,
          priority: s.priority,
          responseMinutes: s.response_minutes,
          resolutionHours: s.resolution_hours,
          workingHours: s.working_hours || "",
          holidayConfig: s.holiday_config || "",
          escalationEnabled: !!s.escalation_enabled,
          status: s.status || "Active",
        }
        : {
          name: "",
          priority: "Medium",
          responseMinutes: 60,
          resolutionHours: 24,
          workingHours: "09:30 - 18:30",
          holidayConfig: "Company Holidays",
          escalationEnabled: true,
          status: "Active",
        },
    );
    setShowSlaModal(true);
  };

  const statCards = [
    {
      label: "Total Tickets",
      value: summary.total ?? 0,
      icon: <Ticket size={20} />,
      color: "text-violet-600 bg-violet-50",
    },
    {
      label: "Open Tickets",
      value: summary.open ?? 0,
      icon: <LifeBuoy size={20} />,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "In Progress",
      value: summary.inProgress ?? 0,
      icon: <Clock size={20} />,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Resolved",
      value: summary.resolved ?? 0,
      icon: <CheckCircle2 size={20} />,
      color: "text-emerald-600 bg-emerald-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Helpdesk</h1>
          <p className="text-sm text-slate-500 mt-1">
            Centralized employee support for IT, HR, Payroll, Attendance, and
            Administration.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => exportData("helpdesk-tickets", tickets)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download size={16} /> Export
          </button>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
          >
            <Plus size={16} /> Create Ticket
          </button>
        </div>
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
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400">
          Loading helpdesk...
        </div>
      ) : null}
      {!loading && tab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              {
                label: "Pending Tickets",
                value: summary.pending ?? 0,
                note: "Needs action",
              },
              {
                label: "Overdue Tickets",
                value: summary.overdue ?? 0,
                note: "Past due date",
              },
              {
                label: "High Priority Tickets",
                value: summary.highPriority ?? 0,
                note: "High + Urgent",
              },
              {
                label: "Avg Resolution Time",
                value: `${summary.avgResolutionHours ?? 0}h`,
                note: "Resolved tickets",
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
                <p className="text-xs text-slate-400 mt-1">{c.note}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Department-wise Tickets
              </h3>
              <div className="space-y-3">
                {Object.entries(summary.byDept || {}).length === 0 && (
                  <p className="text-sm text-slate-400">No data yet.</p>
                )}
                {Object.entries(summary.byDept || {}).map(
                  ([name, count]: any) => (
                    <div
                      key={name}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-slate-700">{name}</span>
                      <span className="px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 font-semibold text-xs">
                        {count}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Support Team Performance
              </h3>
              <div className="space-y-3">
                {agents.length === 0 && (
                  <p className="text-sm text-slate-400">
                    No support agents added yet.
                  </p>
                )}
                {agents.slice(0, 6).map((a: any) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{a.name}</p>
                      <p className="text-xs text-slate-400">{a.department}</p>
                    </div>
                    <div className="text-right text-xs text-slate-500">
                      <span className="text-emerald-600 font-semibold">
                        {a.resolvedCount || 0}
                      </span>{" "}
                      resolved / {a.assignedCount || 0} assigned
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}{" "}
      {!loading && (tab === "tickets" || tab === "assign") && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ticket, employee, subject..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="All">Status: All</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="All">Priority: All</option>
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="All">Department: All</option>
                {[
                  ...new Set([
                    ...departments.map(deptName).filter(Boolean),
                    ...CATEGORY_OPTIONS,
                  ]),
                ].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  {[
                    "Ticket ID",
                    "Employee",
                    "Department",
                    "Category",
                    "Subject",
                    "Priority",
                    "Assigned To",
                    "Created",
                    "Status",
                    "Action",
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3 font-semibold ${h === "Action" ? "text-right" : ""}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      No tickets found.
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-violet-700">
                        {t.ticket_code}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">
                          {t.employee_name || "-"}
                        </div>
                        <div className="text-xs text-slate-400">
                          {t.employee_code}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {t.assigned_dept || t.employee_department || "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{t.category}</td>
                      <td className="px-4 py-3 text-slate-800 max-w-[220px] truncate">
                        {t.subject}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${priorityTone[t.priority] || "bg-slate-100 text-slate-600"}`}
                        >
                          {t.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {t.assigned_to || (
                          <span className="text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {fmtDate(t.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusTone[t.status] || "bg-slate-100 text-slate-600"}`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => setSelected(t)}
                            className="p-2 rounded-lg hover:bg-violet-50 text-slate-500 hover:text-violet-700 cursor-pointer"
                            title="View"
                          >
                            <Eye size={16} />
                          </button>
                          {tab === "assign" && (
                            <button
                              onClick={() => {
                                setSelected(t);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer"
                            >
                              Assign
                            </button>
                          )}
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
      {!loading && tab === "team" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Support Team Management
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage helpdesk agents and department ownership.
              </p>
            </div>
            <button
              onClick={() => openAgentModal()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
            >
              <Plus size={16} /> Add Support Agent
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  {[
                    "Agent",
                    "Department",
                    "Designation",
                    "Availability",
                    "Assigned",
                    "Resolved",
                    "Pending",
                    "Status",
                    "Action",
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3 font-semibold ${h === "Action" ? "text-right" : ""}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {agents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      No support agents yet.
                    </td>
                  </tr>
                ) : (
                  agents.map((a: any) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">
                          {a.name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {a.email || "-"}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {a.department}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {a.designation}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${a.availability === "Available" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                        >
                          {a.availability}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {a.assignedCount || 0}
                      </td>
                      <td className="px-4 py-3 text-emerald-700 font-semibold">
                        {a.resolvedCount || 0}
                      </td>
                      <td className="px-4 py-3 text-amber-700 font-semibold">
                        {a.pendingCount || 0}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${a.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                        >
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => openAgentModal(a)}
                          className="text-violet-700 text-xs font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteAgent(a.id)}
                          className="text-rose-600 text-xs font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {!loading && tab === "sla" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                SLA Management
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Define response/resolution targets per priority.
              </p>
            </div>
            <button
              onClick={() => openSlaModal()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
            >
              <Plus size={16} /> Create SLA Policy
            </button>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  {[
                    "Policy",
                    "Priority",
                    "Response Time",
                    "Resolution Target",
                    "Working Hours",
                    "Holiday Config",
                    "Escalation",
                    "Status",
                    "Action",
                  ].map((h) => (
                    <th
                      key={h}
                      className={`px-4 py-3 font-semibold ${h === "Action" ? "text-right" : ""}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {slaPolicies.map((s: any) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {s.name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${priorityTone[s.priority] || "bg-slate-100"}`}
                      >
                        {s.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {s.response_minutes} min
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {s.resolution_hours} hrs
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {s.working_hours}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {s.holiday_config}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {s.escalation_enabled ? "Enabled" : "Disabled"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${s.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        onClick={() => openSlaModal(s)}
                        className="text-violet-700 text-xs font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteSla(s.id)}
                        className="text-rose-600 text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {!loading && tab === "escalations" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Escalation Management
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Track escalated tickets and manual escalations.
              </p>
            </div>
            <button
              onClick={() => setShowEscalateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
            >
              <ArrowUpRight size={16} /> Escalate Ticket
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  {[
                    "Ticket",
                    "Level",
                    "Escalated To",
                    "Reason",
                    "Date",
                    "Status",
                  ].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {escalations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      No escalations recorded.
                    </td>
                  </tr>
                ) : (
                  escalations.map((e: any) => (
                    <tr key={e.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-violet-700">
                        {e.ticket_code}
                      </td>
                      <td className="px-4 py-3 text-slate-700">L{e.level}</td>
                      <td className="px-4 py-3 text-slate-700">
                        {e.escalated_to}
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-[280px] truncate">
                        {e.reason || "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {fmtDateTime(e.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                          {e.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {!loading && tab === "feedback" && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">
              Employee Feedback & Ratings
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Post-resolution feedback from employees.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                <tr>
                  {[
                    "Ticket",
                    "Employee",
                    "Department",
                    "Assigned To",
                    "Rating",
                    "Satisfaction",
                    "Feedback",
                    "Date",
                  ].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {feedbacks.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      No feedback yet.
                    </td>
                  </tr>
                ) : (
                  feedbacks.map((f: any) => (
                    <tr key={f.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-violet-700">
                        {f.ticket_code}
                      </td>
                      <td className="px-4 py-3 text-slate-800">
                        {f.employee_name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {f.employee_department || "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {f.assigned_to || "-"}
                      </td>
                      <td className="px-4 py-3 text-amber-600 font-semibold">
                        {"★".repeat(Math.max(0, Number(f.rating || 0)))}
                        {"☆".repeat(Math.max(0, 5 - Number(f.rating || 0)))}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {f.satisfaction || "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-[260px] truncate">
                        {f.feedback || "-"}
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {fmtDate(f.feedback_date || f.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {!loading && tab === "reports" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Tickets", value: reports.total ?? 0 },
              {
                label: "Resolved",
                value: reports.resolvedVsPending?.resolved ?? 0,
              },
              {
                label: "Pending",
                value: reports.resolvedVsPending?.pending ?? 0,
              },
              {
                label: "Avg Satisfaction",
                value: `${reports.avgSatisfaction ?? 0}/5`,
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
                Category-wise Tickets
              </h3>
              <div className="space-y-2">
                {Object.entries(reports.byCategory || {}).map(([k, v]: any) => (
                  <div key={k} className="flex justify-between text-sm">
                    <span className="text-slate-700">{k}</span>
                    <span className="font-semibold text-slate-900">{v}</span>
                  </div>
                ))}
                {!Object.keys(reports.byCategory || {}).length && (
                  <p className="text-sm text-slate-400">No data.</p>
                )}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h3 className="text-base font-bold text-slate-900 mb-4">
                Department-wise Tickets
              </h3>
              <div className="space-y-2">
                {Object.entries(reports.byDept || {}).map(([k, v]: any) => (
                  <div key={k} className="flex justify-between text-sm">
                    <span className="text-slate-700">{k}</span>
                    <span className="font-semibold text-slate-900">{v}</span>
                  </div>
                ))}
                {!Object.keys(reports.byDept || {}).length && (
                  <p className="text-sm text-slate-400">No data.</p>
                )}
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Agent Performance Report
              </h3>
              <button
                onClick={() => exportData("helpdesk-report", reports)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download size={15} /> Export Report
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                  <tr>
                    {[
                      "Agent",
                      "Assigned",
                      "Resolved",
                      "Pending",
                      "Avg Rating",
                    ].map((h) => (
                      <th key={h} className="px-4 py-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(reports.agentPerf || []).map((a: any) => (
                    <tr key={a.name}>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {a.name}
                      </td>
                      <td className="px-4 py-3">{a.assigned}</td>
                      <td className="px-4 py-3 text-emerald-700 font-semibold">
                        {a.resolved}
                      </td>
                      <td className="px-4 py-3 text-amber-700 font-semibold">
                        {a.pending}
                      </td>
                      <td className="px-4 py-3">{a.avgRating || "-"}</td>
                    </tr>
                  ))}
                  {!(reports.agentPerf || []).length && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-slate-400"
                      >
                        No agent data.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {!loading && tab === "settings" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 max-w-4xl">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Helpdesk Settings
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure categories, statuses, SLA behavior and notifications.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Ticket ID Prefix
              </span>
              <input
                value={settings.ticketPrefix || ""}
                onChange={(e) =>
                  setSettings((p: any) => ({
                    ...p,
                    ticketPrefix: e.target.value,
                  }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600">
                Working Days
              </span>
              <input
                value={settings.workingDays || ""}
                onChange={(e) =>
                  setSettings((p: any) => ({
                    ...p,
                    workingDays: e.target.value,
                  }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                Ticket Categories (comma separated)
              </span>
              <input
                value={(settings.categories || []).join(", ")}
                onChange={(e) =>
                  setSettings((p: any) => ({
                    ...p,
                    categories: e.target.value
                      .split(",")
                      .map((s: string) => s.trim())
                      .filter(Boolean),
                  }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                Ticket Statuses (comma separated)
              </span>
              <input
                value={(settings.statuses || []).join(", ")}
                onChange={(e) =>
                  setSettings((p: any) => ({
                    ...p,
                    statuses: e.target.value
                      .split(",")
                      .map((s: string) => s.trim())
                      .filter(Boolean),
                  }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                Auto Assignment Rules
              </span>
              <input
                value={settings.autoAssignmentRules || ""}
                onChange={(e) =>
                  setSettings((p: any) => ({
                    ...p,
                    autoAssignmentRules: e.target.value,
                  }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                Escalation Settings
              </span>
              <input
                value={settings.escalationSettings || ""}
                onChange={(e) =>
                  setSettings((p: any) => ({
                    ...p,
                    escalationSettings: e.target.value,
                  }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                Holidays / Notes
              </span>
              <input
                value={settings.holidays || ""}
                onChange={(e) =>
                  setSettings((p: any) => ({ ...p, holidays: e.target.value }))
                }
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={!!settings.emailNotifications}
                onChange={(e) =>
                  setSettings((p: any) => ({
                    ...p,
                    emailNotifications: e.target.checked,
                  }))
                }
              />{" "}
              Email Notifications
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={!!settings.pushNotifications}
                onChange={(e) =>
                  setSettings((p: any) => ({
                    ...p,
                    pushNotifications: e.target.checked,
                  }))
                }
              />{" "}
              Push Notifications
            </label>
          </div>
          <div className="flex justify-end">
            <button
              onClick={saveSettings}
              className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </div>
      )}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Create Ticket
              </h3>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={createTicket}
              className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Employee
                </span>
                <select
                  value={ticketForm.employeeCode}
                  onChange={(e) => onPickEmployee(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="">Select employee</option>
                  {employees.map((emp: any) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name || emp.full_name} ({emp.id})
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Department
                </span>
                <input
                  value={ticketForm.employeeDepartment}
                  onChange={(e) =>
                    setTicketForm((p: any) => ({
                      ...p,
                      employeeDepartment: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Category
                </span>
                <select
                  value={ticketForm.category}
                  onChange={(e) =>
                    setTicketForm((p: any) => ({
                      ...p,
                      category: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {CATEGORY_OPTIONS.map((c) => (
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
                  value={ticketForm.priority}
                  onChange={(e) =>
                    setTicketForm((p: any) => ({
                      ...p,
                      priority: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-slate-600">
                  Subject
                </span>
                <input
                  required
                  value={ticketForm.subject}
                  onChange={(e) =>
                    setTicketForm((p: any) => ({
                      ...p,
                      subject: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  placeholder="Issue title"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-slate-600">
                  Description
                </span>
                <textarea
                  value={ticketForm.description}
                  onChange={(e) =>
                    setTicketForm((p: any) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm min-h-[90px]"
                  placeholder="Detailed description"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-slate-600">
                  Attachment / Screenshot (URL or note)
                </span>
                <input
                  value={ticketForm.attachment}
                  onChange={(e) =>
                    setTicketForm((p: any) => ({
                      ...p,
                      attachment: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  placeholder="https://... or file reference"
                />
              </label>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-4xl shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Ticket Details — {selected.ticket_code}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review, assign, resolve and track conversation.
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                    {[
                      ["Employee Name", selected.employee_name],
                      ["Employee ID", selected.employee_code],
                      ["Email", selected.employee_email || "-"],
                      ["Department", selected.employee_department || "-"],
                      ["Designation", selected.employee_designation || "-"],
                      ["Category", selected.category],
                      ["Priority", selected.priority],
                      ["Status", selected.status],
                      ["Created", fmtDateTime(selected.created_at)],
                      ["Due Date", fmtDate(selected.due_date)],
                      ["Assigned Dept", selected.assigned_dept || "-"],
                      ["Assigned To", selected.assigned_to || "-"],
                    ].map(([k, v]: any) => (
                      <div key={k} className="bg-slate-50 rounded-xl p-3">
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">
                          {k}
                        </div>
                        <div className="text-slate-800 mt-1 break-words">
                          {v || "-"}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4">
                    <div className="text-[11px] font-semibold text-slate-500 uppercase mb-1">
                      Subject
                    </div>
                    <div className="font-semibold text-slate-900">
                      {selected.subject}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 uppercase mt-3 mb-1">
                      Detailed Description
                    </div>
                    <div className="text-sm text-slate-700 whitespace-pre-wrap">
                      {selected.description || "-"}
                    </div>
                    {selected.attachment ? (
                      <div className="mt-3 text-sm">
                        <span className="text-slate-500">Attachment: </span>
                        <a
                          className="text-violet-700 underline break-all"
                          href={selected.attachment}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {selected.attachment}
                        </a>
                      </div>
                    ) : null}
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <MessageSquare size={16} className="text-violet-600" />
                      <h4 className="text-sm font-bold text-slate-900">
                        Employee Conversation / Replies
                      </h4>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto mb-3">
                      {(Array.isArray(selected.comments)
                        ? selected.comments
                        : []
                      ).length === 0 && (
                          <p className="text-sm text-slate-400">
                            No replies yet.
                          </p>
                        )}
                      {(Array.isArray(selected.comments)
                        ? selected.comments
                        : []
                      ).map((c: any, i: number) => (
                        <div key={i} className="rounded-lg bg-slate-50 p-3">
                          <div className="flex justify-between gap-2 text-xs text-slate-500">
                            <span className="font-semibold text-slate-700">
                              {c.sender}{" "}
                              <span className="text-slate-400">({c.role})</span>
                            </span>
                            <span>{fmtDateTime(c.createdAt)}</span>
                          </div>
                          <div className="text-sm text-slate-700 mt-1">
                            {c.text}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Add internal reply / note to conversation..."
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                      <button
                        onClick={async () => {
                          if (!commentText.trim()) return;
                          await updateTicket(selected.id, {
                            newComment: {
                              sender: "Super Admin",
                              role: "Super Admin",
                              text: commentText.trim(),
                            },
                          });
                          setCommentText("");
                        }}
                        className="px-3 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Send size={14} />
                        Send
                      </button>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <h4 className="text-sm font-bold text-slate-900">
                      Assign / Update
                    </h4>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">
                        Status
                      </span>
                      <select
                        value={selected.status}
                        onChange={(e) =>
                          setSelected((p: any) => ({
                            ...p,
                            status: e.target.value,
                          }))
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">
                        Priority
                      </span>
                      <select
                        value={selected.priority}
                        onChange={(e) =>
                          setSelected((p: any) => ({
                            ...p,
                            priority: e.target.value,
                          }))
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        {PRIORITY_OPTIONS.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">
                        Assign Department
                      </span>
                      <select
                        value={selected.assigned_dept || ""}
                        onChange={(e) =>
                          setSelected((p: any) => ({
                            ...p,
                            assigned_dept: e.target.value,
                          }))
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        <option value="">Select department</option>
                        {[
                          ...new Set([
                            ...departments.map(deptName).filter(Boolean),
                            ...CATEGORY_OPTIONS,
                          ]),
                        ].map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">
                        Assign Support Agent
                      </span>
                      <select
                        value={selected.assigned_to || ""}
                        onChange={(e) =>
                          setSelected((p: any) => ({
                            ...p,
                            assigned_to: e.target.value,
                          }))
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        <option value="">Select agent</option>
                        {agents
                          .filter((a: any) => a.status === "Active")
                          .map((a: any) => (
                            <option key={a.id} value={a.name}>
                              {a.name} ({a.department})
                            </option>
                          ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">
                        Due Date
                      </span>
                      <input
                        type="date"
                        value={(selected.due_date || "").slice(0, 10)}
                        onChange={(e) =>
                          setSelected((p: any) => ({
                            ...p,
                            due_date: e.target.value,
                          }))
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">
                        Internal Notes
                      </span>
                      <textarea
                        value={selected.internal_notes || ""}
                        onChange={(e) =>
                          setSelected((p: any) => ({
                            ...p,
                            internal_notes: e.target.value,
                          }))
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm min-h-[70px]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">
                        Resolution Notes
                      </span>
                      <textarea
                        value={selected.resolution_notes || ""}
                        onChange={(e) =>
                          setSelected((p: any) => ({
                            ...p,
                            resolution_notes: e.target.value,
                          }))
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm min-h-[70px]"
                      />
                    </label>
                    <button
                      onClick={() =>
                        updateTicket(
                          selected.id,
                          {
                            status: selected.status,
                            priority: selected.priority,
                            assignedDept: selected.assigned_dept,
                            assignedTo: selected.assigned_to,
                            dueDate: selected.due_date,
                            internalNotes: selected.internal_notes,
                            resolutionNotes: selected.resolution_notes,
                          },
                          "Ticket saved",
                        )
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 cursor-pointer"
                    >
                      Save Changes
                    </button>
                  </div>
                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 space-y-2">
                    <h4 className="text-sm font-bold text-amber-900 flex items-center gap-2">
                      <AlertTriangle size={15} /> Escalation
                    </h4>
                    <p className="text-xs text-amber-800">
                      Current:{" "}
                      {selected.escalated_to
                        ? `${selected.escalated_to} (L${selected.escalation_level || 1})`
                        : "Not escalated"}
                    </p>
                    <div className="flex gap-2">
                      <input
                        placeholder="Escalate to (e.g. IT Manager)"
                        value={selected._escTo || ""}
                        onChange={(e) =>
                          setSelected((p: any) => ({
                            ...p,
                            _escTo: e.target.value,
                          }))
                        }
                        className="flex-1 px-3 py-2 rounded-xl border border-amber-200 text-sm bg-white"
                      />
                      <button
                        onClick={() => {
                          if (!selected._escTo)
                            return toast.error("Enter escalation target");
                          updateTicket(
                            selected.id,
                            {
                              escalatedTo: selected._escTo,
                              escalationReason:
                                selected._escReason ||
                                "Manual escalation by Super Admin",
                            },
                            "Ticket escalated",
                          );
                        }}
                        className="px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Escalate
                      </button>
                    </div>
                    <input
                      placeholder="Escalation reason"
                      value={selected._escReason || ""}
                      onChange={(e) =>
                        setSelected((p: any) => ({
                          ...p,
                          _escReason: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-amber-200 text-sm bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {showAgentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingAgent ? "Edit" : "Add"} Support Agent
              </h3>
              <button
                onClick={() => {
                  setShowAgentModal(false);
                  setEditingAgent(null);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={saveAgent}
              className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Name
                </span>
                <input
                  required
                  value={agentForm.name}
                  onChange={(e) =>
                    setAgentForm((p: any) => ({ ...p, name: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Email
                </span>
                <input
                  value={agentForm.email}
                  onChange={(e) =>
                    setAgentForm((p: any) => ({ ...p, email: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Department
                </span>
                <select
                  required
                  value={agentForm.department}
                  onChange={(e) =>
                    setAgentForm((p: any) => ({
                      ...p,
                      department: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="">Select</option>
                  {[
                    ...new Set([
                      ...departments.map(deptName).filter(Boolean),
                      ...CATEGORY_OPTIONS,
                    ]),
                  ].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Designation
                </span>
                <input
                  value={agentForm.designation}
                  onChange={(e) =>
                    setAgentForm((p: any) => ({
                      ...p,
                      designation: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Availability
                </span>
                <select
                  value={agentForm.availability}
                  onChange={(e) =>
                    setAgentForm((p: any) => ({
                      ...p,
                      availability: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Available</option>
                  <option>Busy</option>
                  <option>On Leave</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Status
                </span>
                <select
                  value={agentForm.status}
                  onChange={(e) =>
                    setAgentForm((p: any) => ({ ...p, status: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAgentModal(false);
                    setEditingAgent(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showSlaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingSla ? "Edit" : "Create"} SLA Policy
              </h3>
              <button
                onClick={() => {
                  setShowSlaModal(false);
                  setEditingSla(null);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form
              onSubmit={saveSla}
              className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-slate-600">
                  Policy Name
                </span>
                <input
                  required
                  value={slaForm.name}
                  onChange={(e) =>
                    setSlaForm((p: any) => ({ ...p, name: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Priority
                </span>
                <select
                  value={slaForm.priority}
                  onChange={(e) =>
                    setSlaForm((p: any) => ({ ...p, priority: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Response Time (minutes)
                </span>
                <input
                  type="number"
                  value={slaForm.responseMinutes}
                  onChange={(e) =>
                    setSlaForm((p: any) => ({
                      ...p,
                      responseMinutes: Number(e.target.value),
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Resolution Target (hours)
                </span>
                <input
                  type="number"
                  value={slaForm.resolutionHours}
                  onChange={(e) =>
                    setSlaForm((p: any) => ({
                      ...p,
                      resolutionHours: Number(e.target.value),
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Working Hours
                </span>
                <input
                  value={slaForm.workingHours}
                  onChange={(e) =>
                    setSlaForm((p: any) => ({
                      ...p,
                      workingHours: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-slate-600">
                  Holiday Configuration
                </span>
                <input
                  value={slaForm.holidayConfig}
                  onChange={(e) =>
                    setSlaForm((p: any) => ({
                      ...p,
                      holidayConfig: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={!!slaForm.escalationEnabled}
                  onChange={(e) =>
                    setSlaForm((p: any) => ({
                      ...p,
                      escalationEnabled: e.target.checked,
                    }))
                  }
                />{" "}
                Escalation Enabled
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Status
                </span>
                <select
                  value={slaForm.status}
                  onChange={(e) =>
                    setSlaForm((p: any) => ({ ...p, status: e.target.value }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSlaModal(false);
                    setEditingSla(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showEscalateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Escalate Ticket
              </h3>
              <button
                onClick={() => setShowEscalateModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={saveEscalation} className="p-5 space-y-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Ticket
                </span>
                <select
                  required
                  value={escalateForm.ticketId}
                  onChange={(e) =>
                    setEscalateForm((p: any) => ({
                      ...p,
                      ticketId: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="">Select ticket</option>
                  {tickets
                    .filter(
                      (t: any) => !["Resolved", "Closed"].includes(t.status),
                    )
                    .map((t: any) => (
                      <option key={t.id} value={t.id}>
                        {t.ticket_code} — {t.subject}
                      </option>
                    ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Escalation Level
                </span>
                <select
                  value={escalateForm.level}
                  onChange={(e) =>
                    setEscalateForm((p: any) => ({
                      ...p,
                      level: Number(e.target.value),
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value={1}>Level 1 (Support Agent)</option>
                  <option value={2}>Level 2 (Manager)</option>
                  <option value={3}>Level 3 (Super Admin)</option>
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Escalated To
                </span>
                <input
                  required
                  value={escalateForm.escalatedTo}
                  onChange={(e) =>
                    setEscalateForm((p: any) => ({
                      ...p,
                      escalatedTo: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  placeholder="Name / role"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">
                  Reason
                </span>
                <textarea
                  value={escalateForm.reason}
                  onChange={(e) =>
                    setEscalateForm((p: any) => ({
                      ...p,
                      reason: e.target.value,
                    }))
                  }
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm min-h-[80px]"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEscalateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold cursor-pointer"
                >
                  Escalate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
