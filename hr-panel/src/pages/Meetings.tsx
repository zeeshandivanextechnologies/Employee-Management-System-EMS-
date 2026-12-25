import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Plus,
  Search,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { API_BASE } from "../services/api"
import PageLoader from '../components/PageLoader';

const baseUrl = API_BASE;

interface Attendee {
  employeeId?: number;
  name: string;
  email?: string;
}

interface Meeting {
  id: number;
  meetingCode: string;
  title: string;
  meetingType: string;
  meetingDate: string;
  startTime: string;
  endTime: string;
  meetingLink: string;
  location: string;
  organizerId?: number | null;
  organizerName: string;
  department: string;
  attendees: Attendee[];
  agenda: string;
  momNotes: string;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
}

interface EmployeeOption {
  id: number;
  name: string;
  email: string;
  department?: string;
}

const MEETING_TYPES = [
  'Daily Standup',
  'Sprint Planning',
  '1-on-1',
  'Client Call',
  'All-Hands',
  'Retrospective',
  'Other',
];

const DEPARTMENTS = [
  'All',
  'Engineering',
  'Design',
  'HR',
  'Sales',
  'Marketing',
  'Operations',
  'Finance',
];

const STATUS_BADGE: Record<string, string> = {
  Scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
  'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function Meetings() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [employees, setEmployees] = useState<EmployeeOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    meetingType: '',
    meetingDate: new Date().toISOString().slice(0, 10),
    startTime: '',
    endTime: '',
    meetingLink: '',
    location: '',
    organizerName: '',
    department: '',
    agenda: '',
    momNotes: '',
    status: 'Scheduled' as Meeting['status'],
    selectedEmployeeIds: [] as number[],
  });

  useEffect(() => {
    fetch(`${baseUrl}/account`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.data?.fullName) {
          setForm((prev) => ({ ...prev, organizerName: prev.organizerName || d.data.fullName }));
        }
      })
      .catch(() => { });
  }, []);

  const loadMeetings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}/meetings`);
      const data = await res.json();
      if (data.success) {
        setMeetings(data.data || []);
      } else {
        toast.error(data.message || 'Failed to load meetings');
      }
    } catch {
      toast.error('Unable to load meetings');
    } finally {
      setLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      const res = await fetch(`${baseUrl}/employees`);
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setEmployees(
          data.data.map((e: any) => ({
            id: e.id,
            name: e.fullName || e.name || `${e.firstName || ''} ${e.lastName || ''}`.trim(),
            email: e.email || '',
            department: e.department || '',
          }))
        );
      }
    } catch {
      // Optional employee list
    }
  };

  useEffect(() => {
    loadMeetings();
    loadEmployees();
  }, []);

  const openCreateModal = () => {
    setEditingMeeting(null);
    setForm({
      title: '',
      meetingType: 'Daily Standup',
      meetingDate: new Date().toISOString().slice(0, 10),
      startTime: '10:00',
      endTime: '10:30',
      meetingLink: '',
      location: 'Google Meet',
      organizerName: 'HR / Manager',
      department: 'All',
      agenda: '',
      momNotes: '',
      status: 'Scheduled',
      selectedEmployeeIds: [],
    });
    setModalOpen(true);
  };

  const openEditModal = (m: Meeting) => {
    setEditingMeeting(m);
    setForm({
      title: m.title,
      meetingType: m.meetingType,
      meetingDate: m.meetingDate,
      startTime: m.startTime,
      endTime: m.endTime,
      meetingLink: m.meetingLink,
      location: m.location,
      organizerName: m.organizerName,
      department: m.department,
      agenda: m.agenda,
      momNotes: m.momNotes,
      status: m.status,
      selectedEmployeeIds: (m.attendees || [])
        .map((a) => Number(a.employeeId))
        .filter((id) => !Number.isNaN(id)),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.meetingDate || !form.startTime) {
      toast.error('Title, Date, and Start Time are required');
      return;
    }

    setSaving(true);
    try {
      const attendees = employees
        .filter((emp) => form.selectedEmployeeIds.includes(emp.id))
        .map((emp) => ({
          employeeId: emp.id,
          name: emp.name,
          email: emp.email,
        }));

      const payload = {
        title: form.title.trim(),
        meetingType: form.meetingType,
        meetingDate: form.meetingDate,
        startTime: form.startTime,
        endTime: form.endTime,
        meetingLink: form.meetingLink.trim(),
        location: form.location.trim() || 'Online',
        organizerName: form.organizerName.trim() || 'HR / Manager',
        department: form.department,
        attendees,
        agenda: form.agenda.trim(),
        momNotes: form.momNotes.trim(),
        status: form.status,
      };

      const url = editingMeeting
        ? `${baseUrl}/meetings/${editingMeeting.id}`
        : `${baseUrl}/meetings`;
      const method = editingMeeting ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to save meeting');
      }

      toast.success(editingMeeting ? 'Meeting updated' : 'Meeting scheduled');
      setModalOpen(false);
      loadMeetings();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save meeting');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (meeting: Meeting, newStatus: Meeting['status']) => {
    try {
      const res = await fetch(`${baseUrl}/meetings/${meeting.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setMeetings((prev) =>
        prev.map((m) => (m.id === meeting.id ? { ...m, status: newStatus } : m))
      );
      toast.success(`Marked as ${newStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (meeting: Meeting) => {
    if (!window.confirm(`Delete meeting "${meeting.title}"?`)) return;
    try {
      const res = await fetch(`${baseUrl}/meetings/${meeting.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setMeetings((prev) => prev.filter((m) => m.id !== meeting.id));
      toast.success('Meeting deleted');
    } catch {
      toast.error('Failed to delete meeting');
    }
  };

  const toggleEmployee = (id: number) => {
    setForm((prev) => ({
      ...prev,
      selectedEmployeeIds: prev.selectedEmployeeIds.includes(id)
        ? prev.selectedEmployeeIds.filter((item) => item !== id)
        : [...prev.selectedEmployeeIds, id],
    }));
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return meetings.filter((m) => {
      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      const matchesQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.meetingCode.toLowerCase().includes(q) ||
        m.meetingType.toLowerCase().includes(q) ||
        m.organizerName.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [meetings, search, statusFilter]);

  const today = new Date().toISOString().slice(0, 10);
  const stats = useMemo(() => {
    return {
      total: meetings.length,
      scheduled: meetings.filter((m) => m.status === 'Scheduled').length,
      todayCount: meetings.filter((m) => m.meetingDate === today).length,
      completed: meetings.filter((m) => m.status === 'Completed').length,
    };
  }, [meetings, today]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meetings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Schedule company standups, 1-on-1s, sprint reviews, and manage MoM notes.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 transition-colors shadow-sm cursor-pointer"
        >
          <Plus size={16} />
          Schedule Meeting
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Total Meetings</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Today</p>
          <p className="text-2xl font-bold text-rose-600 mt-1">{stats.todayCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Scheduled</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{stats.scheduled}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <p className="text-xs font-medium text-slate-500">Completed</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{stats.completed}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search meetings, organizer, department..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['All', 'Scheduled', 'In Progress', 'Completed', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${statusFilter === st
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <PageLoader text="Loading meetings..." />
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No meetings found. Click "Schedule Meeting" to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase">
                  <th className="py-3.5 px-4">Meeting</th>
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Department / Attendees</th>
                  <th className="py-3.5 px-4">Location / Link</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{m.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                        <span className="font-mono">{m.meetingCode}</span>
                        <span>•</span>
                        <span>{m.meetingType}</span>
                        <span>•</span>
                        <span>By {m.organizerName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Calendar size={14} className="text-slate-400" />
                        {m.meetingDate}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <Clock size={13} className="text-slate-400" />
                        {m.startTime}
                        {m.endTime ? ` - ${m.endTime}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                        {m.department}
                      </span>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <Users size={12} />
                        {m.attendees && m.attendees.length > 0
                          ? `${m.attendees.length} selected`
                          : 'All Employees'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <Video size={14} className="text-slate-400" />
                        <span>{m.location}</span>
                      </div>
                      {m.meetingLink && (
                        <a
                          href={m.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-rose-600 hover:underline mt-0.5 cursor-pointer"
                        >
                          Join Link <ExternalLink size={11} />
                        </a>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={m.status}
                        onChange={(e) =>
                          handleStatusChange(m, e.target.value as Meeting['status'])
                        }
                        className={`text-xs font-medium px-2.5 py-1 rounded-lg border focus:outline-none ${STATUS_BADGE[m.status] || 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openEditModal(m)}
                          title="Edit / MoM Notes"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-rose-600"
                        >
                          <FileText size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(m)}
                          title="Delete Meeting"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                {editingMeeting ? 'Edit Meeting & MoM' : 'Schedule New Meeting'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Meeting Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Daily Engineering Standup"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Meeting Type
                  </label>
                  <select
                    value={form.meetingType}
                    onChange={(e) => setForm({ ...form, meetingType: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  >
                    {MEETING_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Department
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.meetingDate}
                    onChange={(e) => setForm({ ...form, meetingDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Start Time *
                    </label>
                    <input
                      type="time"
                      required
                      value={form.startTime}
                      onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={form.endTime}
                      onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Location / Platform
                  </label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Google Meet, Zoom, Room 2B..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Organizer Name
                  </label>
                  <input
                    type="text"
                    value={form.organizerName}
                    onChange={(e) => setForm({ ...form, organizerName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Meeting Link (URL)
                  </label>
                  <input
                    type="url"
                    value={form.meetingLink}
                    onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                    placeholder="https://meet.google.com/..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                {employees.length > 0 && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Invite Specific Employees (leave empty for All)
                    </label>
                    <div className="max-h-32 overflow-y-auto border border-slate-200 rounded-xl p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {employees.map((emp) => (
                        <label
                          key={emp.id}
                          className="flex items-center gap-2 text-xs text-slate-700 px-2 py-1 rounded hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={form.selectedEmployeeIds.includes(emp.id)}
                            onChange={() => toggleEmployee(emp.id)}
                            className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                          />
                          <span className="truncate">{emp.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Agenda
                  </label>
                  <textarea
                    rows={2}
                    value={form.agenda}
                    onChange={(e) => setForm({ ...form, agenda: e.target.value })}
                    placeholder="Key discussion points..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                {editingMeeting && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Minutes of Meeting (MoM) / Action Items
                    </label>
                    <textarea
                      rows={3}
                      value={form.momNotes}
                      onChange={(e) => setForm({ ...form, momNotes: e.target.value })}
                      placeholder="Summary of decisions and action items..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  {saving
                    ? 'Saving...'
                    : editingMeeting
                      ? 'Save Changes'
                      : 'Schedule Meeting'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
