import PageShell from '../components/PageShell';

export default function Training() {
  return (
    <PageShell
      title="Training"
      subtitle="Skill development programs."
      actionLabel="Add Training"
      columns={[
        { key: 'course', label: 'Program' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { course: 'AWS Cloud Fundamentals', status: 'Scheduled' },
      ]}
    />
  );
}

