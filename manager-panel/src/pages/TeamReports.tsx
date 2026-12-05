import PageShell from '../components/PageShell';

export default function TeamReports() {
  return (
    <PageShell
      title="Team Reports"
      subtitle="Sprint velocity, attendance, and task completion analytics."
      actionLabel="Generate Report"
      columns={[
        { key: 'id', label: 'Report ID' },
        { key: 'title', label: 'Report Name' },
        { key: 'period', label: 'Period' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'TR-101', title: 'Sprint 24 Velocity Report', period: 'Nov 2026', status: 'Ready' },
      ]}
    />
  );
}

