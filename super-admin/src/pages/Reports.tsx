import PageShell from '../components/PageShell';

export default function Reports() {
  return (
    <PageShell
      title="Reports"
      subtitle="Executive HR, payroll, and project reports."
      actionLabel="Generate Report"
      columns={[
        { key: 'title', label: 'Report' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { title: 'Annual Company Summary 2026', status: 'Ready' },
      ]}
    />
  );
}

