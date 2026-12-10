import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const DEFAULT_SLIDES = [
  {
    badge: 'ATTENDANCE & SHIFTS',
    icon: 'time-outline',
    accent: '#3B82F6',
    title: 'Smart Attendance\n& Shift Roster',
    desc: 'Mark daily check-in/out in one tap, monitor working hours, and stay synced with your shift schedule.',
    highlights: ['1-Tap Punch', 'Live Hours', 'Shift Roster'],
  },
  {
    badge: 'WORK & DELIVERY',
    icon: 'rocket-outline',
    accent: '#8B5CF6',
    title: 'Projects, Tasks\n& Timesheets',
    desc: 'Track sprint deliverables, submit work for review, and log billable hours effortlessly.',
    highlights: ['Sprint Tasks', 'PR Reviews', 'Work Logs'],
  },
  {
    badge: 'PAYROLL & SUPPORT',
    icon: 'shield-checkmark-outline',
    accent: '#10B981',
    title: 'Payslips, Leaves\n& HR Support',
    desc: 'Download monthly payslips, apply for leaves, submit expense claims, and get instant IT/HR help.',
    highlights: ['Payslip PDF', 'Quick Leaves', '24x7 Helpdesk'],
  },
];

export default function SystemSettings() {
  const [slides, setSlides] = useState<any[]>(DEFAULT_SLIDES);
  const [continueText, setContinueText] = useState('Continue');
  const [startText, setStartText] = useState('Get Started');
  const [saving, setSaving] = useState(false);

  const getHeaders = () => {
    const token = localStorage.getItem('ems_token') || localStorage.getItem('token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    fetch(`${baseUrl}/super-admin/settings`, { headers: getHeaders() })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data?.onboardingSlides) && data.onboardingSlides.length > 0) {
          setSlides(data.onboardingSlides);
        }
        if (data?.onboardingButtonText) setContinueText(data.onboardingButtonText);
        if (data?.onboardingStartText) setStartText(data.onboardingStartText);
      })
      .catch(() => { });
  }, []);

  const handleSaveOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${baseUrl}/super-admin/settings/onboarding`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          onboardingSlides: slides,
          onboardingButtonText: continueText,
          onboardingStartText: startText,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.message || errData?.error || `HTTP ${res.status}`);
      }
      toast.success('Employee App Onboarding updated');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save onboarding settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSaveOnboarding} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Employee App Onboarding</h1>
            <p className="text-sm text-slate-500 mt-1">
              Customize Employee App onboarding slides &amp; button labels in real time
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setSlides((prev) => [
                  ...prev,
                  {
                    badge: 'NEW FEATURE',
                    icon: 'sparkles-outline',
                    accent: '#3B82F6',
                    title: 'New Feature Title',
                    desc: 'Describe this feature for employees.',
                    highlights: ['Fast', 'Easy', 'Secure'],
                  },
                ])
              }
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition cursor-pointer"
            >
              + Add Slide
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {/* 3-Column Slides Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {slides.map((s, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm border-t-4"
              style={{ borderTopColor: s.accent || '#4F46E5' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">Slide {idx + 1}</span>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: s.accent || '#4F46E5' }}
                  >
                    {s.badge || 'FEATURE'}
                  </span>
                  {slides.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => setSlides((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-xs text-rose-600 hover:underline font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Badge</label>
                  <input
                    type="text"
                    value={s.badge || ''}
                    onChange={(e) => {
                      const next = [...slides];
                      next[idx] = { ...next[idx], badge: e.target.value };
                      setSlides(next);
                    }}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Accent Color</label>
                  <input
                    type="color"
                    value={s.accent || '#3B82F6'}
                    onChange={(e) => {
                      const next = [...slides];
                      next[idx] = { ...next[idx], accent: e.target.value };
                      setSlides(next);
                    }}
                    className=" h-8.5 border border-slate-200 px-1 py-0.5 cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Icon (Ionicons)</label>
                <input
                  type="text"
                  value={s.icon || 'sparkles-outline'}
                  onChange={(e) => {
                    const next = [...slides];
                    next[idx] = { ...next[idx], icon: e.target.value };
                    setSlides(next);
                  }}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Title</label>
                <input
                  type="text"
                  value={s.title}
                  onChange={(e) => {
                    const next = [...slides];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setSlides(next);
                  }}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={s.desc}
                  onChange={(e) => {
                    const next = [...slides];
                    next[idx] = { ...next[idx], desc: e.target.value };
                    setSlides(next);
                  }}
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Highlights (comma separated)
                </label>
                <input
                  type="text"
                  value={Array.isArray(s.highlights) ? s.highlights.join(', ') : ''}
                  onChange={(e) => {
                    const next = [...slides];
                    next[idx] = {
                      ...next[idx],
                      highlights: e.target.value
                        .split(',')
                        .map((h) => h.trim())
                        .filter(Boolean),
                    };
                    setSlides(next);
                  }}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Button Text
                </label>
                <input
                  type="text"
                  placeholder={idx < slides.length - 1 ? 'Continue' : 'Get Started'}
                  value={s.buttonText ?? (idx < slides.length - 1 ? 'Continue' : 'Get Started')}
                  onChange={(e) => {
                    const next = [...slides];
                    next[idx] = { ...next[idx], buttonText: e.target.value };
                    setSlides(next);
                  }}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            </div>
          ))}
        </div>
      </form>
    </div>
  );
}
