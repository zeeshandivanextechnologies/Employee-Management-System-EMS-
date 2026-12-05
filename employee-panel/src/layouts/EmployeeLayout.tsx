import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Clock,
  CalendarPlus,
  CalendarDays,
  CheckSquare,
  FolderKanban,
  Timer,
  Award,
  GraduationCap,
  Wallet,
  FileText,
  Receipt,
  FolderOpen,
  Laptop,
  Megaphone,
  Video,
  LifeBuoy,
  Plane,
  UserMinus,
  Bell,
  Menu,
  X,
  ChevronDown,
  LogOut,
  KeyRound,
  UserCog,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'My Profile', path: '/profile', icon: User },
  { label: 'My Attendance', path: '/attendance', icon: Clock },
  { label: 'My Leaves', path: '/my-leaves', icon: CalendarDays },
  { label: 'Holiday Calendar', path: '/holidays', icon: CalendarDays },
  { label: 'My Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'My Projects', path: '/projects', icon: FolderKanban },
  { label: 'My Timesheet', path: '/timesheet', icon: Timer },
  { label: 'My Performance', path: '/performance', icon: Award },
  { label: 'My Training', path: '/training', icon: GraduationCap },
  { label: 'My Salary', path: '/salary', icon: Wallet },
  { label: 'My Payslips', path: '/payslips', icon: FileText },
  { label: 'My Expenses', path: '/expenses', icon: Receipt },
  { label: 'My Documents', path: '/documents', icon: FolderOpen },
  { label: 'My Assets', path: '/assets', icon: Laptop },
  { label: 'Announcements', path: '/announcements', icon: Megaphone },
  { label: 'Meetings', path: '/meetings', icon: Video },
  { label: 'Helpdesk Tickets', path: '/helpdesk', icon: LifeBuoy },
  { label: 'Travel Requests', path: '/travel', icon: Plane },
  { label: 'My Resignation', path: '/resignation', icon: UserMinus },
];

export default function EmployeeLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<
    { id: string; type: string; message: string; date: string; to: string }[]
  >([]);
  const [storedUser, setStoredUser] = useState<any>(() => {
    try {
      const raw = localStorage.getItem('employeeUser');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const baseUrl =
      (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
      'http://localhost:5000/api/v1';

    const syncUser = () => {
      try {
        const raw = localStorage.getItem('employeeUser');
        const parsed = raw ? JSON.parse(raw) : null;
        setStoredUser(parsed);
        const code = parsed?.employeeCode || 'EMP001';
        fetch(`${baseUrl}/account/employee-profile?employeeCode=${encodeURIComponent(code)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((res) => {
            if (res?.success && res?.user) {
              setStoredUser(res.user);
              localStorage.setItem('employeeUser', JSON.stringify(res.user));
            }
          })
          .catch(() => { });
      } catch {
        setStoredUser(null);
      }
    };
    syncUser();
    const empCode = (() => {
      try {
        const raw = localStorage.getItem('employeeUser');
        return (raw ? JSON.parse(raw)?.employeeCode : null) || 'EMP001';
      } catch {
        return 'EMP001';
      }
    })();
    fetch(`${baseUrl}/dashboard/employee-notifications?employeeId=${encodeURIComponent(empCode)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && Array.isArray(res.data)) setNotifications(res.data);
      })
      .catch(() => { });
    window.addEventListener('employee-updated', syncUser);
    return () => window.removeEventListener('employee-updated', syncUser);
  }, []);

  const empName = storedUser?.fullName || 'Employee';
  const empEmail = storedUser?.email || 'employee@company.com';
  const empAvatar = storedUser?.avatarUrl || '';
  const empInitials =
    empName
      .split(' ')
      .map((w: string) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'EM';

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
          className={`h-16 px-5 flex items-center border-b border-slate-800/80 ${desktopSidebarOpen ? 'justify-between' : 'lg:justify-center lg:px-0 justify-between'
            }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500 text-slate-950 font-extrabold flex items-center justify-center text-sm shrink-0">
              EM
            </div>
            <div className={desktopSidebarOpen ? 'block' : 'lg:hidden'}>
              <div className="text-sm font-bold text-white leading-tight">EMS Portal</div>
              <div className="text-[11px] text-sky-400 font-medium">Employee Panel</div>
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
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                title={item.label}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium border transition-colors ${!desktopSidebarOpen ? 'lg:justify-center lg:px-0' : ''
                  } ${isActive
                    ? 'bg-sky-500/15 text-sky-400 border-sky-500/20'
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
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer ${!desktopSidebarOpen ? 'lg:justify-center lg:px-0' : ''
              }`}
          >
            <LogOut size={18} className="shrink-0" />
            <span className={desktopSidebarOpen ? 'block' : 'lg:hidden'}>Logout</span>
          </button>
          <div className={`flex items-center gap-3 px-2 py-1.5 ${!desktopSidebarOpen ? 'lg:justify-center lg:px-0' : ''}`}>
            {empAvatar ? (
              <img
                src={empAvatar}
                alt={empName}
                className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-700"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                {empInitials}
              </div>
            )}
            <div className={`min-w-0 ${desktopSidebarOpen ? 'block' : 'lg:hidden'}`}>
              <div className="text-sm font-semibold text-white truncate">{empName}</div>
              <div className="text-xs text-slate-400 truncate">
                {storedUser?.employeeCode || 'EMP001'} • {storedUser?.department || storedUser?.designation || 'Employee'}
              </div>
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
              {storedUser?.employeeCode || 'EMP001'} • {storedUser?.department || storedUser?.designation || 'Employee'}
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
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-500" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200/80 z-20 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">Notifications</span>
                      <span className="text-xs font-semibold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full">
                        {notifications.length}
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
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
                              <span className="text-xs font-semibold text-sky-600">{n.type}</span>
                              <span className="text-[11px] text-slate-400">{n.date}</span>
                            </div>
                            <div className="text-xs text-slate-700 mt-0.5 line-clamp-2">{n.message}</div>
                          </button>
                        ))
                      )}
                    </div>
                    <div className="border-t border-slate-100 p-2 bg-slate-50/70">
                      <NavLink
                        to="/notifications"
                        onClick={() => setNotifOpen(false)}
                        className="block w-full text-center py-1.5 rounded-xl text-xs font-semibold text-sky-600 hover:bg-sky-50"
                      >
                        View All Notifications
                      </NavLink>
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
                {empAvatar ? (
                  <img
                    src={empAvatar}
                    alt={empName}
                    className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-sky-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                    {empInitials}
                  </div>
                )}
                <div className="text-left hidden sm:block">
                  <div className="text-sm font-semibold text-slate-800 leading-tight">
                    {empName}
                  </div>
                  <div className="text-[11px] font-medium text-sky-600 leading-tight">
                    Employee Panel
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
                      <div className="text-sm font-semibold text-slate-800">{empName}</div>
                      <div className="text-xs text-sky-600 font-medium">{empEmail}</div>
                    </div>
                    <NavLink
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <User size={16} className="text-slate-400" />
                      My Profile
                    </NavLink>
                    <NavLink
                      to="/payslips"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <FileText size={16} className="text-slate-400" />
                      My Payslips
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
                Are you sure you want to logout from the Employee Panel?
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
