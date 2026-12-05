import PageShell from '../components/PageShell';

export default function AuditLogs() {
  return (
    <PageShell
      title="Audit Logs"
      subtitle="Immutable security & activity trail across all 5 panels."
      actionLabel="Export Logs"
      columns={[
        { key: 'time', label: 'Timestamp' },
        { key: 'actor', label: 'User' },
        { key: 'action', label: 'Action' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { time: '03 Dec, 12:40 PM', actor: 'Accounts Manager', action: 'Verified Payroll PR-2026-12', status: 'Logged' },
        { time: '03 Dec, 11:15 AM', actor: 'HR Manager', action: 'Created Employee EMP142', status: 'Logged' },
      ]}
    />
  );
}

