import PageShell from '../components/PageShell';

export default function HolidayManagement() {
  return (
    <PageShell
      title="Holiday Management"
      subtitle="Annual company holiday calendar."
      actionLabel="Add Holiday"
      columns={[
        { key: 'date', label: 'Date' },
        { key: 'name', label: 'Holiday' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { date: '25 Dec 2026', name: 'Christmas', status: 'Published' },
      ]}
    />
  );
}

