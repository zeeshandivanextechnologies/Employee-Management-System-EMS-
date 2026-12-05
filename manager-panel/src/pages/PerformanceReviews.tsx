import PageShell from '../components/PageShell';

export default function PerformanceReviews() {
  return (
    <PageShell
      title="Performance Reviews"
      subtitle="Evaluate code quality, deadlines, and team collaboration."
      actionLabel="Add Review"
      columns={[
        { key: 'empId', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'cycle', label: 'Cycle' },
        { key: 'rating', label: 'Rating' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { empId: 'EMP001', name: 'Rahul Sharma', cycle: 'Q4 2026', rating: '4.5 / 5', status: 'Submitted' },
      ]}
    />
  );
}

