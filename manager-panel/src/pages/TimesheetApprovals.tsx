import PageShell from '../components/PageShell';

export default function TimesheetApprovals() {
  return (
    <PageShell
      title="Timesheet Approvals"
      subtitle="Approve or reject weekly project-wise timesheets."
      actionLabel="Approve All"
      columns={[
        { key: 'id', label: 'Timesheet ID' },
        { key: 'name', label: 'Employee' },
        { key: 'week', label: 'Week' },
        { key: 'hours', label: 'Total Hours' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'TS-881', name: 'Mohit Rao', week: 'Week 48', hours: '40h', status: 'Pending' },
        { id: 'TS-882', name: 'Rahul Sharma', week: 'Week 48', hours: '42h', status: 'Approved' },
      ]}
    />
  );
}

