import PageShell from '../components/PageShell';

export default function ProjectManagement() {
  return (
    <PageShell
      title="Project Management"
      subtitle="All client and internal projects."
      actionLabel="Add Project"
      columns={[
        { key: 'name', label: 'Project' },
        { key: 'client', label: 'Client' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { name: 'EMS Enterprise', client: 'Internal', status: 'Active' },
      ]}
    />
  );
}

