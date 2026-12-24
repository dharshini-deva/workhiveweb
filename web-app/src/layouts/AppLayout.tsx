import { useMemo, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarClock,
  CalendarOff,
  FilePlus2,
  FolderKanban,
  Home,
  LogOut,
  Menu,
  MessageSquareText,
  Send,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { Logo } from '../components/ui/Logo';
import { Avatar } from '../components/ui/Avatar';
import { cn } from '../utils/format';

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  end?: boolean;
  mobilePrimary?: boolean;
}

function getNavItems(role: string): NavItem[] {
  const r = role.toLowerCase();
  if (r === 'admin') {
    return [
      { label: 'Home', to: '/admin', icon: <Home className="h-4.5 w-4.5" />, end: true, mobilePrimary: true },
      { label: 'Create Account', to: '/admin/create-account', icon: <UserPlus className="h-4.5 w-4.5" />, mobilePrimary: true },
      { label: 'Profile', to: '/admin/profile', icon: <User className="h-4.5 w-4.5" />, mobilePrimary: true },
    ];
  }
  if (r === 'director') {
    return [
      { label: 'Home', to: '/director', icon: <Home className="h-4.5 w-4.5" />, end: true, mobilePrimary: true },
      { label: 'Projects', to: '/director/projects', icon: <FolderKanban className="h-4.5 w-4.5" />, mobilePrimary: true },
      { label: 'Teams', to: '/director/teams', icon: <Users className="h-4.5 w-4.5" />, mobilePrimary: true },
      { label: 'Notifications', to: '/director/notifications', icon: <Bell className="h-4.5 w-4.5" /> },
      { label: 'Profile', to: '/director/profile', icon: <User className="h-4.5 w-4.5" />, mobilePrimary: true },
    ];
  }
  if (r === 'manager') {
    return [
      { label: 'Home', to: '/manager', icon: <Home className="h-4.5 w-4.5" />, end: true, mobilePrimary: true },
      { label: 'Projects', to: '/manager/projects', icon: <FolderKanban className="h-4.5 w-4.5" />, mobilePrimary: true },
      { label: 'Teams', to: '/manager/teams', icon: <Users className="h-4.5 w-4.5" />, mobilePrimary: true },
      { label: 'Send Request', to: '/manager/requests/new', icon: <Send className="h-4.5 w-4.5" /> },
      { label: 'Notifications', to: '/manager/notifications', icon: <Bell className="h-4.5 w-4.5" /> },
      { label: 'Profile', to: '/manager/profile', icon: <User className="h-4.5 w-4.5" />, mobilePrimary: true },
    ];
  }
  if (r === 'hr') {
    return [
      { label: 'Home', to: '/hr', icon: <Home className="h-4.5 w-4.5" />, end: true, mobilePrimary: true },
      { label: 'Employees', to: '/hr/employees', icon: <Users className="h-4.5 w-4.5" />, mobilePrimary: true },
      { label: 'Leave Requests', to: '/hr/leaves', icon: <CalendarOff className="h-4.5 w-4.5" />, mobilePrimary: true },
      { label: 'Notifications', to: '/hr/notifications', icon: <Bell className="h-4.5 w-4.5" /> },
      { label: 'Profile', to: '/hr/profile', icon: <User className="h-4.5 w-4.5" />, mobilePrimary: true },
    ];
  }
  // Employee
  return [
    { label: 'Home', to: '/employee', icon: <Home className="h-4.5 w-4.5" />, end: true, mobilePrimary: true },
    { label: 'Projects', to: '/employee/projects', icon: <FolderKanban className="h-4.5 w-4.5" />, mobilePrimary: true },
    { label: 'Schedule', to: '/employee/schedule', icon: <CalendarClock className="h-4.5 w-4.5" />, mobilePrimary: true },
    { label: 'Update Task', to: '/employee/update-task', icon: <FilePlus2 className="h-4.5 w-4.5" /> },
    { label: 'Leave Request', to: '/employee/leave', icon: <CalendarOff className="h-4.5 w-4.5" /> },
    { label: 'AI Assistant', to: '/employee/assistant', icon: <MessageSquareText className="h-4.5 w-4.5" /> },
    { label: 'Notifications', to: '/employee/notifications', icon: <Bell className="h-4.5 w-4.5" /> },
    { label: 'Profile', to: '/employee/profile', icon: <User className="h-4.5 w-4.5" />, mobilePrimary: true },
  ];
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = useMemo(() => (user ? getNavItems(user.role) : []), [user]);
  const mobileTabs = useMemo(() => navItems.filter((n) => n.mobilePrimary), [navItems]);
  const notificationsPath = navItems.find((n) => n.label === 'Notifications')?.to;
  const profilePath = navItems.find((n) => n.label === 'Profile')?.to || '/login';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  if (!user) return null;

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
        <Logo />
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-4">
        <div className="rounded-xl bg-[#FFFBEB] px-3.5 py-2.5 ring-1 ring-[#FDB913]/25">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#855B00]">
            Workspace Role
          </p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">{user.role}</p>
        </div>
      </div>

      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Primary navigation">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-[#FDB913] text-slate-950 shadow-sm shadow-amber-500/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              )
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4.5 w-4.5" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200/80 bg-white lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside className="h-full w-72 max-w-[85vw] bg-white shadow-2xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <Logo size="sm" />
            </div>
            <div className="hidden lg:block">
              <p className="text-sm font-medium text-slate-500">
                Signed in as <span className="font-semibold text-slate-900">{user.full_name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {notificationsPath && (
              <button
                type="button"
                onClick={() => navigate(notificationsPath)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-[#FDB913]/60 hover:bg-[#FFFBEB] hover:text-slate-900"
                aria-label="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate(profilePath)}
              className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1 pl-1 pr-3 transition hover:border-[#FDB913]/60"
            >
              <Avatar name={user.full_name} size="sm" />
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight text-slate-900">{user.full_name}</p>
                <p className="text-[11px] leading-tight text-slate-500">{user.role}</p>
              </div>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>

        {/* Mobile Bottom Tab Bar (mirrors iOS TabView) */}
        <nav
          aria-label="Quick navigation"
          className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-slate-200/80 bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
        >
          {mobileTabs.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-medium transition',
                  isActive ? 'text-[#B47C00]' : 'text-slate-500'
                )
              }
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
