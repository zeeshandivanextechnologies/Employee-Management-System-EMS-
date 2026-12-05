import PageShell from '../components/PageShell';

export default function TeamLeaveRequests() {
  return (
    <PageShell
      title="Team Leave Requests"
      subtitle="View all upcoming and past leave requests from your team."
      actionLabel="Log Leave"
      columns={[
        { key: 'reqId', label: 'Req ID' },
        { key: 'name', label: 'Employee' },
        { key: 'type', label: 'Leave Type' },
        { key: 'dates', label: 'Dates' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { reqId: 'LV-204', name: 'Amit Verma', type: 'Casual Leave', dates: '05â€“06 Dec', status: 'Pending' },
        { reqId: 'LV-198', name: 'Karan Patel', type: 'Sick Leave', dates: '01 Dec', status: 'Approved' },
      ]}
    />
  );
}

