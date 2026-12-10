import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

type DetailTab = 'overview' | 'resignation' | 'it_assets' | 'clearance' | 'fnf';

export default function ExitManagement() {
  const [resignations, setResignations] = useState<any[]>([]);
  const [clearances, setClearances] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<any>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>('overview');

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [resR, clrR, empR] = await Promise.all([
        fetch(`${baseUrl}/resignations`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
        fetch(`${baseUrl}/exit-clearances`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
        fetch(`${baseUrl}/employees`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
      ]);
      setResignations(resR?.data || resR?.resignations || []);
      setClearances(clrR?.data || clrR?.clearances || []);
      setEmployees(empR?.data || empR?.employees || []);
    } catch {
      toast.error('Unable to load exit records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return resignations.filter((r) => {
      const name = (r.employeeName || r.employeeCode || '').toLowerCase();
      const reason = (r.reason || '').toLowerCase();
      const matchSearch = !q || name.includes(q) || reason.includes(q);
      const matchStatus = statusFilter === 'All' || (r.status || 'Pending') === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [resignations, search, statusFilter]);

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/resignations/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Exit marked as ${status}`);
      setSelected((prev: any) => (prev ? { ...prev, status } : null));
      await loadAll();
    } catch {
      toast.error('Failed to update exit status');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Exit Management...</span>
      </div>
    );
  }

  const pendingCount = resignations.filter((r) => (r.status || 'Pending') === 'Pending').length;
  const approvedCount = resignations.filter((r) => r.status === 'Approved').length;
  const completedCount = resignations.filter((r) => r.status === 'Completed' || r.status === 'Exited').length;

  const selectedEmp = selected
    ? employees.find((e) => (e.id || e.employee_code) === selected.employeeCode)
    : null;

  return (
    <div className=" space-y-6 ">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Exit Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Resignation requests, IT &amp; asset clearances, F&amp;F settlement &amp; exit history
          </p>
        </div>
        {selected ? (
          <button
            onClick={() => setSelected(null)}
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            ← Back to Exit List
          </button>
        ) : null}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Exit Requests', val: resignations.length },
          { label: 'Pending Approval', val: pendingCount },
          { label: 'Notice Period / Approved', val: approvedCount },
          { label: 'Completed Exits', val: completedCount },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {!selected ? (
        <>
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 shadow-sm">
            <input
              type="text"
              placeholder="Search employee or resignation reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3">SR. No.</th>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3">Last Working Day</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-500">
                      No exit requests found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r, i) => (
                    <tr key={r.id || i} className="border-b border-slate-100">
                      <td className="p-3 text-slate-600">{i + 1}</td>
                      <td className="p-3 font-semibold text-slate-900">
                        {r.employeeName || r.employeeCode || 'Employee'}
                      </td>
                      <td className="p-3 text-slate-600">{r.reason || '—'}</td>
                      <td className="p-3">{r.lastWorkingDay || '—'}</td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                          {r.status || 'Pending'}
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => {
                            setSelected(r);
                            setDetailTab('overview');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          View Exit
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {/* View Exit Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'resignation', label: 'Resignation & Approvals' },
              { id: 'it_assets', label: 'Assets & IT Clearance' },
              { id: 'clearance', label: 'Department Clearance' },
              { id: 'fnf', label: 'F&F & Documents' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setDetailTab(t.id as DetailTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${detailTab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
                  }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
            {detailTab === 'overview' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>Employee: <span className="font-semibold">{selectedEmp?.name || selected.employeeName || selected.employeeCode}</span></div>
                <div>Department: <span className="font-semibold">{selectedEmp?.department || '—'}</span></div>
                <div>Designation: <span className="font-semibold">{selectedEmp?.designation || '—'}</span></div>
                <div>Last Working Day: <span className="font-semibold">{selected.lastWorkingDay || '—'}</span></div>
                <div>Exit Status: <span className="font-semibold text-indigo-600">{selected.status || 'Pending'}</span></div>
              </div>
            )}

            {detailTab === 'resignation' && (
              <div className="space-y-4 text-sm">
                <div>Reason: <span className="font-semibold">{selected.reason || '—'}</span></div>
                <div>Remarks: <span className="text-slate-600">{selected.remarks || '—'}</span></div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => handleStatusUpdate(selected.id, 'Approved')}
                    className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Approve Exit
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(selected.id, 'Completed')}
                    className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Close Exit
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(selected.id, 'Rejected')}
                    className="px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}

            {(detailTab === 'it_assets' || detailTab === 'clearance') && (
              <div className="space-y-2 text-sm">
                {clearances.length === 0 ? (
                  <p className="text-slate-500">No clearance items recorded.</p>
                ) : (
                  clearances.map((c, idx) => (
                    <div key={c.id || idx} className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="font-medium">{c.label || c.title || c.department || 'Clearance'}</span>
                      <span className="text-xs font-semibold text-indigo-600">{c.status || 'Pending'}</span>
                    </div>
                  ))
                )}
              </div>
            )}

            {detailTab === 'fnf' && (
              <div className="text-sm text-slate-600 space-y-2">
                <p>Full &amp; Final Settlement Status: <span className="font-semibold text-slate-900">{selected.status === 'Completed' ? 'Processed' : 'Pending Clearance'}</span></p>
                <p>Exit Documents: Relieving Letter, Experience Letter, and F&amp;F Statement are unlocked upon final exit closure.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
