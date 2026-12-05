import PageShell from '../components/PageShell';

export default function TeamAttendance() {
  return (
    <PageShell
      title="Team Attendance"
      subtitle="Daily check-in, check-out, and work-from-home status."
      actionLabel="Mark Attendance"
      columns={[
        { key: 'name', label: 'Employee' },
        { key: 'checkIn', label: 'Check In' },
        { key: 'checkOut', label: 'Check Out' },
        { key: 'hours', label: 'Hours' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { name: 'Rahul Sharma', checkIn: '09:05 AM', checkOut: '06:15 PM', hours: '9h 10m', status: 'Present' },
        { name: 'Amit Verma', checkIn: '09:30 AM', checkOut: '-', hours: 'Active', status: 'WFH' },
      ]}
    />
  );
}

