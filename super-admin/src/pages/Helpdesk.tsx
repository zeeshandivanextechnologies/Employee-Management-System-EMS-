import PageShell from '../components/PageShell';

export default function Helpdesk() {
  return (
    <PageShell
      title="Helpdesk"
      subtitle="HR & IT support tickets."
      actionLabel="Create Ticket"
      columns={[
        { key: 'id', label: 'Ticket ID' },
        { key: 'subject', label: 'Subject' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { id: 'TKT-401', subject: 'VPN Access Request', status: 'Open' },
      ]}
    />
  );
}

