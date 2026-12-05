import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import PageShell from '../components/PageShell';

export default function PayrollRegister() {
  const [rows, setRows] = useState<Record<string, string>[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const baseUrl =
      (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
      'http://localhost:5000/api/v1';

    fetch(`${baseUrl}/payroll`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load register'))))
      .then((data) => {
        if (Array.isArray(data?.data)) {
          setRows(data.data);
        }
      })
      .catch(() => {
        toast.error('Unable to load payroll register from backend');
      });
  }, []);

  return (
    <PageShell
      title="Payroll Register"
      subtitle="Complete monthly payroll register for audit and bank transfer."
      actionLabel="Download Register"
      columns={[
        { key: 'empId', label: 'Emp ID' },
        { key: 'name', label: 'Employee' },
        { key: 'dept', label: 'Department' },
        { key: 'gross', label: 'Gross' },
        { key: 'pf', label: 'PF / PT' },
        { key: 'net', label: 'Net Paid' },
      ]}
      rows={rows}
    />
  );
}
