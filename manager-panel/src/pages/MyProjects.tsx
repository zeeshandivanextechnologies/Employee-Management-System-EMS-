import PageShell from '../components/PageShell';

export default function MyProjects() {
  return (
    <PageShell
      title="My Projects"
      subtitle="Active client projects, deadlines, and sprint progress."
      actionLabel="Create Project"
      columns={[
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Project Name' },
        { key: 'client', label: 'Client' },
        { key: 'deadline', label: 'Deadline' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { code: 'PRJ-01', name: 'EMS Enterprise', client: 'Internal', deadline: '30 Jan 2027', status: 'In Progress' },
        { code: 'PRJ-02', name: 'FinTech CRM', client: 'Apex Corp', deadline: '15 Feb 2027', status: 'In Progress' },
      ]}
    />
  );
}

