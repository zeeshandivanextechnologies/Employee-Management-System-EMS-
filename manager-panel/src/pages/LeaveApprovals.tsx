import PageShell from '../components/PageShell';

export default function LeaveApprovals() {
  return (
    <PageShell
      title="Leave Approvals"
      subtitle="Approve or reject pending leave requests before HR sync."
      actionLabel="Approve Selected"
      columns={[
        { key: 'reqId', label: 'Req ID' },
        { key: 'name', label: 'Employee' },
        { key: 'reason', label: 'Reason' },
        { key: 'days', label: 'Days' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { reqId: 'LV-204', name: 'Amit Verma', reason: 'Family function', days: '2', status: 'Pending' },
      ]}
    />
  );
}

