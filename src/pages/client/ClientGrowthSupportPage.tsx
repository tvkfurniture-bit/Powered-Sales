import React, { useEffect, useState } from 'react';
import { Award, ExternalLink, FileBarChart2, KeyRound, LifeBuoy, MessageSquarePlus } from 'lucide-react';
import { formatCurrency, formatDateTime, safeJsonParse } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type { PerformanceReport, ReferralRecord, SupportTicket } from '../../types';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingState,
  PageHeader,
  StatCard,
  statusToBadgeVariant,
} from '../../components/ui/CommonUI';
import { SocialShare } from '../../components/ui/SocialShare';

export const ClientGrowthSupportPage: React.FC = () => {
  const { user, client, services } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'REPORTS' | 'REFERRALS' | 'FEEDBACK' | 'SUPPORT' | 'SECURITY'>(
    'REPORTS'
  );
  const [loading, setLoading] = useState(true);

  const [reports, setReports] = useState<PerformanceReport[]>([]);
  const [genLoading, setGenLoading] = useState(false);

  const [referralCode, setReferralCode] = useState('');
  const [creditBalance, setCreditBalance] = useState(0);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    category: 'GENERAL',
    priority: 'MEDIUM',
    message: '',
  });
  const [ticketBusy, setTicketBusy] = useState(false);

  const [reviewForm, setReviewForm] = useState({
    serviceSlug: services[0]?.slug || '',
    authorName: user?.fullName || '',
    authorTitle: '',
    rating: 5,
    quoteText: '',
  });
  const [reviewBusy, setReviewBusy] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      callApi<{ reports: PerformanceReport[] }>('reports.list'),
      callApi<{
        referralCode: string;
        referralCreditBalance: number;
        referrals: ReferralRecord[];
      }>('referrals.getMyHub'),
      callApi<{ tickets: SupportTicket[] }>('support.list'),
    ])
      .then(([rRes, refRes, tRes]) => {
        if (!active) return;
        setReports(rRes.reports || []);
        setReferralCode(refRes.referralCode || client?.referralCode || '');
        setCreditBalance(refRes.referralCreditBalance || 0);
        setReferrals(refRes.referrals || []);
        setTickets(tRes.tickets || []);
      })
      .catch((err) => {
        showToast(err instanceof ApiClientError ? err.message : 'Load failed.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client?.referralCode, showToast]);

  const handleGenerateReport = async () => {
    setGenLoading(true);
    try {
      const periodLabel = new Date().toISOString().slice(0, 7);
      const res = await callApi<{ report: PerformanceReport }>('reports.generate', { periodLabel });
      setReports((prev) => [res.report, ...prev]);
      showToast('Performance report PDF generated in your Google Drive.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Report generation failed.', 'error');
    } finally {
      setGenLoading(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketBusy(true);
    try {
      const res = await callApi<{ ticket: SupportTicket }>('support.create', ticketForm);
      setTickets((prev) => [res.ticket, ...prev]);
      setTicketForm({ subject: '', category: 'GENERAL', priority: 'MEDIUM', message: '' });
      showToast('Support ticket opened.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Ticket submission failed.', 'error');
    } finally {
      setTicketBusy(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewBusy(true);
    try {
      await callApi('testimonials.submit', reviewForm);
      setReviewForm((prev) => ({ ...prev, quoteText: '' }));
      showToast('Thank you! Your review has been submitted for Admin verification.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Submission failed.', 'error');
    } finally {
      setReviewBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwBusy(true);
    try {
      await callApi('auth.changePassword', pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Password update failed.', 'error');
    } finally {
      setPwBusy(false);
    }
  };

  const originUrl = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const referralShareUrl = `${originUrl}#/register?ref=${referralCode}`;

  return (
    <PortalLayout mode="client">
      <PageHeader
        title="Reports, Referrals & Support"
        subtitle="Download performance reports, earn referral credits, submit verified feedback, or contact support."
      />

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'REPORTS', label: 'Performance Reports', icon: FileBarChart2 },
          { id: 'REFERRALS', label: 'Referral Hub', icon: Award },
          { id: 'FEEDBACK', label: 'Submit Review', icon: MessageSquarePlus },
          { id: 'SUPPORT', label: 'Support Tickets', icon: LifeBuoy },
          { id: 'SECURITY', label: 'Password Settings', icon: KeyRound },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === item.id
                ? 'bg-indigo-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState rows={4} label="Loading workspace tools..." />
      ) : (
        <>
          {tab === 'REPORTS' && (
            <Card
              title="Deterministic Performance Reports (PDF)"
              subtitle="Aggregated directly from verified outreach, appointments, and confirmed orders."
              actions={
                <Button size="sm" isLoading={genLoading} onClick={() => void handleGenerateReport()}>
                  Generate Current Report PDF
                </Button>
              }
            >
              {reports.length === 0 ? (
                <EmptyState
                  title="No Reports Generated Yet"
                  description="Generate an on-demand PDF summary of your funnel activity and attributable revenue."
                />
              ) : (
                <div className="space-y-3">
                  {reports.map((r) => {
                    const m = safeJsonParse<Record<string, number>>(r.metricsJson, {});
                    return (
                      <div
                        key={r.reportId}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
                      >
                        <div>
                          <p className="font-bold text-slate-900">
                            Period: {r.periodLabel} ({r.reportId})
                          </p>
                          <p className="mt-1 text-xs text-slate-600">
                            Sent: {m.outboundSent ?? 0} • Replies: {m.inboundReplies ?? 0} •
                            Meetings: {m.appointmentsScheduled ?? 0} • Won Orders:{' '}
                            {m.wonOrdersCount ?? 0}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            Generated {formatDateTime(r.createdAt)}
                          </p>
                        </div>
                        {r.pdfDriveUrl && (
                          <a
                            href={r.pdfDriveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
                          >
                            Download PDF <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          )}

          {tab === 'REFERRALS' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <StatCard
                  label="Your Referral Code"
                  value={referralCode || '—'}
                  helper="Share with B2B partners to earn invoice credits"
                  accent="indigo"
                />
                <StatCard
                  label="Available Referral Credit Balance"
                  value={formatCurrency(creditBalance)}
                  helper="Automatically applied to your next issued invoice"
                  accent="emerald"
                />
              </div>

              <Card title="Share Your Invitation Link">
                <p className="mb-3 rounded-lg bg-slate-100 px-3 py-2 text-xs font-mono text-slate-800 break-all">
                  {referralShareUrl}
                </p>
                <SocialShare
                  url={referralShareUrl}
                  title="Grow B2B Sales With Sales as a Service"
                  summary="We use Sales as a Service for AI-assisted B2B buyer discovery, outreach, and pipeline tracking."
                />

                <div className="mt-6">
                  <h4 className="mb-2 text-xs font-bold uppercase text-slate-500">
                    Referral Ledger ({referrals.length})
                  </h4>
                  {referrals.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No businesses have registered with your referral code yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 border-t border-slate-100">
                      {referrals.map((ref) => (
                        <div key={ref.referralId} className="flex items-center justify-between py-2.5 text-xs">
                          <span>{ref.referredEmail}</span>
                          <div className="flex items-center gap-2">
                            <Badge variant={statusToBadgeVariant(ref.status)}>{ref.status}</Badge>
                            {Number(ref.rewardAmount) > 0 && (
                              <span className="font-bold text-emerald-700 tabular-nums">
                                +{formatCurrency(ref.rewardAmount)}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {tab === 'FEEDBACK' && (
            <Card
              title="Submit Verified Client Feedback"
              subtitle="Only verified active client submissions are eligible for publication."
            >
              <form onSubmit={handleSubmitReview} className="max-w-xl space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={reviewForm.authorName}
                      onChange={(e) =>
                        setReviewForm({ ...reviewForm, authorName: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Job Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Managing Director"
                      value={reviewForm.authorTitle}
                      onChange={(e) =>
                        setReviewForm({ ...reviewForm, authorTitle: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Solution Used</label>
                    <select
                      value={reviewForm.serviceSlug}
                      onChange={(e) =>
                        setReviewForm({ ...reviewForm, serviceSlug: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      {services.map((s) => (
                        <option key={s.slug} value={s.slug}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">Rating (1–5)</label>
                    <select
                      value={reviewForm.rating}
                      onChange={(e) =>
                        setReviewForm({ ...reviewForm, rating: Number(e.target.value) })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} Stars
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Your Experience *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reviewForm.quoteText}
                    onChange={(e) => setReviewForm({ ...reviewForm, quoteText: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <Button type="submit" isLoading={reviewBusy}>
                  Submit for Verification
                </Button>
              </form>
            </Card>
          )}

          {tab === 'SUPPORT' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Card title="Open Support Ticket">
                  <form onSubmit={handleCreateTicket} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">Subject *</label>
                      <input
                        type="text"
                        required
                        value={ticketForm.subject}
                        onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={ticketForm.category}
                        onChange={(e) =>
                          setTicketForm({ ...ticketForm, category: e.target.value })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      >
                        <option value="GENERAL">General</option>
                        <option value="CAMPAIGN">Campaign</option>
                        <option value="BILLING">Billing</option>
                        <option value="TECHNICAL">Technical</option>
                      </select>
                      <select
                        value={ticketForm.priority}
                        onChange={(e) =>
                          setTicketForm({ ...ticketForm, priority: e.target.value })
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                    </div>
                    <textarea
                      rows={4}
                      required
                      value={ticketForm.message}
                      onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                      placeholder="Describe your request..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                    <Button type="submit" isLoading={ticketBusy} className="w-full">
                      Submit Ticket
                    </Button>
                  </form>
                </Card>
              </div>

              <div className="lg:col-span-7">
                <Card title="Your Support Tickets">
                  {tickets.length === 0 ? (
                    <EmptyState
                      title="No Tickets"
                      description="Need help adjusting targeting or billing? Open a ticket on the left."
                    />
                  ) : (
                    <div className="space-y-3">
                      {tickets.map((t) => (
                        <div key={t.ticketId} className="rounded-xl border border-slate-200 p-4 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900">{t.subject}</p>
                            <Badge variant={statusToBadgeVariant(t.status)}>{t.status}</Badge>
                          </div>
                          <p className="mt-1.5 text-slate-600">{t.message}</p>
                          {t.adminResponse && (
                            <p className="mt-2 rounded-lg bg-indigo-50 p-2.5 text-indigo-950">
                              <strong>Ops Response:</strong> {t.adminResponse}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          )}

          {tab === 'SECURITY' && (
            <Card title="Change Account Password">
              <form onSubmit={handleChangePassword} className="max-w-md space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    New Password (min 8 chars, letters &amp; numbers)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <Button type="submit" isLoading={pwBusy}>
                  Update Password
                </Button>
              </form>
            </Card>
          )}
        </>
      )}
    </PortalLayout>
  );
};
