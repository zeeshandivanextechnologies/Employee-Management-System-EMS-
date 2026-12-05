import PageShell from '../components/PageShell';

export default function AssignTasks() {
  return (
    <PageShell
      title="Assign Tasks"
      subtitle="Assign new tasks to developers, designers, and QA."
      actionLabel="Assign Task"
      columns={[
        { key: 'id', label: 'Task ID' },
        { key: 'title', label: 'Task' },
        { key: 'assignee', label: 'Assigned To' },
        { key: 'hours', label: 'Est. Hours' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'TSK-320', title: 'Unit Tests for Payroll', assignee: 'Karan Patel', hours: '6h', status: 'Assigned' },
      ]}
    />
  );
}

