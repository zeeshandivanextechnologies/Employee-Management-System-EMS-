import PageShell from '../components/PageShell';

export default function DesignationManagement() {
  return (
    <PageShell
      title="Designation Management"
      subtitle="Developer, Senior Developer, Team Lead, and Manager hierarchy."
      actionLabel="Add Designation"
      columns={[
        { key: 'title', label: 'Designation' },
        { key: 'level', label: 'Level' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { title: 'Software Developer', level: 'L1', status: 'Active' },
        { title: 'Project Manager', level: 'L4', status: 'Active' },
      ]}
    />
  );
}

