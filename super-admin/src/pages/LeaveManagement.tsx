import PageShell from '../components/PageShell';

export default function LeaveManagement() {
  return (
    <PageShell
      title="Leave Management"
      subtitle="Company-wide leave requests and balances."
      actionLabel="Approve Leave"
      columns={[
        { key: 'name', label: 'Employee' },
        { key: 'type', label: 'Type' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { name: 'Amit Verma', type: 'Casual Leave', status: 'Pending' },
      ]}
    />
  );
}

