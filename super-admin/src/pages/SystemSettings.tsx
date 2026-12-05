import PageShell from '../components/PageShell';

export default function SystemSettings() {
  return (
    <PageShell
      title="System Settings"
      subtitle="Approval workflows, SMTP, S3 storage, and security settings."
      actionLabel="Update Setting"
      columns={[
        { key: 'setting', label: 'Setting' },
        { key: 'value', label: 'Configuration' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { setting: 'Authentication', value: 'JWT + Refresh Token', status: 'Enabled' },
        { setting: 'File Storage', value: 'S3 Compatible Bucket', status: 'Connected' },
      ]}
    />
  );
}

