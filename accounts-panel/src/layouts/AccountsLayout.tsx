import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  LayoutDashboard,
  Wallet,
  Calculator,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  CreditCard,
  HandCoins,
  Landmark,
  Receipt,
  BadgeDollarSign,
  Scale,
  UserMinus,
  BarChart3,
  Menu,
  X,
  Bell,
  ChevronDown,
  LogOut,
  UserCog,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Salary Structure', path: '/salary-structure', icon: Wallet },
  { label: 'Payroll Processing', path: '/payroll-processing', icon: Calculator },
  { label: 'Payroll Verification', path: '/payroll-verification', icon: CheckCircle2 },
  { label: 'Payroll Register', path: '/payroll-register', icon: FileSpreadsheet },
  { label: 'Payslip Management', path: '/payslips', icon: FileText },
  { label: 'Salary Payment', path: '/salary-payment', icon: CreditCard },
  { label: 'Employee Advance', path: '/employee-advance', icon: HandCoins },
  { label: 'Loan Management', path: '/loans', icon: Landmark },
  { label: 'Expense Verification', path: '/expense-verification', icon: Receipt },
  { label: 'Reimbursement', path: '/reimbursement', icon: BadgeDollarSign },
  { label: 'Tax & Statutory', path: '/tax-reports', icon: Scale },
  { label: 'Full & Final Settlement', path: '/fnf-settlement', icon: UserMinus },
  { label: 'Payment Reports', path: '/payment-reports', icon: BarChart3 },
];

export default function AccountsLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<{ email: string; role: string }>(() => {
    try {
      const cached = localStorage.getItem('ems_user');
      if (cached) return JSON.parse(cached);
    } catch {
      // ignore parse error
    }
    return { email: 'finance@company.com', role: 'accounts_manager' };
  });

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    if (!token) return;
    const baseUrl =
      (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
      'http://localhost:5000/api/v1';
    fetch(`${baseUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setUserInfo(data.user);
          localStorage.setItem('ems_user', JSON.stringify(data.user));
        }
      })
      .catch(() => {
        // keep cached userInfo if offline
      });
  }, []);

  const roleLabel = userInfo.role
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const initials = roleLabel
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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
      {/* Mobile Backdrop */}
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
            <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 font-extrabold flex items-center justify-center text-sm shrink-0">
              EM
            </div>
            <div className={desktopSidebarOpen ? 'block' : 'lg:hidden'}>
              <div className="text-sm font-bold text-white leading-tight">EMS Finance</div>
              <div className="text-[11px] text-emerald-400 font-medium">Accounts Panel</div>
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
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'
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
            {((userInfo as any)?.avatarUrl || localStorage.getItem('accounts_avatar')) ? (
              <img
                src={(userInfo as any)?.avatarUrl || localStorage.getItem('accounts_avatar') || ''}
                alt={roleLabel}
                className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                {initials}
              </div>
            )}
            <div className={`min-w-0 ${desktopSidebarOpen ? 'block' : 'lg:hidden'}`}>
              <div className="text-sm font-semibold text-white truncate">{roleLabel}</div>
              <div className="text-xs text-slate-400 truncate">{userInfo.email}</div>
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
              FY 2026–27
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
              <Bell size={19} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />
            </button>

            <div className="relative">
              <button
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                {(() => {
                  const avatar = (userInfo as any)?.avatarUrl || localStorage.getItem('accounts_avatar') || '';
                  const name = (userInfo as any)?.fullName || 'Accounts Manager';
                  const initials = name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase() || 'AM';
                  return avatar ? (
                    <img src={avatar} alt={name} className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                      {initials}
                    </div>
                  );
                })()}
                <div className="text-left hidden sm:block">
                  <div className="text-sm font-semibold text-slate-800 leading-tight">
                    {(userInfo as any)?.fullName || 'Accounts Manager'}
                  </div>
                  <div className="text-[11px] font-medium text-emerald-600 leading-tight capitalize">
                    {(userInfo as any)?.role ? String((userInfo as any).role).replace(/_/g, ' ') : 'Accounts Panel'}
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
                      <div className="text-sm font-semibold text-slate-800">Accounts Manager</div>
                      <div className="text-xs text-emerald-600 font-medium">Accounts Panel</div>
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
                      to="/payroll-processing"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Calculator size={16} className="text-slate-400" />
                      Payroll Processing
                    </NavLink>
                    <NavLink
                      to="/tax-reports"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Scale size={16} className="text-slate-400" />
                      Tax & Statutory
                    </NavLink>
                    <NavLink
                      to="/payment-reports"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <BarChart3 size={16} className="text-slate-400" />
                      Payment Reports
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
                Are you sure you want to logout from the Accounts Panel?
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
                onClick={async () => {
                  try {
                    const token = localStorage.getItem('ems_token');
                    const baseUrl =
                      (import.meta as { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ||
                      'http://localhost:5000/api/v1';
                    if (token) {
                      await fetch(`${baseUrl}/auth/logout`, {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${token}` },
                      });
                    }
                  } catch {
                    // Proceed with client-side logout even if network fails
                  } finally {
                    localStorage.removeItem('ems_token');
                    localStorage.removeItem('ems_user');
                    setLogoutModalOpen(false);
                    toast.success('Logged out successfully');
                    navigate('/login');
                  }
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
