import PageShell from '../components/PageShell';

export default function Assets() {
  return (
    <PageShell
      title="Assets"
      subtitle="Hardware & software asset inventory."
      actionLabel="Add Asset"
      columns={[
        { key: 'code', label: 'Code' },
        { key: 'item', label: 'Asset' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { code: 'AST-101', item: 'MacBook Pro M3', status: 'Assigned' },
      ]}
    />
  );
}

