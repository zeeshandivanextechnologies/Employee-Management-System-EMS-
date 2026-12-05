import PageShell from '../components/PageShell';

export default function Meetings() {
  return (
    <PageShell
      title="Meetings"
      subtitle="Executive & team meetings."
      actionLabel="Schedule Meeting"
      columns={[
        { key: 'title', label: 'Meeting' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { title: 'Q4 Executive Review', status: 'Scheduled' },
      ]}
    />
  );
}

