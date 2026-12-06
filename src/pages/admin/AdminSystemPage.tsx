import React, { useEffect, useState } from 'react';
import {
  Activity,
  LifeBuoy,
  Megaphone,
  Play,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatDateTime } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type {
  AuditLogRecord,
  AutomationLogRecord,
  EnquiryRecord,
  MarketingSubscriber,
  QuotaDiagnostics,
  ReferralRecord,
  SettingRecord,
  SupportTicket,
} from '../../types';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingState,
  PageHeader,
  statusToBadgeVariant,
} from '../../components/ui/CommonUI';

export const AdminSystemPage: React.FC = () => {
  const { isAdmin, refreshPublicData } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<
    'AUTOMATION' | 'AI_STUDIO' | 'GROWTH' | 'SUPPORT' | 'AUDIT' | 'SETTINGS'
  >('AUTOMATION');
  const [loading, setLoading] = useState(true);

  const [autoLogs, setAutoLogs] = useState<AutomationLogRecord[]>([]);
  const [quotas, setQuotas] = useState<QuotaDiagnostics | null>(null);
  const [runningJob, setRunningJob] = useState('');

  // AI Studio
  const [aiSubject, setAiSubject] = useState('');
  const [aiBody, setAiBody] = useState('');
  const [aiOutput, setAiOutput] = useState<Record<string, unknown> | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  // Growth
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [subscribers, setSubscribers] = useState<MarketingSubscriber[]>([]);
  const [broadcastSubject, setBroadcastSubject] = useState('');
  const [broadcastHtml, setBroadcastHtml] = useState('');
  const [broadcastBusy, setBroadcastBusy] = useState(false);

  // Support
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [ticketReplyMap, setTicketReplyMap] = useState<Record<string, string>>({});

  // Audit & Settings
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [settingsList, setSettingsList] = useState<SettingRecord[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);

  const loadSystemData = async () => {
    setLoading(true);
    try {
      const [aRes, eRes, rRes, tRes] = await Promise.all([
        callApi<{ logs: AutomationLogRecord[]; quotas: QuotaDiagnostics }>('automation.getLogs'),
        callApi<{ enquiries: EnquiryRecord[] }>('admin.listEnquiries'),
        callApi<{ referrals: ReferralRecord[] }>('admin.listReferrals'),
        callApi<{ tickets: SupportTicket[] }>('support.list'),
      ]);
      setAutoLogs(aRes.logs || []);
      setQuotas(aRes.quotas || null);
      setEnquiries(eRes.enquiries || []);
      setReferrals(rRes.referrals || []);
      setTickets(tRes.tickets || []);

      if (isAdmin) {
        const [subRes, audRes, setRes] = await Promise.all([
          callApi<{ subscribers: MarketingSubscriber[] }>('marketing.listSubscribers'),
          callApi<{ logs: AuditLogRecord[] }>('audit.list'),
          callApi<{ settings: SettingRecord[] }>('settings.listAll'),
        ]);
        setSubscribers(subRes.subscribers || []);
        setAuditLogs(audRes.logs || []);
        setSettingsList(setRes.settings || []);
      }
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to load system data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSystemData();
  }, [isAdmin]);

  const handleRunJob = async (jobName: string, label: string) => {
    const ok = await confirmAction({
      title: `Run ${label}`,
      message: `Execute "${jobName}" now? All quota limits and approval gates remain strictly enforced.`,
      confirmLabel: 'Run Now',
    });
    if (!ok) return;

    setRunningJob(jobName);
    try {
      const res = await callApi<{ result: Record<string, unknown> }>('automation.runJob', {
        jobName,
      });
      showToast(`${label} completed: ${JSON.stringify(res.result)}`, 'success');
      await loadSystemData();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Job failed.', 'error');
    } finally {
      setRunningJob('');
    }
  };

  const handleRunAiReplyClassify = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiBusy(true);
    try {
      const res = await callApi<{ output: Record<string, unknown> }>('ai.studioRun', {
        taskType: 'REPLY_CLASSIFY',
        subject: aiSubject,
        text: aiBody,
      });
      setAiOutput(res.output);
      showToast('Reply classified by Gemini.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'AI classification failed.', 'error');
    } finally {
      setAiBusy(false);
    }
  };

  const handleEnquiryStatus = async (enquiryId: string, status: string) => {
    try {
      await callApi('admin.updateEnquiryStatus', { enquiryId, status });
      setEnquiries((prev) =>
        prev.map((x) => (x.enquiryId === enquiryId ? { ...x, status } : x))
      );
      showToast('Enquiry status updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Update failed.', 'error');
    }
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await confirmAction({
      title: 'Send Marketing Broadcast',
      message: 'Send this email to subscribed recipients within safe daily Gmail quota limits?',
      confirmLabel: 'Send Broadcast',
    });
    if (!ok) return;

    setBroadcastBusy(true);
    try {
      const res = await callApi<{ sentCount: number }>('marketing.sendBroadcast', {
        subject: broadcastSubject,
        bodyHtml: broadcastHtml,
      });
      setBroadcastSubject('');
      setBroadcastHtml('');
      showToast(`Broadcast sent to ${res.sentCount} subscriber(s).`, 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Broadcast failed.', 'error');
    } finally {
      setBroadcastBusy(false);
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    const resp = ticketReplyMap[ticketId];
    if (!resp || !resp.trim()) {
      showToast('Please enter a response before resolving.', 'warning');
      return;
    }
    try {
      const res = await callApi<{ ticket: SupportTicket }>('support.respond', {
        ticketId,
        status: 'RESOLVED',
        adminResponse: resp.trim(),
      });
      setTickets((prev) => prev.map((t) => (t.ticketId === ticketId ? res.ticket : t)));
      showToast('Ticket resolved and client notified.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to update ticket.', 'error');
    }
  };

  const handleSettingChange = (key: string, value: string) => {
    setSettingsList((prev) =>
      prev.map((s) => (s.key === key ? { ...s, value } : s))
    );
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await callApi('settings.save', { settings: settingsList });
      await refreshPublicData();
      showToast('Settings saved and public configuration refreshed.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Save failed.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <PortalLayout mode="admin">
      <PageHeader
        title="Automation, AI Studio & System Controls"
        subtitle="Control scheduled triggers, test Gemini classification, manage enquiries & support, and configure Hero media."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'AUTOMATION', label: 'Automation Centre', icon: Activity },
          { id: 'AI_STUDIO', label: 'AI Studio', icon: Sparkles },
          { id: 'GROWTH', label: `Enquiries & Growth (${enquiries.length})`, icon: Megaphone },
          { id: 'SUPPORT', label: `Support (${tickets.length})`, icon: LifeBuoy },
          ...(isAdmin
            ? [
                { id: 'AUDIT', label: 'Audit Logs', icon: ShieldCheck },
                { id: 'SETTINGS', label: 'Settings & Hero Media', icon: Settings },
              ]
            : []),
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
        <LoadingState rows={5} label="Loading system diagnostics..." />
      ) : (
        <>
          {tab === 'AUTOMATION' && (
            <div className="space-y-6">
              {quotas && (
                <AlertBanner variant="info">
                  Remaining Gmail Daily Quota: <strong>{quotas.remainingGmailQuota}</strong> • Safe
                  Campaign Allowance: <strong>{quotas.campaignAllowanceRemaining}</strong> • Gemini:{' '}
                  <strong>{quotas.geminiConfigured ? 'Configured' : 'Not Set'}</strong>
                </AlertBanner>
              )}

              {isAdmin && (
                <Card title="Manual Batch & Trigger Controls">
                  <div className="flex flex-wrap gap-3">
                    {[
                      { job: 'installAutomationTriggers', label: 'Install 4 Master Triggers' },
                      { job: 'runOutreachDispatcherJob', label: 'Run Outreach Batch' },
                      { job: 'runReplyTriageJob', label: 'Run Reply Triage' },
                      { job: 'runDailyMorningOpsJob', label: 'Run Morning Reminders' },
                      { job: 'runDailyBackupJob', label: 'Backup DB to Drive' },
                    ].map((btn) => (
                      <Button
                        key={btn.job}
                        size="sm"
                        variant={btn.job === 'installAutomationTriggers' ? 'primary' : 'outline'}
                        isLoading={runningJob === btn.job}
                        onClick={() => void handleRunJob(btn.job, btn.label)}
                      >
                        <Play className="h-3.5 w-3.5" /> {btn.label}
                      </Button>
                    ))}
                  </div>
                </Card>
              )}

              <Card title="Automation Execution Logs">
                {autoLogs.length === 0 ? (
                  <EmptyState
                    title="No Automation Runs Logged"
                    description="Install triggers or run a manual batch above to see execution traces."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 uppercase text-slate-500">
                          <th className="py-2.5 pr-3">Timestamp</th>
                          <th className="py-2.5 pr-3">Job Name</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 pr-3">Items</th>
                          <th className="py-2.5 pr-3">Duration</th>
                          <th className="py-2.5">Message</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {autoLogs.map((l) => (
                          <tr key={l.runId}>
                            <td className="py-2.5 pr-3 text-slate-500">
                              {formatDateTime(l.timestamp)}
                            </td>
                            <td className="py-2.5 pr-3 font-semibold">{l.jobName}</td>
                            <td className="py-2.5 pr-3">
                              <Badge variant={statusToBadgeVariant(l.status)}>{l.status}</Badge>
                            </td>
                            <td className="py-2.5 pr-3 tabular-nums">{l.itemsProcessed}</td>
                            <td className="py-2.5 pr-3 tabular-nums">{l.durationMs} ms</td>
                            <td className="py-2.5 text-slate-600">{l.message}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          )}

          {tab === 'AI_STUDIO' && (
            <Card
              title="AI Operations Studio — Reply Classifier"
              subtitle="Paste a prospect email reply to classify intent and draft a human-reviewable response via Gemini."
            >
              <form onSubmit={handleRunAiReplyClassify} className="space-y-4">
                <input
                  type="text"
                  placeholder="Original Email Subject"
                  value={aiSubject}
                  onChange={(e) => setAiSubject(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  placeholder="Paste inbound prospect reply text..."
                  value={aiBody}
                  onChange={(e) => setAiBody(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <Button type="submit" variant="secondary" isLoading={aiBusy}>
                  <Sparkles className="h-4 w-4" /> Classify With Gemini
                </Button>
              </form>

              {aiOutput && (
                <pre className="mt-5 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-teal-200">
                  {JSON.stringify(aiOutput, null, 2)}
                </pre>
              )}
            </Card>
          )}

          {tab === 'GROWTH' && (
            <div className="space-y-6">
              <Card title={`Public Enquiries (${enquiries.length})`}>
                {enquiries.length === 0 ? (
                  <EmptyState
                    title="No Enquiries Yet"
                    description="Contact form submissions will appear here."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[740px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 uppercase text-slate-500">
                          <th className="py-2.5 pr-3">Contact</th>
                          <th className="py-2.5 pr-3">Company &amp; Industry</th>
                          <th className="py-2.5 pr-3">Message</th>
                          <th className="py-2.5 pr-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {enquiries.map((enq) => (
                          <tr key={enq.enquiryId}>
                            <td className="py-3 pr-3">
                              <p className="font-bold text-slate-900">{enq.name}</p>
                              <p className="text-slate-500">{enq.email}</p>
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-semibold">{enq.company}</p>
                              <p className="text-slate-500">{enq.industry}</p>
                            </td>
                            <td className="py-3 pr-3 max-w-xs text-slate-600">{enq.message}</td>
                            <td className="py-3 pr-3">
                              <select
                                value={enq.status}
                                onChange={(e) =>
                                  void handleEnquiryStatus(enq.enquiryId, e.target.value)
                                }
                                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                              >
                                <option value="NEW">NEW</option>
                                <option value="CONTACTED">CONTACTED</option>
                                <option value="CONVERTED">CONVERTED</option>
                                <option value="CLOSED">CLOSED</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card title={`Referrals Ledger (${referrals.length})`}>
                  {referrals.length === 0 ? (
                    <p className="text-xs text-slate-500">No client referrals tracked yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-xs">
                      {referrals.map((r) => (
                        <div key={r.referralId} className="flex justify-between py-2.5">
                          <span>
                            Code <strong>{r.referralCode}</strong> -&gt; {r.referredEmail}
                          </span>
                          <Badge variant={statusToBadgeVariant(r.status)}>{r.status}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                {isAdmin && (
                  <Card
                    title={`Marketing Broadcast (${
                      subscribers.filter((s) => s.status === 'SUBSCRIBED').length
                    } active subscribers)`}
                  >
                    <form onSubmit={handleBroadcast} className="space-y-3">
                      <input
                        type="text"
                        required
                        placeholder="Email Subject *"
                        value={broadcastSubject}
                        onChange={(e) => setBroadcastSubject(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <textarea
                        rows={4}
                        required
                        placeholder="HTML email body..."
                        value={broadcastHtml}
                        onChange={(e) => setBroadcastHtml(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                      <Button type="submit" size="sm" isLoading={broadcastBusy}>
                        Send Safe Broadcast (Max 25/batch)
                      </Button>
                    </form>
                  </Card>
                )}
              </div>
            </div>
          )}

          {tab === 'SUPPORT' && (
            <Card title="Client Support Tickets">
              {tickets.length === 0 ? (
                <EmptyState title="No Support Tickets" description="All clear!" />
              ) : (
                <div className="space-y-4">
                  {tickets.map((t) => (
                    <div key={t.ticketId} className="rounded-xl border border-slate-200 p-4 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-slate-900">
                          {t.subject} <span className="text-xs font-normal text-slate-500">({t.category})</span>
                        </p>
                        <Badge variant={statusToBadgeVariant(t.status)}>{t.status}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{t.message}</p>
                      {t.adminResponse ? (
                        <p className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-800">
                          <strong>Resolved:</strong> {t.adminResponse}
                        </p>
                      ) : (
                        <div className="mt-3 flex gap-2">
                          <input
                            type="text"
                            placeholder="Write resolution response..."
                            value={ticketReplyMap[t.ticketId] || ''}
                            onChange={(e) =>
                              setTicketReplyMap({
                                ...ticketReplyMap,
                                [t.ticketId]: e.target.value,
                              })
                            }
                            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                          />
                          <Button size="sm" onClick={() => void handleResolveTicket(t.ticketId)}>
                            Resolve
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'AUDIT' && isAdmin && (
            <Card title="Immutable Security Audit Logs">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 uppercase text-slate-500">
                      <th className="py-2.5 pr-3">Timestamp</th>
                      <th className="py-2.5 pr-3">Actor &amp; Role</th>
                      <th className="py-2.5 pr-3">Action</th>
                      <th className="py-2.5 pr-3">Target</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((a) => (
                      <tr key={a.auditId}>
                        <td className="py-2.5 pr-3 text-slate-500">{formatDateTime(a.timestamp)}</td>
                        <td className="py-2.5 pr-3">
                          {a.actorUserId} ({a.actorRole})
                        </td>
                        <td className="py-2.5 pr-3 font-semibold">{a.action}</td>
                        <td className="py-2.5 pr-3">
                          {a.targetEntity} {a.targetId}
                        </td>
                        <td className="py-2.5">
                          <Badge variant={statusToBadgeVariant(a.status)}>{a.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === 'SETTINGS' && isAdmin && (
            <Card
              title="Platform, Hero Media & Social Configuration"
              subtitle="Set HERO_MEDIA_MODE to VIDEO or IMAGE and paste a HERO_MEDIA_URL to customize the homepage scrolled hero."
            >
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {settingsList.map((s) => (
                    <div key={s.key} className="rounded-xl border border-slate-200 p-3.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-900">{s.key}</label>
                        <Badge variant="neutral">{s.category}</Badge>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">{s.description}</p>
                      {s.key === 'HERO_MEDIA_MODE' ? (
                        <select
                          value={s.value}
                          onChange={(e) => handleSettingChange(s.key, e.target.value)}
                          className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                        >
                          <option value="SHOWCASE">SHOWCASE (Interactive 5-Stage)</option>
                          <option value="VIDEO">VIDEO (Scrolled Video Frame)</option>
                          <option value="IMAGE">IMAGE (Scrolled Parallax Image)</option>
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={s.value}
                          onChange={(e) => handleSettingChange(s.key, e.target.value)}
                          className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                        />
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-end">
                  <Button type="submit" isLoading={savingSettings}>
                    <Save className="h-4 w-4" /> Save All Settings
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </>
      )}
    </PortalLayout>
  );
};
