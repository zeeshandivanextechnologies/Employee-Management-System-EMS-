import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageShell from '../components/PageShell';

export default function SalaryStructure() {
  const [rows, setRows] = useState<Record<string, string>[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const baseUrl =
      (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
      'http://localhost:5000/api/v1';

    fetch(`${baseUrl}/accounts/salary-structures`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load'))))
      .then((data) => {
        if (Array.isArray(data?.data)) {
          setRows(data.data);
        }
      })
      .catch(() => {
        toast.error('Unable to load salary structures from backend');
      });
  }, []);

  return (
    <PageShell
      title="Employee Salary Structure"
      subtitle="Configure Basic, HRA, Conveyance, Special Allowance, PF, and PT."
      actionLabel="Assign Structure"
      columns={[
        { key: 'empId', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'basic', label: 'Basic' },
        { key: 'hra', label: 'HRA' },
        { key: 'gross', label: 'Gross Salary' },
        { key: 'net', label: 'Net Salary' },
      ]}
      rows={rows}
    />
  );
}
