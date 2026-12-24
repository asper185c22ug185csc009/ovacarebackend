import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Calendar,
  CalendarClock,
  ClipboardCheck,
  FileUp,
  Home,
  LogOut,
  Menu,
  PlaySquare,
  TrendingUp,
  User,
  Users,
  Utensils,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { notificationService } from '../services/notificationService';
import { NotificationsDrawer } from '../components/NotificationsDrawer';
import { Dialog } from '../components/ui/Dialog';
import { Button } from '../components/ui/Button';
import { getInitials } from '../utils/helpers';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  end?: boolean;
  mobile?: boolean;
}

export const AppLayout: React.FC = () => {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const isDoctor = hasRole('Doctor');

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const navItems: NavItem[] = isDoctor
    ? [
        { label: 'Dashboard', to: '/doctor', icon: <Home className="h-5 w-5" />, end: true, mobile: true },
        { label: 'Patients', to: '/doctor/patients', icon: <Users className="h-5 w-5" />, mobile: true },
        { label: 'Appointments', to: '/doctor/appointments', icon: <CalendarClock className="h-5 w-5" />, mobile: true },
        { label: 'Upload Video', to: '/doctor/videos', icon: <Video className="h-5 w-5" />, mobile: true },
      ]
    : [
        { label: 'Home', to: '/patient', icon: <Home className="h-5 w-5" />, end: true, mobile: true },
        { label: 'AI Meals', to: '/patient/ai-meals', icon: <Utensils className="h-5 w-5" />, mobile: true },
        { label: 'Progress', to: '/patient/progress', icon: <TrendingUp className="h-5 w-5" />, mobile: true },
        { label: 'Assessment', to: '/patient/assessment', icon: <ClipboardCheck className="h-5 w-5" /> },
        { label: 'Cycle Calendar', to: '/patient/calendar', icon: <Calendar className="h-5 w-5" /> },
        { label: 'Exercise Videos', to: '/patient/videos', icon: <PlaySquare className="h-5 w-5" /> },
        { label: 'Awareness', to: '/patient/awareness', icon: <BookOpen className="h-5 w-5" /> },
        { label: 'Upload Report', to: '/patient/upload-report', icon: <FileUp className="h-5 w-5" /> },
        { label: 'Appointments', to: '/patient/appointments', icon: <CalendarClock className="h-5 w-5" /> },
        { label: 'Profile', to: '/patient/profile', icon: <User className="h-5 w-5" />, mobile: true },
      ];

  useEffect(() => {
    if (!user) return;
    let active = true;
    notificationService
      .getNotifications(user.id)
      .then((res) => {
        if (active && res.status) {
          setUnreadCount((res.notifications || []).filter((n) => !n.is_read).length);
        }
      })
      .catch(() => {
        // Silent fail on badge count when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, [user]);

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const mobileTabs = navItems.filter((item) => item.mobile);

  return (
    <div className="min-h-screen flex bg-ova-lavender">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 bg-white/90 backdrop-blur-md border-r border-[#E6DCFA] z-30">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-[#F0E6FF]">
          <img
            src="/ovarylogo.png"
            alt="OvaCare"
            className="h-10 w-10 rounded-2xl object-contain bg-[#F8F3FF] p-1 border border-[#E6DCFA]"
          />
          <div>
            <p className="text-lg font-extrabold tracking-tight text-[#4D2680] leading-none">
              OvaCare
            </p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-[#A154FC]">
              {isDoctor ? 'Doctor Portal' : 'Patient Portal'}
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-ova-button text-white shadow-[0_6px_16px_-6px_rgba(125,82,217,0.65)]'
                    : 'text-[#4D2680]/80 hover:bg-[#F3ECFF] hover:text-[#4D2680]'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[#F0E6FF] p-4 space-y-3">
          <div className="flex items-center gap-3 rounded-2xl bg-[#F8F3FF] p-3 border border-[#EAE0FF]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ova-header text-sm font-bold text-white">
              {getInitials(user?.full_name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-[#2E1959]">
                {isDoctor ? `Dr. ${user?.full_name}` : user?.full_name}
              </p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#E6DCFA] bg-white px-4 py-2.5 text-sm font-semibold text-[#7D52D9] hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#1F1635]/40 backdrop-blur-[2px] animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-72 bg-white flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F0E6FF]">
              <div className="flex items-center gap-2.5">
                <img src="/ovarylogo.png" alt="OvaCare" className="h-9 w-9 rounded-xl object-contain" />
                <div>
                  <p className="text-base font-extrabold text-[#4D2680] leading-none">OvaCare</p>
                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#A154FC]">
                    {isDoctor ? 'Doctor Portal' : 'Patient Portal'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-xl p-1.5 text-slate-500 hover:bg-[#F0E6FF]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-ova-button text-white shadow-md'
                        : 'text-[#4D2680]/80 hover:bg-[#F3ECFF]'
                    }`
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="p-4 border-t border-[#F0E6FF]">
              <button
                type="button"
                onClick={() => {
                  setSidebarOpen(false);
                  setLogoutModalOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F8F3FF] px-4 py-2.5 text-sm font-semibold text-[#7D52D9] hover:bg-rose-50 hover:text-rose-600 transition"
              >
                <LogOut className="h-4 w-4" />
                Log Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-68 min-w-0">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E6DCFA]/80 bg-white/80 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 text-[#4D2680] hover:bg-[#F0E6FF] transition cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <img src="/ovarylogo.png" alt="OvaCare" className="h-8 w-8 rounded-lg object-contain" />
              <span className="font-extrabold text-[#4D2680]">OvaCare</span>
            </div>
            <div className="hidden lg:block">
              <p className="text-xs font-medium text-slate-500">
                PCOS Management &amp; Wellness Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="relative rounded-2xl p-2.5 text-[#7D52D9] bg-[#F8F3FF] hover:bg-[#EDE0FF] border border-[#E6DCFA] transition cursor-pointer"
              aria-label="Open notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => (isDoctor ? setLogoutModalOpen(true) : navigate('/patient/profile'))}
              className="flex items-center gap-2 rounded-2xl border border-[#E6DCFA] bg-white pl-1.5 pr-3 py-1 hover:bg-[#F8F3FF] transition cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ova-header text-xs font-bold text-white">
                {getInitials(user?.full_name)}
              </div>
              <span className="hidden sm:inline text-sm font-semibold text-[#2E1959] max-w-[140px] truncate">
                {isDoctor ? `Dr. ${user?.full_name}` : user?.full_name}
              </span>
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 animate-fade-up">
          <Outlet />
        </main>

        {/* Mobile Bottom TabBar matching SwiftUI TabView */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E6DCFA] bg-white/95 backdrop-blur-md px-2 py-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(77,38,128,0.08)]">
          {mobileTabs.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
                  isActive ? 'text-[#7D52D9] bg-[#F3ECFF]' : 'text-slate-500'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <NotificationsDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        onUnreadCountChange={setUnreadCount}
      />

      <Dialog
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Log Out"
        description="Are you sure you want to log out? You will need to sign in again to access your OvaCare data."
        footer={
          <>
            <Button variant="outline" onClick={() => setLogoutModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirmLogout}>
              Log Out
            </Button>
          </>
        }
      />
    </div>
  );
};
