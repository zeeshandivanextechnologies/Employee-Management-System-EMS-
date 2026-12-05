import PageShell from '../components/PageShell';

export default function TeamAnnouncements() {
  return (
    <PageShell
      title="Team Announcements"
      subtitle="Post sprint updates, release notes, and team notices."
      actionLabel="Post Announcement"
      columns={[
        { key: 'title', label: 'Announcement' },
        { key: 'date', label: 'Date' },
        { key: 'audience', label: 'Audience' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { title: 'Sprint 24 Demo on Friday 4 PM', date: '03 Dec 2026', audience: 'Engineering', status: 'Published' },
      ]}
    />
  );
}

