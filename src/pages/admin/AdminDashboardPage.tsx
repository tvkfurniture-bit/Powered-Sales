import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  DollarSign,
  Mail,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { formatCurrency, ROUTES } from '../../config/constants';
import { ApiClientError, callApi } from '../../services/api';
import type { AdminOverviewData } from '../../types';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  LoadingState,
  PageHeader,
  StatCard,
} from '../../components/ui/CommonUI';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await callApi<AdminOverviewData>('admin.getOverview');
      setData(res);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  return (
    <PortalLayout mode="admin">
      <PageHeader
        title="Admin Command Centre"
        subtitle="Platform financials, operational pipeline health, 60–90 day growth metrics, and free-tier quotas."
        actions={
          <Button variant="outline" size="sm" onClick={() => void loadOverview()}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        }
      />

      {loading ? (
        <LoadingState rows={5} label="Aggregating platform metrics..." />
      ) : errorMsg ? (
        <AlertBanner variant="error" title="Overview Unavailable">
          {errorMsg}
        </AlertBanner>
      ) : !data ? null : (
        <div className="space-y-6">
          {!data.quotas.geminiConfigured && (
            <AlertBanner variant="warning" title="Gemini API Key Not Set">
              Add <code>GEMINI_API_KEY</code> in Apps Script Project Settings -&gt; Script
              Properties to enable AI ICP synthesis, prospect scoring, and reply triage.
            </AlertBanner>
          )}

          {data.operations.newEnquiries > 0 && (
            <AlertBanner variant="info" title="New Public Enquiries Waiting">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  There are <strong>{data.operations.newEnquiries}</strong> new public enquiries to
                  follow up on.
                </span>
                <Button size="sm" onClick={() => navigate(ROUTES.ADMIN_SYSTEM)}>
                  Review Enquiries
                </Button>
              </div>
            </AlertBanner>
          )}

          {/* Financial KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Collected Revenue (Paid)"
              value={formatCurrency(data.financials.paidRevenue)}
              helper={`Pending Invoices: ${formatCurrency(data.financials.pendingRevenue)}`}
              icon={<DollarSign className="h-5 w-5" />}
              accent="emerald"
            />
            <StatCard
              label="Operating Expenses"
              value={formatCurrency(data.financials.totalExpenses)}
              helper={`${data.financials.activeSubscriptions} active subscriptions`}
              icon={<Wallet className="h-5 w-5" />}
              accent="rose"
            />
            <StatCard
              label="Deterministic Net Profit"
              value={formatCurrency(data.financials.netProfit)}
              helper="Paid Revenue minus Logged Expenses"
              icon={<TrendingUp className="h-5 w-5" />}
              accent="indigo"
            />
            <StatCard
              label="Client Revenue Attributed"
              value={formatCurrency(data.financials.totalClientRevenueAttributed)}
              helper="Verified closed-won client orders"
              icon={<Building2 className="h-5 w-5" />}
              accent="teal"
            />
          </div>

          {/* Operational & Quota Diagnostics */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Card
                title="Operations & 60–90 Day Growth Metrics"
                subtitle="Measured strictly from live verified platform records."
              >
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Clients (Active / Total)</p>
                    <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                      {data.operations.activeClients} / {data.operations.totalClients}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Prospects &amp; Meetings</p>
                    <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                      {data.operations.totalProspects} / {data.operations.appointmentsTotal}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Positive Reply Rate</p>
                    <p className="mt-1 text-lg font-bold text-teal-700 tabular-nums">
                      {data.growthExperiments.positiveReplyRatePct}%
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Meeting Conversion Rate</p>
                    <p className="mt-1 text-lg font-bold text-indigo-900 tabular-nums">
                      {data.growthExperiments.meetingConversionPct}%
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span>
                    Referrals Converted: <strong>{data.growthExperiments.referralsConverted}</strong>{' '}
                    / {data.growthExperiments.referralsTotal}
                  </span>
                  <span>
                    Emails Sent / Replies: <strong>{data.operations.outboundSent}</strong> /{' '}
                    {data.operations.inboundReplies}
                  </span>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-6">
              <Card
                title="Google Free-Tier Quota Diagnostics"
                subtitle="Live safeguards preventing daily Gmail or Gemini exhaustion."
                actions={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(ROUTES.ADMIN_SYSTEM)}
                  >
                    Automation Centre
                  </Button>
                }
              >
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                    <span className="inline-flex items-center gap-2 text-slate-700">
                      <Mail className="h-4 w-4 text-indigo-800" />
                      Remaining Google Daily Email Quota
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {data.quotas.remainingGmailQuota}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                    <span className="inline-flex items-center gap-2 text-slate-700">
                      <Activity className="h-4 w-4 text-teal-600" />
                      Safe Campaign Allowance Remaining Today
                    </span>
                    <span className="font-bold text-teal-700 tabular-nums">
                      {data.quotas.campaignAllowanceRemaining} / {data.quotas.configuredDailyCap}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                    <span className="inline-flex items-center gap-2 text-slate-700">
                      <ShieldAlert className="h-4 w-4 text-amber-600" />
                      Gemini Free-Tier AI Status
                    </span>
                    <Badge variant={data.quotas.geminiConfigured ? 'success' : 'warning'}>
                      {data.quotas.geminiConfigured ? 'Configured' : 'Not Configured'}
                    </Badge>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Command Shortcuts */}
          <Card title="Operational Modules">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Button variant="outline" onClick={() => navigate(ROUTES.ADMIN_CLIENTS_TASKS)}>
                Approve Clients &amp; Tasks
              </Button>
              <Button variant="outline" onClick={() => navigate(ROUTES.ADMIN_PIPELINE_OPS)}>
                Manage Leads &amp; Campaigns
              </Button>
              <Button variant="outline" onClick={() => navigate(ROUTES.ADMIN_FINANCE)}>
                Verify Orders, Expenses &amp; Invoices
              </Button>
              <Button variant="outline" onClick={() => navigate(ROUTES.ADMIN_SERVICES)}>
                Edit Service Catalogue
              </Button>
            </div>
          </Card>
        </div>
      )}
    </PortalLayout>
  );
};
