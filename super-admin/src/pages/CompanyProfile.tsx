import PageShell from '../components/PageShell';

export default function CompanyProfile() {
  return (
    <PageShell
      title="Company Profile"
      subtitle="Company name, logo, address, GSTIN, and contact details."
      actionLabel="Edit Company"
      columns={[
        { key: 'field', label: 'Field' },
        { key: 'value', label: 'Value' },
        { key: 'status', label: 'Status' },
      ]}
      rows={[
        { field: 'Company Name', value: 'EMS Tech Pvt. Ltd.', status: 'Verified' },
        { field: 'GSTIN', value: '27AABCU9603R1ZM', status: 'Verified' },
      ]}
    />
  );
}

