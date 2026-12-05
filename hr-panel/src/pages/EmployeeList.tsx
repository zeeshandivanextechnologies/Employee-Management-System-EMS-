import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Plus, Eye, Pencil, Power, Trash2, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

interface ProfileEditReq {
  id: string;
  requestCode: string;
  employeeCode: string;
  employeeName: string;
  fieldName: string;
  currentValue: string;
  requestedValue: string;
  reason: string;
  status: string;
  createdAt: string;
}

interface EmployeeRow {
  empId: string;
  name: string;
  email: string;
  mobile: string;
  dept: string;
  role: string;
  branch: string;
  employeeType: string;
  joiningDate: string;
  status: string;
}

export default function EmployeeList() {
  const navigate = useNavigate();
  const [rows, setRows] = useState<EmployeeRow[]>([]);
  const [editRequests, setEditRequests] = useState<ProfileEditReq[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const baseUrl =
    (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
    'http://localhost:5000/api/v1';

  useEffect(() => {
    fetch(`${baseUrl}/account/profile-edit-requests`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && Array.isArray(res.data)) setEditRequests(res.data);
      })
      .catch(() => { });

    fetch(`${baseUrl}/employees`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to load'))))
      .then((data) => {
        if (Array.isArray(data?.employees)) {
          setRows(
            data.employees.map((e: {
              id: string;
              name: string;
              email?: string;
              department?: string;
              designation?: string;
              joining_date?: string;
              status?: string;
              profile_data?: { mobile?: string; branch?: string; employeeType?: string };
            }) => ({
              empId: e.id,
              name: e.name,
              email: e.email || '—',
              mobile: e.profile_data?.mobile || '—',
              dept: e.department || '—',
              role: e.designation || '—',
              branch: e.profile_data?.branch || '—',
              employeeType: e.profile_data?.employeeType || '—',
              joiningDate: e.joining_date ? String(e.joining_date).slice(0, 10) : '—',
              status: e.status || 'Active',
            }))
          );
        }
      })
      .catch(() => {
        toast.error('Unable to load employees');
      });
  }, [baseUrl]);

  const handleToggleStatus = async (emp: EmployeeRow) => {
    const nextStatus = emp.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch(`${baseUrl}/employees/${emp.empId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setRows((prev) =>
        prev.map((r) => (r.empId === emp.empId ? { ...r, status: nextStatus } : r))
      );
      toast.success(`${emp.name} marked ${nextStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (emp: EmployeeRow) => {
    if (!window.confirm(`Delete employee ${emp.name} (${emp.empId})?`)) return;
    try {
      const res = await fetch(`${baseUrl}/employees/${emp.empId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setRows((prev) => prev.filter((r) => r.empId !== emp.empId));
      toast.success(`${emp.name} deleted`);
    } catch {
      toast.error('Failed to delete employee');
    }
  };

  const filtered = rows.filter((r) =>
    Object.values(r).some((v) => v.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employee List</h1>
          <p className="text-sm text-slate-500 mt-1">Directory of all company employees.</p>
        </div>
        <button
          onClick={() => navigate('/add-employee')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          <Plus size={16} />
          Add Employee
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search employees..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Emp ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Branch</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Joining Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading && rows.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-12 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm font-medium">
                      <Loader2 size={18} className="animate-spin text-rose-600" />
                      Loading employees...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-10 text-center text-slate-400">
                    No employees found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, index) => (
                  <tr key={row.empId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-medium">{index + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.empId}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{row.name}</td>
                    <td className="py-3 px-4 text-slate-600">{row.email}</td>
                    <td className="py-3 px-4 text-slate-600">{row.mobile}</td>
                    <td className="py-3 px-4 text-slate-600">{row.dept}</td>
                    <td className="py-3 px-4 text-slate-600">{row.role}</td>
                    <td className="py-3 px-4 text-slate-600">{row.branch}</td>
                    <td className="py-3 px-4 text-slate-600">{row.employeeType}</td>
                    <td className="py-3 px-4 text-slate-600">{row.joiningDate}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${row.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                          }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/employee-profile/${row.empId}`)}
                          title="View Profile"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => navigate(`/add-employee?edit=${row.empId}`)}
                          title="Edit Employee"
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(row)}
                          title={row.status === 'Active' ? 'Mark Inactive' : 'Mark Active'}
                          className={`p-1.5 rounded-lg cursor-pointer ${row.status === 'Active'
                            ? 'text-emerald-600 hover:bg-emerald-50'
                            : 'text-amber-600 hover:bg-amber-50'
                            }`}
                        >
                          <Power size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(row)}
                          title="Delete Employee"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employee Profile Edit Requests */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Employee Profile Edit Requests</h2>
            <p className="text-xs text-slate-500">Requests submitted by employees from Employee Portal</p>
          </div>
          <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
            {editRequests.length} Requests
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Field</th>
                <th className="py-3 px-4">New Value</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading && editRequests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center">
                    <div className="inline-flex items-center gap-2 text-slate-500 text-sm font-medium">
                      <Loader2 size={18} className="animate-spin text-rose-600" />
                      Loading profile edit requests...
                    </div>
                  </td>
                </tr>
              ) : editRequests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No profile edit requests found.
                  </td>
                </tr>
              ) : (
                editRequests.map((req, idx) => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 font-medium">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{req.requestCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {req.employeeName} <span className="text-xs text-slate-400">({req.employeeCode})</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{req.fieldName}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{req.requestedValue}</td>
                    <td className="py-3 px-4 text-slate-500">{req.createdAt}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${req.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : req.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                          }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {req.status === 'Approved' || req.status === 'Rejected' ? (
                        <span className="text-xs font-medium text-slate-400">Processed</span>
                      ) : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={async () => {
                              const r = await fetch(`${baseUrl}/account/profile-edit-requests/${req.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Approved', hrRemarks: 'Approved by HR' }),
                              });
                              if (r.ok) {
                                setEditRequests((prev) =>
                                  prev.map((x) => (x.id === req.id ? { ...x, status: 'Approved' } : x))
                                );
                                toast.success('Request approved');
                              }
                            }}
                            title="Approve"
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                          >
                            <CheckCircle2 size={15} />
                          </button>
                          <button
                            onClick={async () => {
                              const r = await fetch(`${baseUrl}/account/profile-edit-requests/${req.id}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ status: 'Rejected', hrRemarks: 'Rejected by HR' }),
                              });
                              if (r.ok) {
                                setEditRequests((prev) =>
                                  prev.map((x) => (x.id === req.id ? { ...x, status: 'Rejected' } : x))
                                );
                                toast.success('Request rejected');
                              }
                            }}
                            title="Reject"
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <XCircle size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
