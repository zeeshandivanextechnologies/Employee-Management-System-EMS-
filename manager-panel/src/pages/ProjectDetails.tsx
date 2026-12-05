import PageShell from '../components/PageShell';

export default function ProjectDetails() {
  return (
    <PageShell
      title="Project Details"
      subtitle="Milestones, sprints, and team allocation."
      actionLabel="Add Milestone"
      columns={[
        { key: 'milestone', label: 'Milestone' },
        { key: 'project', label: 'Project' },
        { key: 'owner', label: 'Owner' },
        { key: 'due', label: 'Due Date' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { milestone: 'Accounts & Manager Panels', project: 'EMS Enterprise', owner: 'Rahul Sharma', due: '10 Dec 2026', status: 'In Progress' },
      ]}
    />
  );
}

