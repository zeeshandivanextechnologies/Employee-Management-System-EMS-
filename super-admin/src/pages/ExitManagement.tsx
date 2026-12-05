import PageShell from '../components/PageShell';

export default function ExitManagement() {
  return (
    <PageShell
      title="Exit Management"
      subtitle="Resignations, clearances, and F&F."
      actionLabel="View Exits"
      columns={[
        { key: 'emp', label: 'Employee' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { emp: 'Amit Verma', status: 'In Progress' },
      ]}
    />
  );
}

