import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, Mail, Menu, MessageCircle, X } from 'lucide-react';
import { ROUTES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import { BrandLogo, Button } from '../ui/CommonUI';

const NAV_LINKS = [
  { label: 'Home', to: ROUTES.HOME },
  { label: 'Solutions', to: ROUTES.SERVICES },
  { label: 'How It Works', to: ROUTES.HOW_IT_WORKS },
  { label: 'Pricing', to: ROUTES.PRICING },
  { label: 'About', to: ROUTES.ABOUT },
  { label: 'FAQs', to: ROUTES.FAQS },
  { label: 'Contact', to: ROUTES.CONTACT },
];

export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isStaff, services, publicSettings, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [subEmail, setSubEmail] = useState('');
  const [subLoading, setSubLoading] = useState(false);

  const platformName = publicSettings.PLATFORM_NAME || 'Sales as a Service';
  const dashboardPath = isStaff ? ROUTES.ADMIN_DASHBOARD : ROUTES.CLIENT_DASHBOARD;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subEmail.trim()) return;
    setSubLoading(true);
    try {
      await callApi(
        'public.subscribeNewsletter',
        { email: subEmail.trim(), source: 'FOOTER' },
        { skipAuth: true }
      );
      showToast('Subscribed to B2B revenue operations updates.', 'success');
      setSubEmail('');
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Subscription failed.';
      showToast(msg, 'error');
    } finally {
      setSubLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to={ROUTES.HOME} onClick={() => setMobileOpen(false)} className="shrink-0">
            <BrandLogo name={platformName} />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.HOME}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? 'text-indigo-900 font-semibold' : 'text-slate-600 hover:text-indigo-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Auth Actions */}
          <div className="hidden items-center gap-2.5 lg:flex">
            {isAuthenticated ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(dashboardPath)}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {isStaff ? 'Admin Console' : 'Client Portal'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void logout()}
                >
                  Sign Out ({user?.fullName.split(' ')[0]})
                </Button>
              </>
            ) : (
              <>
                <Link
                  to={ROUTES.LOGIN}
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Client Login
                </Link>
                <Button size="sm" onClick={() => navigate(ROUTES.REGISTER)}>
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <nav className="flex flex-col space-y-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === ROUTES.HOME}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-indigo-50 text-indigo-900 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
              {isAuthenticated ? (
                <>
                  <Button
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(dashboardPath);
                    }}
                  >
                    Open {isStaff ? 'Admin Console' : 'Client Portal'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setMobileOpen(false);
                      void logout();
                    }}
                  >
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(ROUTES.LOGIN);
                    }}
                  >
                    Client Login
                  </Button>
                  <Button
                    onClick={() => {
                      setMobileOpen(false);
                      navigate(ROUTES.REGISTER);
                    }}
                  >
                    Launch Your Sales Engine
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Enterprise Footer */}
      <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-2.5">
                <span className="text-lg font-bold text-white">{platformName}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Your external, AI-powered B2B customer acquisition and revenue operations department.
                You build great products and services; we help you find buyers, generate qualified
                opportunities, and track verifiable revenue.
              </p>

              {/* Configurable Social Links */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {publicSettings.SOCIAL_LINKEDIN && (
                  <a
                    href={publicSettings.SOCIAL_LINKEDIN}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-teal-500 hover:text-white"
                  >
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
                    </svg>
                  </a>
                )}
                {publicSettings.SOCIAL_X && (
                  <a
                    href={publicSettings.SOCIAL_X}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X"
                    className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-teal-500 hover:text-white"
                  >
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                )}
                {publicSettings.SOCIAL_YOUTUBE && (
                  <a
                    href={publicSettings.SOCIAL_YOUTUBE}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-teal-500 hover:text-white"
                  >
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  </a>
                )}
                {publicSettings.SOCIAL_WHATSAPP && (
                  <a
                    href={publicSettings.SOCIAL_WHATSAPP}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-teal-500 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                )}
                {publicSettings.SUPPORT_EMAIL && (
                  <a
                    href={`mailto:${publicSettings.SUPPORT_EMAIL}`}
                    aria-label="Email Support"
                    className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-300 hover:border-teal-500 hover:text-white"
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Solutions Column */}
            <div className="lg:col-span-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Solutions</h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                {services.slice(0, 5).map((srv) => (
                  <li key={srv.slug}>
                    <Link
                      to={`/services/${srv.slug}`}
                      className="text-slate-400 transition-colors hover:text-white"
                    >
                      {srv.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Platform & Legal Column */}
            <div className="lg:col-span-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Platform &amp; Compliance
              </h4>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                <li><Link to={ROUTES.HOW_IT_WORKS} className="text-slate-400 hover:text-white">How It Works</Link></li>
                <li><Link to={ROUTES.PRICING} className="text-slate-400 hover:text-white">Pricing</Link></li>
                <li><Link to={ROUTES.ABOUT} className="text-slate-400 hover:text-white">About Us</Link></li>
                <li><Link to={ROUTES.FAQS} className="text-slate-400 hover:text-white">FAQs</Link></li>
                <li><Link to={ROUTES.CONTACT} className="text-slate-400 hover:text-white">Contact</Link></li>
                <li><Link to={ROUTES.REGISTER} className="text-slate-400 hover:text-white">Register</Link></li>
                <li><Link to={ROUTES.TERMS} className="text-slate-400 hover:text-white">Terms</Link></li>
                <li><Link to={ROUTES.PRIVACY} className="text-slate-400 hover:text-white">Privacy</Link></li>
                <li><Link to={ROUTES.LOGIN} className="text-slate-400 hover:text-white">Client Login</Link></li>
                <li><Link to={ROUTES.ADMIN_LOGIN} className="text-slate-400 hover:text-white">Admin Portal</Link></li>
              </ul>
            </div>

            {/* Newsletter Column */}
            <div className="lg:col-span-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                B2B Growth Briefings
              </h4>
              <p className="mt-4 text-sm text-slate-400">
                Receive practical playbooks on B2B buyer discovery, outbound compliance, and pipeline conversion.
              </p>
              <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2 sm:flex-row lg:flex-col">
                <input
                  type="email"
                  required
                  value={subEmail}
                  onChange={(e) => setSubEmail(e.target.value)}
                  placeholder="name@company.com"
                  aria-label="Newsletter email"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
                <Button type="submit" variant="secondary" size="sm" isLoading={subLoading}>
                  Subscribe
                </Button>
              </form>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500">
            <p>
              &copy; {new Date().getFullYear()} {platformName}. All rights reserved.
            </p>
            <p>Human-Approved B2B Outreach • Deterministic Revenue Attribution</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
