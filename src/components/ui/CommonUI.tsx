import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Inbox, Info, Loader2, X } from 'lucide-react';

export const BrandLogo: React.FC<{ name?: string; compact?: boolean }> = ({
  name = 'Sales as a Service',
  compact = false,
}) => (
  <span className="inline-flex items-center gap-2.5 select-none">
    <svg
      className="h-8 w-8 shrink-0"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="saasBrandGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#saasBrandGrad)" />
      <path
        d="M17 41L28 28L36 34L47 19"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="47" cy="19" r="4" fill="#FFFFFF" />
    </svg>
    {!compact && (
      <span className="flex flex-col leading-tight">
        <span className="text-base font-bold tracking-tight text-slate-900">{name}</span>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-teal-700">
          AI Revenue Operations
        </span>
      </span>
    )}
  </span>
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className = '',
  children,
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';
  const variants: Record<string, string> = {
    primary: 'bg-indigo-900 text-white hover:bg-indigo-800 shadow-xs',
    secondary: 'bg-teal-600 text-white hover:bg-teal-700 shadow-xs',
    outline: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-xs',
    ghost: 'text-slate-700 hover:bg-slate-100',
  };
  const sizes: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
};

export const Card: React.FC<{
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, actions, className = '', children }) => (
  <div className={`rounded-xl border border-slate-200 bg-white shadow-xs ${className}`}>
    {(title || actions) && (
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          {title && <h3 className="text-base font-semibold text-slate-900">{title}</h3>}
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    )}
    <div className="p-5">{children}</div>
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  helper?: string;
  icon?: React.ReactNode;
  accent?: 'indigo' | 'teal' | 'emerald' | 'amber' | 'rose';
}> = ({ label, value, helper, icon, accent = 'indigo' }) => {
  const iconBg: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-800',
    teal: 'bg-teal-50 text-teal-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
          {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
        </div>
        {icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconBg[accent]}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

export type BadgeVariant = 'neutral' | 'primary' | 'teal' | 'success' | 'warning' | 'danger';

export const Badge: React.FC<{ variant?: BadgeVariant; children: React.ReactNode }> = ({
  variant = 'neutral',
  children,
}) => {
  const styles: Record<BadgeVariant, string> = {
    neutral: 'bg-slate-100 text-slate-700',
    primary: 'bg-indigo-100 text-indigo-800',
    teal: 'bg-teal-100 text-teal-800',
    success: 'bg-emerald-100 text-emerald-800',
    warning: 'bg-amber-100 text-amber-800',
    danger: 'bg-rose-100 text-rose-800',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[variant]}`}
    >
      {children}
    </span>
  );
};

export function statusToBadgeVariant(status: string | undefined): BadgeVariant {
  const s = String(status || '').toUpperCase();
  if (['ACTIVE', 'APPROVED', 'PAID', 'COMPLETED', 'ORDER_CONFIRMED', 'WON', 'RESOLVED', 'SUCCESS', 'REWARDED'].includes(s)) {
    return 'success';
  }
  if (['PENDING', 'PENDING_APPROVAL', 'PENDING_PAYMENT', 'PAYMENT_SUBMITTED', 'ISSUED', 'IN_PROGRESS', 'NEGOTIATION', 'QUOTED'].includes(s)) {
    return 'warning';
  }
  if (['REJECTED', 'FAILED', 'OVERDUE', 'CANCELLED', 'LOST', 'SUSPENDED', 'UNSUBSCRIBED', 'DENIED'].includes(s)) {
    return 'danger';
  }
  if (['QUALIFIED', 'MEETING_BOOKED', 'INTERESTED', 'MEETING_REQUEST'].includes(s)) {
    return 'teal';
  }
  if (['NEW', 'CONTACTED', 'SCHEDULED', 'OPEN', 'DRAFT'].includes(s)) {
    return 'primary';
  }
  return 'neutral';
}

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, maxWidth = 'max-w-2xl', children }) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className={`flex max-h-[90vh] w-full flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl ${maxWidth}`}>
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
};

export const LoadingState: React.FC<{ rows?: number; label?: string }> = ({
  rows = 3,
  label = 'Loading data...',
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-6">
    <div className="mb-4 flex items-center gap-2 text-sm font-medium text-slate-500">
      <Loader2 className="h-4 w-4 animate-spin text-indigo-700" />
      <span>{label}</span>
    </div>
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="skeleton-shimmer h-10 w-full rounded-lg" />
      ))}
    </div>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}> = ({ title, description, action, icon }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
      {icon || <Inbox className="h-6 w-6" />}
    </div>
    <h4 className="mt-4 text-base font-semibold text-slate-900">{title}</h4>
    <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const AlertBanner: React.FC<{
  variant?: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  children: React.ReactNode;
}> = ({ variant = 'info', title, children }) => {
  const styles = {
    info: 'border-indigo-200 bg-indigo-50 text-indigo-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
    error: 'border-rose-200 bg-rose-50 text-rose-900',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  };
  const Icon =
    variant === 'error'
      ? AlertCircle
      : variant === 'warning'
        ? AlertTriangle
        : variant === 'success'
          ? CheckCircle2
          : Info;

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${styles[variant]}`}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'mt-0.5 opacity-95' : ''}>{children}</div>
      </div>
    </div>
  );
};

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </div>
);
