import React, { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Eye, Mail, PauseCircle, PlayCircle } from 'lucide-react';
import { formatDateTime, isTruthy } from '../../config/constants';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type { CampaignRecord, OutreachLog } from '../../types';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingState,
  Modal,
  PageHeader,
  statusToBadgeVariant,
} from '../../components/ui/CommonUI';

export const ClientCampaignsPage: React.FC = () => {
  const { showToast, confirmAction } = useToast();

  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [logs, setLogs] = useState<OutreachLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [inspectCamp, setInspectCamp] = useState<CampaignRecord | null>(null);
  const [busyId, setBusyId] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await callApi<{ campaigns: CampaignRecord[]; logs: OutreachLog[] }>(
        'campaigns.list'
      );
      setCampaigns(res.campaigns || []);
      setLogs(res.logs || []);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to load campaigns.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleApprove = async (camp: CampaignRecord) => {
    const ok = await confirmAction({
      title: 'Approve Outreach Sequence',
      message: `Confirm approval for "${camp.campaignName}"? Once both you and our Admin approve, scheduled emails will dispatch to your approved prospects.`,
      confirmLabel: 'Approve Campaign',
    });
    if (!ok) return;

    setBusyId(camp.campaignId);
    try {
      const res = await callApi<{ campaign: CampaignRecord }>('campaigns.approve', {
        campaignId: camp.campaignId,
      });
      setCampaigns((prev) =>
        prev.map((c) => (c.campaignId === camp.campaignId ? res.campaign : c))
      );
      showToast('Campaign approved.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Approval failed.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleToggle = async (camp: CampaignRecord, desired: 'ACTIVE' | 'PAUSED') => {
    setBusyId(camp.campaignId);
    try {
      const res = await callApi<{ campaign: CampaignRecord }>('campaigns.toggleStatus', {
        campaignId: camp.campaignId,
        status: desired,
      });
      setCampaigns((prev) =>
        prev.map((c) => (c.campaignId === camp.campaignId ? res.campaign : c))
      );
      showToast(`Campaign ${desired === 'ACTIVE' ? 'resumed' : 'paused'}.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Status update failed.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const copyScript = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied to clipboard.`, 'success');
    } catch {
      showToast('Unable to copy text.', 'warning');
    }
  };

  return (
    <PortalLayout mode="client">
      <PageHeader
        title="Campaigns & Multi-Channel Outreach"
        subtitle="Inspect email sequences and LinkedIn/WhatsApp/Call scripts. Dual approval is enforced before any outreach sends."
      />

      {loading ? (
        <LoadingState rows={4} label="Loading outreach campaigns and logs..." />
      ) : (
        <div className="space-y-6">
          <AlertBanner variant="info">
            Every campaign requires both <strong>Client Approval</strong> and{' '}
            <strong>Admin Approval</strong> before automated dispatch begins.
          </AlertBanner>

          {/* Campaigns List */}
          {campaigns.length === 0 ? (
            <EmptyState
              title="No Outreach Campaigns Drafted Yet"
              description="Once your ICP brief is approved, our operations team will prepare personalized multi-step sequences here for your review."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {campaigns.map((camp) => {
                const clientOk = isTruthy(camp.clientApproved);
                const adminOk = isTruthy(camp.adminApproved);
                return (
                  <Card
                    key={camp.campaignId}
                    title={camp.campaignName}
                    subtitle={`Objective: ${camp.objective} • Limit: ${camp.dailySendLimit}/day`}
                    actions={
                      <Badge variant={statusToBadgeVariant(camp.status)}>{camp.status}</Badge>
                    }
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-2 text-xs">
                        <Badge variant={clientOk ? 'success' : 'warning'}>
                          Client Approval: {clientOk ? 'Approved' : 'Pending'}
                        </Badge>
                        <Badge variant={adminOk ? 'success' : 'warning'}>
                          Admin Approval: {adminOk ? 'Approved' : 'Pending'}
                        </Badge>
                      </div>

                      <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
                        <p className="font-semibold text-slate-900">
                          Step 1 Subject: {camp.step1Subject}
                        </p>
                        <p className="mt-1 line-clamp-2 text-slate-600">{camp.step1Body}</p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setInspectCamp(camp)}
                        >
                          <Eye className="h-4 w-4" />
                          Inspect Copy &amp; Scripts
                        </Button>

                        <div className="flex gap-2">
                          {!clientOk && (
                            <Button
                              size="sm"
                              isLoading={busyId === camp.campaignId}
                              onClick={() => void handleApprove(camp)}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              Approve Sequence
                            </Button>
                          )}
                          {camp.status === 'ACTIVE' && (
                            <Button
                              size="sm"
                              variant="outline"
                              isLoading={busyId === camp.campaignId}
                              onClick={() => void handleToggle(camp, 'PAUSED')}
                            >
                              <PauseCircle className="h-4 w-4" />
                              Pause
                            </Button>
                          )}
                          {camp.status === 'PAUSED' && clientOk && adminOk && (
                            <Button
                              size="sm"
                              variant="secondary"
                              isLoading={busyId === camp.campaignId}
                              onClick={() => void handleToggle(camp, 'ACTIVE')}
                            >
                              <PlayCircle className="h-4 w-4" />
                              Resume
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Outreach & Reply Triage Logs */}
          <Card title="Recent Outreach & AI Reply Triage Log">
            {logs.length === 0 ? (
              <EmptyState
                icon={<Mail className="h-6 w-6" />}
                title="No Emails Sent Yet"
                description="Once campaigns are active and prospects are approved, outbound emails and classified replies appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 uppercase text-slate-500">
                      <th className="py-2.5 pr-3">Direction</th>
                      <th className="py-2.5 pr-3">Step</th>
                      <th className="py-2.5 pr-3">Subject &amp; Snippet</th>
                      <th className="py-2.5 pr-3">AI Intent</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logs.map((l) => (
                      <tr key={l.logId}>
                        <td className="py-3 pr-3">
                          <Badge variant={l.direction === 'INBOUND' ? 'teal' : 'primary'}>
                            {l.direction}
                          </Badge>
                        </td>
                        <td className="py-3 pr-3 font-medium">Step {l.stepNumber}</td>
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-slate-900">{l.subject}</p>
                          <p className="line-clamp-1 text-slate-500">{l.bodySnippet}</p>
                          {l.aiSuggestedReply && (
                            <p className="mt-1 rounded bg-teal-50 px-2 py-1 text-[11px] text-teal-900">
                              <strong>AI Suggested Reply:</strong> {l.aiSuggestedReply}
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-3">
                          <Badge variant={statusToBadgeVariant(l.aiIntent)}>{l.aiIntent}</Badge>
                        </td>
                        <td className="py-3 pr-3">{l.deliveryStatus}</td>
                        <td className="py-3 text-slate-500">{formatDateTime(l.timestamp)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Inspect Full Sequence & Multi-Channel Scripts Modal */}
      <Modal
        open={Boolean(inspectCamp)}
        onClose={() => setInspectCamp(null)}
        title={inspectCamp?.campaignName || 'Sequence Preview'}
        maxWidth="max-w-3xl"
      >
        {inspectCamp && (
          <div className="space-y-5 text-sm">
            {[
              { step: 'Step 1 (Initial Email)', subj: inspectCamp.step1Subject, body: inspectCamp.step1Body },
              {
                step: `Step 2 (Follow-Up after ${inspectCamp.step2DelayDays} days)`,
                subj: inspectCamp.step2Subject,
                body: inspectCamp.step2Body,
              },
              {
                step: `Step 3 (Final Follow-Up after ${inspectCamp.step3DelayDays} days)`,
                subj: inspectCamp.step3Subject,
                body: inspectCamp.step3Body,
              },
            ].map((s) => (
              <div key={s.step} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-indigo-900">{s.step}</p>
                <p className="mt-1 font-semibold text-slate-900">Subject: {s.subj || '—'}</p>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                  {s.body || 'No content'}
                </pre>
              </div>
            ))}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { label: 'LinkedIn Script', val: inspectCamp.linkedinScript },
                { label: 'WhatsApp Script', val: inspectCamp.whatsappScript },
                { label: 'Call Opener Script', val: inspectCamp.callScript },
              ].map((ch) => (
                <div key={ch.label} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{ch.label}</span>
                    {ch.val && (
                      <button
                        type="button"
                        onClick={() => void copyScript(ch.label, ch.val)}
                        className="text-indigo-800 hover:text-indigo-950"
                        title="Copy script"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-xs text-slate-600">
                    {ch.val || 'Not provided.'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </PortalLayout>
  );
};
