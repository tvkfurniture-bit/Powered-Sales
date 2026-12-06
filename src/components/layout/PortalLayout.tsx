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
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Send,
  Settings,
  Target,
  UserCheck,
  UserCog,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { formatDateTime, isTruthy, ROUTES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type { NotificationRecord } from '../../types';
import { Badge, BrandLogo, Button, Modal } from '../ui/CommonUI';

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
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  // Account Settings Modal State
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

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

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast('New password must be at least 8 characters long.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New password and confirm password do not match.', 'error');
      return;
    }

    setChangingPassword(true);
    try {
      await callApi('auth.changePassword', {
        currentPassword: currentPassword.trim(),
        newPassword: newPassword.trim(),
      });
      showToast('Password updated successfully. Please use your new password next time you sign in.', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setAccountModalOpen(false);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Password update failed.', 'error');
    } finally {
      setChangingPassword(false);
    }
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
            className="rounded-lg p-1 text-slate-400 hover:text-white lg:hidden cursor-pointer"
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

      <div className="border-t border-slate-800 p-4 space-y-2">
        <button
          type="button"
          onClick={() => setAccountModalOpen(true)}
          className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 hover:border-indigo-500 hover:text-white cursor-pointer transition-colors"
        >
          <span className="flex items-center gap-2">
            <UserCog className="h-3.5 w-3.5 text-teal-400" />
            Account Settings
          </span>
          <KeyRound className="h-3.5 w-3.5 text-slate-400" />
        </button>

        <Link
          to={ROUTES.HOME}
          className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
        >
          <span>Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-950/50 hover:text-rose-200 cursor-pointer transition-colors"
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
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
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
                className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 cursor-pointer transition-colors"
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
                      className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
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
                            className={`w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 cursor-pointer ${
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

            {/* Clickable User Account Badge */}
            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              title="Click to view Account Settings & Change Password"
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 hover:border-indigo-400 hover:bg-indigo-50/50 cursor-pointer transition-all text-left"
            >
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-900 flex items-center justify-end gap-1">
                  {user?.fullName || 'User'}
                  <UserCheck className="h-3 w-3 text-teal-600" />
                </p>
                <p className="text-[10px] text-slate-500">{user?.email}</p>
              </div>
              <Badge variant={mode === 'admin' ? 'primary' : 'teal'}>{user?.role}</Badge>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Account Settings & Security Modal */}
      <Modal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        title="Account Settings & Security"
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          {/* User Details Summary */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Name:</span>
              <span className="font-semibold text-slate-900">{user?.fullName || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email:</span>
              <span className="font-semibold text-slate-900">{user?.email || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Role:</span>
              <Badge variant={mode === 'admin' ? 'primary' : 'teal'}>{user?.role}</Badge>
            </div>
            {client?.companyName && (
              <div className="flex justify-between">
                <span className="text-slate-500">Workspace:</span>
                <span className="font-semibold text-slate-900">{client.companyName}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">User ID:</span>
              <span className="font-mono text-slate-600">{user?.userId || '—'}</span>
            </div>
          </div>

          {/* Change Password Form */}
          <form onSubmit={handleChangePassword} className="space-y-3.5">
            <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <KeyRound className="h-4 w-4 text-indigo-900" />
              <h4 className="text-sm font-bold text-slate-900">Change Password</h4>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Current / Temporary Password *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                New Password * (min 8 characters, letters &amp; numbers)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new strong password"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-type new password"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-900 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAccountModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" isLoading={changingPassword}>
                Update Password
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};
