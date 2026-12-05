import PageShell from '../components/PageShell';

export default function Timesheet() {
  return (
    <PageShell
      title="Timesheet"
      subtitle="Project-wise logged hours."
      actionLabel="Export Timesheet"
      columns={[
        { key: 'emp', label: 'Employee' },
        { key: 'hours', label: 'Hours' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { emp: 'Rahul Sharma', hours: '42h', status: 'Approved' },
      ]}
    />
  );
}

