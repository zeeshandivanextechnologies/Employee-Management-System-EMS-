import PageShell from '../components/PageShell';

export default function BranchManagement() {
  return (
    <PageShell
      title="Branch Management"
      subtitle="Head Office, Branch Offices, and Remote Hubs."
      actionLabel="Add Branch"
      columns={[
        { key: 'name', label: 'Branch' },
        { key: 'city', label: 'Location' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { name: 'Head Office', city: 'Bengaluru', status: 'Active' },
        { name: 'West Hub', city: 'Pune', status: 'Active' },
      ]}
    />
  );
}

