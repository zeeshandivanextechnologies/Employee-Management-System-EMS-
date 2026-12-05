import PageShell from '../components/PageShell';

export default function Documents() {
  return (
    <PageShell
      title="Documents"
      subtitle="Company policies, NDAs, and employee records."
      actionLabel="Upload Policy"
      columns={[
        { key: 'doc', label: 'Document' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { doc: 'IT Security Policy 2026', status: 'Published' },
      ]}
    />
  );
}

