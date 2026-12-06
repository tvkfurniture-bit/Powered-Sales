import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Mail,
  RefreshCw,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { formatCurrency, formatDateTime, ROUTES } from '../../config/constants';
import { ApiClientError, callApi } from '../../services/api';
import type { ClientDashboardData } from '../../types';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingState,
  PageHeader,
  StatCard,
  statusToBadgeVariant,
} from '../../components/ui/CommonUI';

export const ClientDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<ClientDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await callApi<ClientDashboardData>('client.getDashboard');
      setData(res);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const currency = data?.icp?.currency || data?.activeSubscription?.currency || 'USD';

  return (
    <PortalLayout mode="client">
      <PageHeader
        title="Revenue Operations Dashboard"
        subtitle={
          data?.client
            ? `${data.client.companyName} • Status: ${data.client.onboardingStatus}`
            : 'Real-time visibility into your B2B customer acquisition pipeline.'
        }
        actions={
          <Button variant="outline" size="sm" onClick={() => void loadDashboard()}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        }
      />

      {loading ? (
        <LoadingState rows={4} label="Loading your pipeline metrics..." />
      ) : errorMsg ? (
        <AlertBanner variant="error" title="Failed to Load Dashboard">
          {errorMsg}
        </AlertBanner>
      ) : !data ? null : (
        <div className="space-y-6">
          {/* Actionable Alerts */}
          {!data.icp && (
            <AlertBanner variant="warning" title="Complete Your Company & ICP Onboarding Brief">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  Provide your products, pricing, geography, and target buyer profile so AI research
                  and buyer discovery can begin.
                </span>
                <Button size="sm" onClick={() => navigate(ROUTES.CLIENT_ICP)}>
                  Complete ICP Brief <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </AlertBanner>
          )}

          {data.kpis.pendingApprovals > 0 && (
            <AlertBanner variant="info" title="Human Approval Required">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  You have <strong>{data.kpis.pendingApprovals}</strong> prospect(s) or campaign
                  sequences awaiting your sign-off before outreach starts.
                </span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => navigate(ROUTES.CLIENT_PROSPECTS)}>
                    Review Prospects
                  </Button>
                  <Button size="sm" onClick={() => navigate(ROUTES.CLIENT_CAMPAIGNS)}>
                    Review Campaigns
                  </Button>
                </div>
              </div>
            </AlertBanner>
          )}

          {data.kpis.unpaidInvoicesCount > 0 && (
            <AlertBanner variant="warning" title="Pending Invoice Action">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  You have <strong>{data.kpis.unpaidInvoicesCount}</strong> open invoice(s). Submit
                  your payment reference in Billing to activate or maintain service.
                </span>
                <Button size="sm" onClick={() => navigate(ROUTES.CLIENT_BILLING)}>
                  Go to Billing
                </Button>
              </div>
            </AlertBanner>
          )}

          {/* KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Prospects (Approved / Total)"
              value={`${data.kpis.approvedProspects} / ${data.kpis.totalProspects}`}
              helper="ICP-matched B2B contacts"
              icon={<Users className="h-5 w-5" />}
              accent="indigo"
            />
            <StatCard
              label="Outreach & Replies"
              value={`${data.kpis.outboundSent} / ${data.kpis.inboundReplies}`}
              helper="Sent emails vs. inbound replies"
              icon={<Mail className="h-5 w-5" />}
              accent="teal"
            />
            <StatCard
              label="Appointments (Done / Total)"
              value={`${data.kpis.appointmentsCompleted} / ${data.kpis.appointmentsScheduled}`}
              helper="Calendar-synced discovery calls"
              icon={<Calendar className="h-5 w-5" />}
              accent="amber"
            />
            <StatCard
              label="Verified Revenue"
              value={formatCurrency(data.kpis.confirmedRevenue, currency)}
              helper={`Open Quotes: ${formatCurrency(data.kpis.openPipelineValue, currency)}`}
              icon={<TrendingUp className="h-5 w-5" />}
              accent="emerald"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Active Plan & Quotas */}
            <div className="lg:col-span-6">
              <Card
                title="Active Plan & Usage Quotas"
                actions={
                  <Button size="sm" variant="outline" onClick={() => navigate(ROUTES.CLIENT_BILLING)}>
                    Manage Plan
                  </Button>
                }
              >
                {data.activeSubscription ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-base font-bold text-slate-900">
                          {data.activeSubscription.planName}
                        </h4>
                        <p className="text-xs text-slate-500">
                          Period: {data.activeSubscription.startDate} to{' '}
                          {data.activeSubscription.endDate}
                        </p>
                      </div>
                      <Badge variant={statusToBadgeVariant(data.activeSubscription.status)}>
                        {data.activeSubscription.status}
                      </Badge>
                    </div>

                    {Number(data.activeSubscription.leadQuotaTotal) > 0 && (
                      <div>
                        <div className="flex justify-between text-xs font-medium text-slate-600">
                          <span>Qualified Lead Quota</span>
                          <span className="tabular-nums">
                            {data.activeSubscription.leadQuotaUsed} /{' '}
                            {data.activeSubscription.leadQuotaTotal}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            style={{
                              width: `${Math.min(
                                100,
                                (Number(data.activeSubscription.leadQuotaUsed) /
                                  Number(data.activeSubscription.leadQuotaTotal)) *
                                  100
                              )}%`,
                            }}
                            className="h-full rounded-full bg-indigo-900"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <EmptyState
                    title="No Active Subscription"
                    description="Choose a Buyer Discovery, Lead Package, or Growth plan to launch campaigns."
                    action={
                      <Button size="sm" onClick={() => navigate(ROUTES.CLIENT_BILLING)}>
                        Select a Plan
                      </Button>
                    }
                  />
                )}
              </Card>
            </div>

            {/* Upcoming Appointments */}
            <div className="lg:col-span-6">
              <Card
                title="Upcoming Sales Appointments"
                actions={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(ROUTES.CLIENT_APPOINTMENTS)}
                  >
                    All Meetings
                  </Button>
                }
              >
                {data.upcomingAppointments.length === 0 ? (
                  <EmptyState
                    title="No Upcoming Meetings"
                    description="Booked buyer meetings will appear here with Google Calendar details."
                  />
                ) : (
                  <div className="space-y-3">
                    {data.upcomingAppointments.map((apt) => (
                      <div
                        key={apt.appointmentId}
                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{apt.title}</p>
                          <p className="text-xs text-slate-500">
                            {formatDateTime(apt.scheduledStart)} • {apt.attendeesEmail}
                          </p>
                        </div>
                        <Badge variant="teal">Scheduled</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>

          {/* Quick Actions */}
          <Card title="Quick Workspace Actions">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => navigate(ROUTES.CLIENT_ICP)}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer"
              >
                <Target className="h-5 w-5 text-indigo-800" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Update ICP Brief</p>
                  <p className="text-xs text-slate-500">Products, pricing &amp; regions</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.CLIENT_PROSPECTS)}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer"
              >
                <CheckCircle2 className="h-5 w-5 text-teal-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Approve Prospects</p>
                  <p className="text-xs text-slate-500">Review AI fit scores &amp; Kanban</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.CLIENT_REVENUE)}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer"
              >
                <TrendingUp className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Log Quote or Order</p>
                  <p className="text-xs text-slate-500">Track quotes &amp; POs</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.CLIENT_GROWTH_SUPPORT)}
                className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40 cursor-pointer"
              >
                <Users className="h-5 w-5 text-amber-600" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Reports &amp; Referrals</p>
                  <p className="text-xs text-slate-500">PDF summaries &amp; credits</p>
                </div>
              </button>
            </div>
          </Card>
        </div>
      )}
    </PortalLayout>
  );
};
