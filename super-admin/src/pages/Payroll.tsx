import PageShell from '../components/PageShell';

export default function Payroll() {
  return (
    <PageShell
      title="Payroll"
      subtitle="Monthly payroll batches and approvals."
      actionLabel="Approve Payroll"
      columns={[
        { key: 'batch', label: 'Batch' },
        { key: 'amount', label: 'Total' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { batch: 'PR-2026-12', amount: 'â‚¹42,85,000', status: 'Verified' },
      ]}
    />
  );
}

