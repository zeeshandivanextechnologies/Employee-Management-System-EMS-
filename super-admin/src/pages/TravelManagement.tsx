import PageShell from '../components/PageShell';

export default function TravelManagement() {
  return (
    <PageShell
      title="Travel Management"
      subtitle="Business trips and travel advances."
      actionLabel="Approve Travel"
      columns={[
        { key: 'id', label: 'Req ID' },
        { key: 'dest', label: 'Destination' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'TRV-12', dest: 'Mumbai Client Office', status: 'Approved' },
      ]}
    />
  );
}

