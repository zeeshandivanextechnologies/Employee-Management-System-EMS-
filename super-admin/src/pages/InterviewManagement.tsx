import PageShell from '../components/PageShell';

export default function InterviewManagement() {
  return (
    <PageShell
      title="Interview Management"
      subtitle="Scheduled technical & HR interviews."
      actionLabel="Schedule Interview"
      columns={[
        { key: 'candidate', label: 'Candidate' },
        { key: 'round', label: 'Round' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { candidate: 'Rohan Mehta', round: 'Technical Round 1', status: 'Scheduled' },
      ]}
    />
  );
}

