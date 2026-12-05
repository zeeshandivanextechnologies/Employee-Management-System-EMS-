import PageShell from '../components/PageShell';

export default function Announcements() {
  return (
    <PageShell
      title="Announcements"
      subtitle="Company-wide broadcasts."
      actionLabel="Post Announcement"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { title: 'Annual Townhall on 20 Dec', status: 'Published' },
      ]}
    />
  );
}

