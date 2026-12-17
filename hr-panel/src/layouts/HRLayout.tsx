import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  UserCheck,
  Briefcase,
  UserSearch,
  CalendarClock,
  ClipboardCheck,
  FolderOpen,
  Clock,
  FileWarning,
  CalendarDays,
  ShieldCheck,
  Clock4,
  Calendar,
  Wallet,
  Award,
  TrendingUp,
  GraduationCap,
  CheckSquare,
  FolderKanban,
  Megaphone,
  Video,
  UserMinus,
  DoorOpen,
  BarChart3,
  Menu,
  X,
  Bell,
  ChevronDown,
  LogOut,
  UserCog,
} from 'lucide-react';

type IconName =
  | 'LayoutDashboard'
  | 'Users'
  | 'UserPlus'
  | 'UserCheck'
  | 'Briefcase'
  | 'UserSearch'
  | 'CalendarClock'
  | 'ClipboardCheck'
  | 'FolderOpen'
  | 'Clock'
  | 'FileWarning'
  | 'CalendarDays'
  | 'ShieldCheck'
  | 'Clock4'
  | 'Calendar'
  | 'Wallet'
  | 'Award'
  | 'TrendingUp'
  | 'GraduationCap'
  | 'CheckSquare'
  | 'FolderKanban'
  | 'Megaphone'
  | 'Video'
  | 'UserMinus'
  | 'DoorOpen'
  | 'BarChart3'
  | 'UserCog';

const iconMap: Record<string, any> = {
  LayoutDashboard,
  Users,
  UserPlus,
  UserCheck,
  Briefcase,
  UserSearch,
  CalendarClock,
  ClipboardCheck,
  FolderOpen,
  Clock,
  FileWarning,
  CalendarDays,
  ShieldCheck,
  Clock4,
  Calendar,
  Wallet,
  Award,
  TrendingUp,
  GraduationCap,
  CheckSquare,
  FolderKanban,
  Megaphone,
  Video,
  UserMinus,
  DoorOpen,
  BarChart3,
  UserCog,
};

type NavItemConfig = { label: string; path: string; icon: IconName | string };

const defaultNavItems: NavItemConfig[] = [
  { label: 'Dashboard', path: '/', icon: 'LayoutDashboard' },
  { label: 'Employee List', path: '/employees', icon: 'Users' },
  { label: 'Recruitment', path: '/recruitment', icon: 'Briefcase' },
  { label: 'Candidates', path: '/candidates', icon: 'UserSearch' },
  { label: 'Interviews', path: '/interviews', icon: 'CalendarClock' },
  { label: 'Onboarding', path: '/onboarding', icon: 'ClipboardCheck' },
  { label: 'Employee Documents', path: '/documents', icon: 'FolderOpen' },
  { label: 'Attendance', path: '/attendance', icon: 'Clock' },
  { label: 'Attendance Corrections', path: '/attendance-corrections', icon: 'FileWarning' },
  { label: 'Leave Requests', path: '/leave-requests', icon: 'CalendarDays' },
  { label: 'Leave Policies', path: '/leave-policies', icon: 'ShieldCheck' },
  { label: 'Shift Management', path: '/shifts', icon: 'Clock4' },
  { label: 'Holiday Calendar', path: '/holidays', icon: 'Calendar' },
  { label: 'Payroll Preparation', path: '/payroll-prep', icon: 'Wallet' },
  { label: 'Performance Reviews', path: '/performance', icon: 'Award' },
  { label: 'Appraisals', path: '/appraisals', icon: 'TrendingUp' },
  { label: 'Training', path: '/training', icon: 'GraduationCap' },
  { label: 'Tasks', path: '/tasks', icon: 'CheckSquare' },
  { label: 'Projects', path: '/projects', icon: 'FolderKanban' },
  { label: 'Salary', path: '/salary', icon: 'Wallet' },
  { label: 'Announcements', path: '/announcements', icon: 'Megaphone' },
  { label: 'Meetings', path: '/meetings', icon: 'Video' },
  { label: 'Helpdesk', path: '/helpdesk', icon: 'ShieldCheck' },
  { label: 'Assets', path: '/assets', icon: 'FolderKanban' },
  { label: 'Expenses', path: '/expenses', icon: 'Wallet' },
  { label: 'Travel', path: '/travel', icon: 'CalendarDays' },
  { label: 'Resignation Requests', path: '/resignations', icon: 'UserMinus' },
  { label: 'Exit Management', path: '/exit-management', icon: 'DoorOpen' },
  { label: 'HR Reports', path: '/reports', icon: 'BarChart3' },
];

const defaultLayoutConfig = {
  brand: { shortName: 'EM', name: 'EMS People', panelLabel: 'HR Panel' },
  headerTitle: 'Human Resources & People Operations',
  defaultAccount: { fullName: 'HR Manager', email: 'hr@company.com', avatarUrl: '' },
  navItems: defaultNavItems,
};

export default function HRLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<
    { id: string; title: string; message: string; time: string; type: string; to: string }[]
  >([]);
  const [layoutConfig, setLayoutConfig] = useState(defaultLayoutConfig);
  const [account, setAccount] = useState(defaultLayoutConfig.defaultAccount);

  useEffect(() => {
    const baseUrl =
      (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
      'http://localhost:5000/api/v1';

    const loadAccount = () => {
      fetch(`${baseUrl}/account`)
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (res?.success && res?.data) {
            setAccount({
              fullName: res.data.fullName || defaultLayoutConfig.defaultAccount.fullName,
              email: res.data.email || defaultLayoutConfig.defaultAccount.email,
              avatarUrl: res.data.avatarUrl || '',
            });
          }
        })
        .catch(() => { });
    };

    const loadLayout = () => {
      fetch(`${baseUrl}/dashboard/hr-layout`)
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (res?.success && res?.data) {
            const d = res.data;
            const next = {
              brand: {
                shortName: d.brand?.shortName || defaultLayoutConfig.brand.shortName,
                name: d.brand?.name || defaultLayoutConfig.brand.name,
                panelLabel: d.brand?.panelLabel || defaultLayoutConfig.brand.panelLabel,
              },
              headerTitle: d.headerTitle || defaultLayoutConfig.headerTitle,
              defaultAccount: {
                fullName: d.defaultAccount?.fullName || defaultLayoutConfig.defaultAccount.fullName,
                email: d.defaultAccount?.email || defaultLayoutConfig.defaultAccount.email,
                avatarUrl: d.defaultAccount?.avatarUrl || '',
              },
              navItems: Array.isArray(d.navItems) && d.navItems.length > 0 ? d.navItems : defaultLayoutConfig.navItems,
            };
            setLayoutConfig(next);
            // Only seed account from layout defaults if account hasn't been loaded from /account yet.
            setAccount((prev) => {
              const isStillDefault =
                prev.fullName === defaultLayoutConfig.defaultAccount.fullName &&
                prev.email === defaultLayoutConfig.defaultAccount.email &&
                !prev.avatarUrl;
              return isStillDefault ? next.defaultAccount : prev;
            });
          }
        })
        .catch(() => { });
    };

    loadLayout();
    loadAccount();
    fetch(`${baseUrl}/dashboard/notifications`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && Array.isArray(res.data)) {
          setNotifications(res.data);
        }
      })
      .catch(() => { });
    window.addEventListener('account-updated', loadAccount);
    return () => window.removeEventListener('account-updated', loadAccount);
  }, []);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen]);

  const handleToggleSidebar = () => {
    if (window.innerWidth >= 1024) {
      setDesktopSidebarOpen((prev) => !prev);
    } else {
      setSidebarOpen((prev) => !prev);
    }
  };

  const navItems = layoutConfig.navItems.filter((item) => item.path !== '/add-employee');
  const brand = layoutConfig.brand;
  const headerTitle = layoutConfig.headerTitle;

  return (
    <div className="min-h-screen flex bg-slate-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-slate-950 text-slate-300 flex flex-col transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } ${desktopSidebarOpen ? 'lg:w-72' : 'lg:w-20'}`}
      >
        <div
          className={`h-16 px-5 flex items-center border-b border-slate-800/80 ${desktopSidebarOpen ? 'justify-between' : 'lg:justify-center lg:px-0 justify-between'}`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-500 text-white font-extrabold flex items-center justify-center text-sm shrink-0">
              {brand.shortName}
            </div>
            <div className={desktopSidebarOpen ? 'block' : 'lg:hidden'}>
              <div className="text-sm font-bold text-white leading-tight">{brand.name}</div>
              <div className="text-[11px] text-rose-400 font-medium">{brand.panelLabel}</div>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = iconMap[item.icon] || LayoutDashboard;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                title={item.label}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium border transition-colors ${!desktopSidebarOpen ? 'lg:justify-center lg:px-0' : ''} ${isActive
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/20'
                    : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-900'
                  }`
                }
              >
                <Icon size={18} className="shrink-0" />
                <span className={`truncate ${desktopSidebarOpen ? 'block' : 'lg:hidden'}`}>
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800/80 space-y-2">
          <button
            onClick={() => setLogoutModalOpen(true)}
            title="Logout"
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer ${!desktopSidebarOpen ? 'lg:justify-center lg:px-0' : ''}`}
          >
            <LogOut size={18} className="shrink-0" />
            <span className={desktopSidebarOpen ? 'block' : 'lg:hidden'}>Logout</span>
          </button>
          <div className={`flex items-center gap-3 px-2 py-1.5 ${!desktopSidebarOpen ? 'lg:justify-center lg:px-0' : ''}`}>
            {account.avatarUrl ? (
              <img
                src={account.avatarUrl}
                alt={account.fullName}
                className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-700"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-rose-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                {account.fullName
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase() || 'HR'}
              </div>
            )}
            <div className={`min-w-0 ${desktopSidebarOpen ? 'block' : 'lg:hidden'}`}>
              <div className="text-sm font-semibold text-white truncate">{account.fullName}</div>
              <div className="text-xs text-slate-400 truncate">{account.email}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleSidebar}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>
            <span className="text-sm font-semibold text-slate-700 hidden md:inline">
              {headerTitle}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setNotifOpen((p) => !p)}
                className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <Bell size={19} />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200/80 z-20 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">Notifications</span>
                      <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                        {notifications.length}
                      </span>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-slate-400">
                          No new notifications.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            onClick={() => {
                              setNotifOpen(false);
                              navigate(n.to);
                            }}
                            className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-rose-600">{n.title}</span>
                              <span className="text-[11px] text-slate-400">{n.time}</span>
                            </div>
                            <div className="text-xs text-slate-700 mt-0.5 line-clamp-2">{n.message}</div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {account.avatarUrl ? (
                  <img
                    src={account.avatarUrl}
                    alt={account.fullName}
                    className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-rose-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                    {account.fullName
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase() || 'HR'}
                  </div>
                )}
                <div className="text-left hidden sm:block">
                  <div className="text-sm font-semibold text-slate-800 leading-tight">
                    {account.fullName}
                  </div>
                  <div className="text-[11px] font-medium text-rose-600 leading-tight">
                    {brand.panelLabel}
                  </div>
                </div>
                <ChevronDown size={15} className="text-slate-400" />
              </button>

              {dropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-lg py-1.5 z-20">
                    <div className="px-4 py-2 border-b border-slate-100 sm:hidden">
                      <div className="text-sm font-semibold text-slate-800">{account.fullName}</div>
                      <div className="text-xs text-rose-600 font-medium">{account.email}</div>
                    </div>
                    <NavLink
                      to="/"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <LayoutDashboard size={16} className="text-slate-400" />
                      Dashboard
                    </NavLink>
                    <NavLink
                      to="/add-employee"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <UserPlus size={16} className="text-slate-400" />
                      Add Employee
                    </NavLink>
                    <NavLink
                      to="/leave-requests"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <CalendarDays size={16} className="text-slate-400" />
                      Leave Requests
                    </NavLink>
                    <NavLink
                      to="/account"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <UserCog size={16} className="text-slate-400" />
                      Account Settings
                    </NavLink>
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        setLogoutModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-sm p-6 shadow-xl space-y-4">
            <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
              <LogOut size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Confirm Logout</h3>
              <p className="text-sm text-slate-500 mt-1">
                Are you sure you want to logout <span className="font-semibold text-slate-700">{account.fullName}</span> ({account.email}) from the {brand.panelLabel}?
              </p>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => setLogoutModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  setLogoutModalOpen(false);
                  navigate('/login');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

