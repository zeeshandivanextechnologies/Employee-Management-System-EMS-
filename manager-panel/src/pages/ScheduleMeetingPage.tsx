import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

interface EmployeeItem {
  id: string;
  name: string;
  department: string;
}

interface SquadItem {
  id: string;
  name: string;
  department: string;
  members: Array<{ employeeId: string; employeeName: string }>;
}

const initialForm = {
  title: '',
  description: '',
  meetingDate: new Date().toISOString().slice(0, 10),
  startTime: '10:00',
  endTime: '11:00',
  meetingType: 'Online' as 'Online' | 'Offline',
  squadId: '',
  location: 'Google Meet / Zoom',
  meetingLink: '',
  agenda: '',
  status: 'Scheduled',
};

export default function ScheduleMeetingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  const [form, setForm] = useState(initialForm);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [squads, setSquads] = useState<SquadItem[]>([]);
  const [selectedEmpIds, setSelectedEmpIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch(`${baseUrl}/employees`, { headers }),
      fetch(`${baseUrl}/squads`, { headers }),
      id ? fetch(`${baseUrl}/meetings`, { headers }) : Promise.resolve(null),
    ])
      .then(async ([eRes, sRes, mRes]) => {
        if (eRes.ok) {
          const ed = await eRes.json();
          setEmployees(ed.employees || []);
        }
        if (sRes.ok) {
          const sd = await sRes.json();
          setSquads(sd.squads || []);
        }
        if (mRes && mRes.ok) {
          const md = await mRes.json();
          const list = md.data || md.meetings || [];
          const found = list.find((m: any) => String(m.id) === String(id));
          if (found) {
            setForm({
              title: found.title || '',
              description: found.momNotes || '',
              meetingDate: found.meetingDate || initialForm.meetingDate,
              startTime: found.startTime || '10:00',
              endTime: found.endTime || '11:00',
              meetingType: found.meetingType === 'Offline' ? 'Offline' : 'Online',
              squadId: '',
              location: found.location || 'Online',
              meetingLink: found.meetingLink || '',
              agenda: found.agenda || '',
              status: found.status || 'Scheduled',
            });
            if (Array.isArray(found.attendees)) {
              setSelectedEmpIds(found.attendees.map((a: any) => a.id || a.employeeId || a));
            }
          }
        }
      })
      .catch(() => toast.error('Failed to load meeting form data'))
      .finally(() => setLoading(false));
  }, [id, baseUrl]);

  const handleSquadChange = (squadId: string) => {
    setForm((p) => ({ ...p, squadId }));
    const sq = squads.find((s) => s.id === squadId);
    if (sq) {
      setSelectedEmpIds(sq.members.map((m) => m.employeeId));
    }
  };

  const toggleEmp = (empId: string) => {
    setSelectedEmpIds((p) => (p.includes(empId) ? p.filter((x) => x !== empId) : [...p, empId]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.meetingDate || !form.startTime) {
      toast.error('Meeting Title, Date, and Start Time are required');
      return;
    }
    const attendees = employees
      .filter((emp) => selectedEmpIds.includes(emp.id))
      .map((emp) => ({ id: emp.id, name: emp.name }));

    const token = localStorage.getItem('ems_token');
    const url = id ? `${baseUrl}/meetings/${id}` : `${baseUrl}/meetings`;
    const method = id ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: form.title.trim(),
          meetingType: form.meetingType,
          meetingDate: form.meetingDate,
          startTime: form.startTime,
          endTime: form.endTime,
          meetingLink: form.meetingLink,
          location: form.location,
          agenda: form.agenda,
          momNotes: form.description,
          attendees,
          status: form.status,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d?.error || d?.message || 'Failed to save meeting');
        return;
      }
      toast.success(id ? 'Meeting updated' : 'Meeting scheduled');
      navigate('/meetings');
    } catch {
      toast.error('Unable to reach backend server');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading meeting details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6w-full pb-10">
      <div className="flex items-center gap-3 mb-3">
        <button
          type="button"
          onClick={() => navigate('/meetings')}
          className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{id ? 'Edit Meeting' : 'Schedule Meeting'}</h1>
          <p className="text-sm text-slate-500">Create a team meeting, select squad or participants, and share the agenda.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 text-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Meeting Title *</label>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Weekly Team Meeting" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Meeting Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Meeting Date *</label>
            <input type="date" value={form.meetingDate} onChange={(e) => setForm({ ...form, meetingDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Meeting Type</label>
            <select value={form.meetingType} onChange={(e) => setForm({ ...form, meetingType: e.target.value as 'Online' | 'Offline' })} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Start Time *</label>
            <input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">End Time</label>
            <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Meeting Location</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Conference Room / Online" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Meeting Link (Google Meet / Zoom)</label>
            <input value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} placeholder="https://meet.google.com/..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Select Squad (Optional)</label>
            <select value={form.squadId} onChange={(e) => handleSquadChange(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200">
              <option value="">-- Select Squad to Auto-Select Members --</option>
              {squads.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Select Employees ({selectedEmpIds.length} selected)</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-44 overflow-y-auto p-2 border border-slate-200 rounded-xl">
              {employees.map((emp) => (
                <label key={emp.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <input type="checkbox" checked={selectedEmpIds.includes(emp.id)} onChange={() => toggleEmp(emp.id)} className="accent-indigo-600" />
                  <span className="text-xs font-medium text-slate-800 truncate">{emp.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Agenda</label>
            <textarea rows={2} value={form.agenda} onChange={(e) => setForm({ ...form, agenda: e.target.value })} placeholder="Discuss project progress and pending tasks..." className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          </div>
        </div>

        <div className="flex justify-between pt-4 border-t border-slate-100">
          <button type="button" onClick={() => { setForm(initialForm); setSelectedEmpIds([]); }} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
            Reset
          </button>
          <div className="flex gap-2">
            <button type="button" onClick={() => navigate('/meetings')} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer">
              {id ? 'Update Meeting' : 'Schedule Meeting'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
