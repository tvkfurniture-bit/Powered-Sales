import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  CreditCard,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Send,
  Settings,
  Target,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { formatDateTime, isTruthy, ROUTES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../services/api';
import type { NotificationRecord } from '../../types';
import { Badge, BrandLogo } from '../ui/CommonUI';

interface PortalNavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
}

const CLIENT_NAV: PortalNavItem[] = [
  { label: 'Dashboard', to: ROUTES.CLIENT_DASHBOARD, icon: LayoutDashboard },
  { label: 'Company & ICP Brief', to: ROUTES.CLIENT_ICP, icon: Target },
  { label: 'Prospects & Pipeline', to: ROUTES.CLIENT_PROSPECTS, icon: Users },
  { label: 'Campaigns & Outreach', to: ROUTES.CLIENT_CAMPAIGNS, icon: Send },
  { label: 'Appointments', to: ROUTES.CLIENT_APPOINTMENTS, icon: Calendar },
  { label: 'Quotes & Revenue', to: ROUTES.CLIENT_REVENUE, icon: BarChart3 },
  { label: 'Billing & Plans', to: ROUTES.CLIENT_BILLING, icon: CreditCard },
  { label: 'Reports & Support', to: ROUTES.CLIENT_GROWTH_SUPPORT, icon: Award },
];

const ADMIN_NAV: PortalNavItem[] = [
  { label: 'Command Overview', to: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard },
  { label: 'Clients, Tasks & Reviews', to: ROUTES.ADMIN_CLIENTS_TASKS, icon: Building2 },
  { label: 'Services Catalogue', to: ROUTES.ADMIN_SERVICES, icon: Layers },
  { label: 'Leads, Campaigns & Cal', to: ROUTES.ADMIN_PIPELINE_OPS, icon: Briefcase },
  { label: 'Finance, Expenses & Billing', to: ROUTES.ADMIN_FINANCE, icon: Wallet },
  { label: 'Automation, AI & System', to: ROUTES.ADMIN_SYSTEM, icon: Settings },
];

export const PortalLayout: React.FC<{
  mode: 'client' | 'admin';
  children: React.ReactNode;
}> = ({ mode, children }) => {
  const { user, client, publicSettings, logout, backendConfigured } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  const navItems = mode === 'admin' ? ADMIN_NAV : CLIENT_NAV;
  const platformName = publicSettings.PLATFORM_NAME || 'Sales as a Service';

  useEffect(() => {
    if (!backendConfigured || !user) return;
    let active = true;
    callApi<{ notifications: NotificationRecord[] }>('notifications.list')
      .then((res) => {
        if (active && Array.isArray(res.notifications)) {
          setNotifications(res.notifications);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [backendConfigured, user]);

  const unreadCount = notifications.filter((n) => !isTruthy(n.isRead)).length;

  const handleMarkRead = async (notificationId: string, actionUrl?: string) => {
    try {
      await callApi('notifications.markRead', { notificationId });
      setNotifications((prev) =>
        prev.map((n) => (n.notificationId === notificationId ? { ...n, isRead: true } : n))
      );
      if (actionUrl) {
        setNotifOpen(false);
        navigate(actionUrl);
      }
    } catch {
      // Ignore transient error
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate(ROUTES.HOME);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-950 text-slate-300">
      <div>
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <Link to={mode === 'admin' ? ROUTES.ADMIN_DASHBOARD : ROUTES.CLIENT_DASHBOARD}>
            <BrandLogo name={platformName} compact />
          </Link>
          <div className="min-w-0 flex-1 pl-2.5">
            <p className="truncate text-sm font-bold text-white">{platformName}</p>
            <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-teal-400">
              {mode === 'admin' ? 'Admin Command Centre' : client?.companyName || 'Client Workspace'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="space-y-1 p-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-900 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4">
        <Link
          to={ROUTES.HOME}
          className="mb-3 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white"
        >
          <span>Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-950/50 hover:text-rose-200 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw] shrink-0">{SidebarContent}</div>
          <div
            onClick={() => setSidebarOpen(false)}
            className="flex-1 bg-slate-900/50 backdrop-blur-xs"
          />
        </div>
      )}

      {/* Main Portal Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-2 sm:flex">
              <Activity className="h-4 w-4 text-teal-600" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {mode === 'admin' ? 'Operations & Revenue Control' : 'Client Revenue Workspace'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white shadow-xl z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-400 hover:text-slate-700"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-slate-500">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.slice(0, 10).map((n) => {
                        const read = isTruthy(n.isRead);
                        return (
                          <button
                            key={n.notificationId}
                            type="button"
                            onClick={() => void handleMarkRead(n.notificationId, n.actionUrl)}
                            className={`w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                              read ? 'opacity-70' : 'bg-indigo-50/40'
                            }`}
                          >
                            <p className="text-xs font-semibold text-slate-900">{n.title}</p>
                            <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                            <p className="mt-1 text-[10px] text-slate-400">
                              {formatDateTime(n.createdAt)}
                            </p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Badge */}
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-900">{user?.fullName || 'User'}</p>
                <p className="text-[10px] text-slate-500">{user?.email}</p>
              </div>
              <Badge variant={mode === 'admin' ? 'primary' : 'teal'}>{user?.role}</Badge>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};
