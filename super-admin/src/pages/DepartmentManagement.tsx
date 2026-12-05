import PageShell from '../components/PageShell';

export default function DepartmentManagement() {
  return (
    <PageShell
      title="Department Management"
      subtitle="Engineering, Design, QA, HR, Sales, and Finance departments."
      actionLabel="Add Department"
      columns={[
        { key: 'dept', label: 'Department' },
        { key: 'head', label: 'Department Head' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { dept: 'Software Development', head: 'CTO', status: 'Active' },
        { dept: 'Human Resources', head: 'HR Manager', status: 'Active' },
      ]}
    />
  );
}

