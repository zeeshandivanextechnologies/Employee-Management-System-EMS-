import PageShell from '../components/PageShell';

export default function EmployeeManagement() {
  return (
    <PageShell
      title="Employee Management"
      subtitle="Master directory of all 142 employees."
      actionLabel="Add Employee"
      columns={[
        { key: 'id', label: 'Emp ID' },
        { key: 'name', label: 'Name' },
        { key: 'dept', label: 'Department' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'EMP001', name: 'Rahul Sharma', dept: 'Development', status: 'Active' },
      ]}
    />
  );
}

