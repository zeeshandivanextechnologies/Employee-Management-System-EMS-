import PageShell from '../components/PageShell';

export default function TaskManagement() {
  return (
    <PageShell
      title="Task Management"
      subtitle="Track all sprint tasks, priorities, and deadlines."
      actionLabel="Create Task"
      columns={[
        { key: 'id', label: 'Task ID' },
        { key: 'title', label: 'Title' },
        { key: 'assignee', label: 'Assignee' },
        { key: 'priority', label: 'Priority' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'TSK-312', title: 'Payment Gateway API', assignee: 'Mohit Rao', priority: 'High', status: 'In Review' },
        { id: 'TSK-315', title: 'Responsive Sidebar UI', assignee: 'Rahul Sharma', priority: 'Medium', status: 'Completed' },
      ]}
    />
  );
}

