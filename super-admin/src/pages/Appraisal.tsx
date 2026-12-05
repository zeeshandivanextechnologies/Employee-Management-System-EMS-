import PageShell from '../components/PageShell';

export default function Appraisal() {
  return (
    <PageShell
      title="Appraisal"
      subtitle="Salary increments and promotions."
      actionLabel="Approve Increment"
      columns={[
        { key: 'emp', label: 'Employee' },
        { key: 'inc', label: 'Increment' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { emp: 'Rahul Sharma', inc: '15%', status: 'Approved' },
      ]}
    />
  );
}

