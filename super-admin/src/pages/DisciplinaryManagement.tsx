import PageShell from '../components/PageShell';

export default function DisciplinaryManagement() {
  return (
    <PageShell
      title="Disciplinary Management"
      subtitle="Restricted access: policy violations and warnings."
      actionLabel="Log Incident"
      columns={[
        { key: 'id', label: 'Case ID' },
        { key: 'type', label: 'Incident' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'DSC-01', type: 'Late Attendance Warning', status: 'Closed' },
      ]}
    />
  );
}

