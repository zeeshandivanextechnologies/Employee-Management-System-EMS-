import PageShell from '../components/PageShell';

export default function ExpenseManagement() {
  return (
    <PageShell
      title="Expense Management"
      subtitle="Employee expense claims and reimbursements."
      actionLabel="Review Claims"
      columns={[
        { key: 'id', label: 'Ref' },
        { key: 'amount', label: 'Amount' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'EXP-1042', amount: 'â‚¹14,800', status: 'Pending' },
      ]}
    />
  );
}

