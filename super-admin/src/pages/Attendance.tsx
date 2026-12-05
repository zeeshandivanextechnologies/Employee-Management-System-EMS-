import PageShell from '../components/PageShell';

export default function Attendance() {
  return (
    <PageShell
      title="Attendance"
      subtitle="Organization-wide daily attendance."
      actionLabel="Export Sheet"
      columns={[
        { key: 'branch', label: 'Branch' },
        { key: 'present', label: 'Present' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { branch: 'Head Office', present: '129 / 142', status: 'Synced' },
      ]}
    />
  );
}

