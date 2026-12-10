import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

interface AuditItem {
  id: string;
  action: string;
  actor: string;
  module: string;
  target?: string;
  timestamp: string;
}

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('All');

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const loadLogs = async () => {
    setLoading(true);
    try {
      const [rolesRes, settingsRes] = await Promise.all([
        fetch(`${baseUrl}/super-admin/roles`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
        fetch(`${baseUrl}/super-admin/settings`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
      ]);

      const roleLogs: AuditItem[] = (rolesRes?.auditLogs || []).map((l: any, i: number) => ({
        id: l.id || `role-log-${i}`,
        action: l.action || 'Role Action',
        actor: l.actor || l.performedBy || 'Admin',
        module: l.module || 'roles',
        target: l.target || l.roleName || '',
        timestamp: l.timestamp || l.createdAt || new Date().toISOString(),
      }));

      const settingLogs: AuditItem[] = (settingsRes?.auditLogs || []).map((l: any, i: number) => ({
        id: l.id || `set-log-${i}`,
        action: l.action || 'Settings Update',
        actor: l.actor || 'Super Admin',
        module: l.category || l.module || 'system',
        target: l.details || '',
        timestamp: l.timestamp || l.createdAt || new Date().toISOString(),
      }));

      const merged = [...roleLogs, ...settingLogs].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      setLogs(merged);
    } catch {
      toast.error('Unable to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return logs.filter((l) => {
      const matchSearch =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q) ||
        (l.target || '').toLowerCase().includes(q);
      const matchMod = moduleFilter === 'All' || l.module.toLowerCase() === moduleFilter.toLowerCase();
      return matchSearch && matchMod;
    });
  }, [logs, search, moduleFilter]);

  const exportCsv = () => {
    const header = 'ID,Timestamp,Actor,Module,Action,Target\n';
    const rows = filtered
      .map((l) =>
        [l.id, l.timestamp, `"${l.actor}"`, l.module, `"${l.action}"`, `"${l.target || ''}"`].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Audit Logs...</span>
      </div>
    );
  }

  const roleEvents = logs.filter((l) => l.module.toLowerCase() === 'roles').length;
  const securityEvents = logs.filter((l) => ['security', 'login', 'password'].includes(l.module.toLowerCase())).length;
  const systemEvents = logs.length - roleEvents - securityEvents;

  return (
    <div className="space-y-6 ">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit Logs</h1>
          <p className="text-sm text-slate-500 mt-1">
            Immutable activity trail across roles, security, and system settings
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadLogs}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            Refresh
          </button>
          <button
            onClick={exportCsv}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', val: logs.length },
          { label: 'Role & Access', val: roleEvents },
          { label: 'Security & Auth', val: securityEvents },
          { label: 'System Updates', val: systemEvents },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 shadow-sm">
        <input
          type="text"
          placeholder="Search actor, action or target..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
        />
        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
        >
          <option value="All">All Modules</option>
          <option value="roles">Roles</option>
          <option value="security">Security</option>
          <option value="system">System</option>
          <option value="login">Login</option>
        </select>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3">Timestamp</th>
              <th className="p-3">Actor</th>
              <th className="p-3">Module</th>
              <th className="p-3">Action</th>
              <th className="p-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-slate-500">
                  No audit logs found.
                </td>
              </tr>
            ) : (
              filtered.map((l) => (
                <tr key={l.id} className="border-b border-slate-100">
                  <td className="p-3 text-xs text-slate-500 whitespace-nowrap">
                    {new Date(l.timestamp).toLocaleString()}
                  </td>
                  <td className="p-3 font-semibold text-slate-900">{l.actor}</td>
                  <td className="p-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                      {l.module}
                    </span>
                  </td>
                  <td className="p-3 text-slate-800">{l.action}</td>
                  <td className="p-3 text-xs text-slate-500">{l.target || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
