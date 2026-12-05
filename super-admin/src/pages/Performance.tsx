import PageShell from '../components/PageShell';

export default function Performance() {
  return (
    <PageShell
      title="Performance"
      subtitle="Company-wide KPIs and evaluations."
      actionLabel="Start Cycle"
      columns={[
        { key: 'cycle', label: 'Cycle' },
        { key: 'avg', label: 'Avg Rating' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { cycle: 'Q4 2026', avg: '4.3 / 5', status: 'Active' },
      ]}
    />
  );
}

