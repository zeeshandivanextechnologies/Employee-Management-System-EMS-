import { useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

type TabId = 'list' | 'schedule' | 'mom' | 'reports';

export default function Meetings() {
  const [tab, setTab] = useState<TabId>('list');
  const [meetings, setMeetings] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Schedule form
  const [title, setTitle] = useState('');
  const [meetingType, setMeetingType] = useState('Team Meeting');
  const [department, setDepartment] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [location, setLocation] = useState('Google Meet');
  const [organizerName, setOrganizerName] = useState('');
  const [agenda, setAgenda] = useState('');

  // MOM / Action Item
  const [selectedMeetingId, setSelectedMeetingId] = useState('');
  const [momNotes, setMomNotes] = useState('');
  const [actionTitle, setActionTitle] = useState('');
  const [actionAssignee, setActionAssignee] = useState('');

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
      const [mR, dR, eR] = await Promise.all([
        fetch(`${baseUrl}/meetings`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
        fetch(`${baseUrl}/super-admin/departments`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
        fetch(`${baseUrl}/employees`, { headers: getHeaders() }).then((r) => r.json()).catch(() => ({})),
      ]);
      const mList = mR?.data || mR?.meetings || [];
      setMeetings(mList);
      if (!selectedMeetingId && mList.length) setSelectedMeetingId(String(mList[0].id));
      setDepartments(dR?.data || dR?.departments || []);
      setEmployees(eR?.data || eR?.employees || []);
    } catch {
      toast.error('Unable to load meetings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const res = await fetch(`${baseUrl}/meetings`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          title: title.trim(),
          meetingType,
          department,
          date,
          startTime,
          endTime,
          location,
          organizerName: organizerName || 'Super Admin',
          agenda: agenda.trim(),
          status: 'Scheduled',
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('Meeting scheduled');
      setTitle('');
      setAgenda('');
      await loadAll();
      setTab('list');
    } catch {
      toast.error('Failed to schedule meeting');
    }
  };

  const handleStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`${baseUrl}/meetings/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Meeting marked as ${status}`);
      await loadAll();
    } catch {
      toast.error('Failed to update meeting status');
    }
  };

  const handleCreateActionItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionTitle.trim()) return;
    try {
      const res = await fetch(`${baseUrl}/tasks`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          title: actionTitle.trim(),
          projectName: 'Meeting Action Item',
          assignedToId: actionAssignee || 'GENERAL',
          assignedToName: actionAssignee || 'General',
          progressNote: momNotes.trim(),
          priority: 'Medium',
          status: 'Pending',
        }),
      });
      if (!res.ok) throw new Error();
      toast.success('MOM & Action Item saved');
      setActionTitle('');
      setMomNotes('');
    } catch {
      toast.error('Failed to save action item');
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return meetings.filter((m) => {
      const matchSearch =
        !q ||
        (m.title || '').toLowerCase().includes(q) ||
        (m.organizerName || '').toLowerCase().includes(q) ||
        (m.location || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || (m.status || 'Scheduled') === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [meetings, search, statusFilter]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        <span className="text-sm font-medium">Loading Meetings...</span>
      </div>
    );
  }

  const upcomingCount = meetings.filter((m) => ['Scheduled', 'In Progress'].includes(m.status || 'Scheduled')).length;
  const completedCount = meetings.filter((m) => m.status === 'Completed').length;
  const cancelledCount = meetings.filter((m) => m.status === 'Cancelled').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meetings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Schedule meetings, track participants, MOM &amp; action items
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'list', label: 'All Meetings' },
            { id: 'schedule', label: '+ Schedule Meeting' },
            { id: 'mom', label: 'MOM & Action Items' },
            { id: 'reports', label: 'Reports' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as TabId)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition ${tab === t.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Meetings', val: meetings.length },
          { label: 'Upcoming', val: upcomingCount },
          { label: 'Completed', val: completedCount },
          { label: 'Cancelled', val: cancelledCount },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="text-xs font-semibold text-slate-500">{c.label}</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
          </div>
        ))}
      </div>

      {tab === 'list' && (
        <>
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 shadow-sm">
            <input
              type="text"
              placeholder="Search meeting title, organizer or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="p-3">SR. No.</th>
                  <th className="p-3">Title</th>
                  <th className="p-3">Organizer</th>
                  <th className="p-3">Date &amp; Time</th>
                  <th className="p-3">Location / Link</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500">
                      No meetings found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((m, i) => (
                    <tr key={m.id || i} className="border-b border-slate-100">
                      <td className="p-3 text-slate-600">{i + 1}</td>
                      <td className="p-3 font-semibold text-slate-900">{m.title}</td>
                      <td className="p-3">{m.organizerName || '—'}</td>
                      <td className="p-3  text-slate-600">
                        {[
                          m.date
                            ? new Date(m.date).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                            : null,
                          m.startTime ? `${m.startTime}${m.endTime ? ` - ${m.endTime}` : ''}` : null,
                        ]
                          .filter(Boolean)
                          .join(' • ') || '—'}
                      </td>
                      <td className="p-3">{m.location || '—'}</td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800">
                          {m.status || 'Scheduled'}
                        </span>
                      </td>
                      <td className="p-3 flex gap-1.5">
                        {m.status !== 'Completed' && (
                          <button
                            onClick={() => handleStatus(m.id, 'Completed')}
                            className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer"
                          >
                            Complete
                          </button>
                        )}
                        {m.status !== 'Cancelled' && (
                          <button
                            onClick={() => handleStatus(m.id, 'Cancelled')}
                            className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'schedule' && (
        <form
          onSubmit={handleSchedule}
          className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900">Schedule New Meeting</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Meeting Title *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <select
              value={meetingType}
              onChange={(e) => setMeetingType(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            >
              <option>Team Meeting</option>
              <option>Project Meeting</option>
              <option>HR Meeting</option>
              <option>Management Meeting</option>
              <option>Performance Review Meeting</option>
              <option>Client Meeting</option>
            </select>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            >
              <option value="">All Departments</option>
              {departments.map((d: any, i: number) => (
                <option key={d.id || i} value={d.name || d.departmentName}>
                  {d.name || d.departmentName}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Organizer Name"
              value={organizerName}
              onChange={(e) => setOrganizerName(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Location / Meet Link"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Meeting Agenda..."
            value={agenda}
            onChange={(e) => setAgenda(e.target.value)}
            className="w-full border border-slate-200 rounded-xl p-3 text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
          >
            Schedule Meeting
          </button>
        </form>
      )}

      {tab === 'mom' && (
        <form
          onSubmit={handleCreateActionItem}
          className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900">Minutes of Meeting (MOM) &amp; Follow-ups</h2>
          <select
            value={selectedMeetingId}
            onChange={(e) => setSelectedMeetingId(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
          >
            {meetings.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title} ({m.date || 'Scheduled'})
              </option>
            ))}
          </select>
          <textarea
            rows={3}
            placeholder="MOM Summary & Decisions Taken..."
            value={momNotes}
            onChange={(e) => setMomNotes(e.target.value)}
            className="w-full border border-slate-200 rounded-xl p-3 text-sm"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Action Item Task Title *"
              value={actionTitle}
              onChange={(e) => setActionTitle(e.target.value)}
              required
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            />
            <select
              value={actionAssignee}
              onChange={(e) => setActionAssignee(e.target.value)}
              className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
            >
              <option value="">Assign To Employee...</option>
              {employees.map((e) => {
                const name = e.name || e.full_name || 'Employee';
                return (
                  <option key={e.id || name} value={name}>
                    {name}
                  </option>
                );
              })}
            </select>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
          >
            Save MOM &amp; Assign Action Item
          </button>
        </form>
      )}

      {tab === 'reports' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3 shadow-sm">
          <h2 className="font-bold text-slate-900">Meetings Summary Report</h2>
          <p className="text-sm text-slate-600">
            Total: <span className="font-bold">{meetings.length}</span> • Upcoming:{' '}
            <span className="font-bold text-indigo-600">{upcomingCount}</span> • Completed:{' '}
            <span className="font-bold text-emerald-600">{completedCount}</span> • Cancelled:{' '}
            <span className="font-bold text-rose-600">{cancelledCount}</span>
          </p>
        </div>
      )}
    </div>
  );
}
