import PageShell from '../components/PageShell';

export default function ShiftManagement() {
  return (
    <PageShell
      title="Shift Management"
      subtitle="General, Morning, Evening, and Night shifts."
      actionLabel="Add Shift"
      columns={[
        { key: 'shift', label: 'Shift' },
        { key: 'timing', label: 'Timing' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { shift: 'General', timing: '09:00 AM â€“ 06:00 PM', status: 'Active' },
      ]}
    />
  );
}

