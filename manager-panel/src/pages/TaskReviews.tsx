import PageShell from '../components/PageShell';

export default function TaskReviews() {
  return (
    <PageShell
      title="Task Reviews"
      subtitle="Review submitted code, PRs, and QA sign-offs."
      actionLabel="Approve Review"
      columns={[
        { key: 'id', label: 'Task ID' },
        { key: 'title', label: 'Submission' },
        { key: 'by', label: 'Submitted By' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'TSK-312', title: 'Payment Gateway API', by: 'Mohit Rao', status: 'In Review' },
      ]}
    />
  );
}

