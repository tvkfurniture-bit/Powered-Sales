import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Plus,
  Send,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import { formatDateTime, isTruthy } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type {
  AppointmentRecord,
  CampaignRecord,
  ClientRecord,
  ProspectRecord,
} from '../../types';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  LoadingState,
  Modal,
  PageHeader,
  statusToBadgeVariant,
} from '../../components/ui/CommonUI';

interface IndustryBenchmark {
  industry: string;
  totalProspects: number;
  contacted: number;
  positiveEngagementPct: number;
  wonCount: number;
}

export const AdminPipelineOpsPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'PROSPECTS' | 'CAMPAIGNS' | 'APPOINTMENTS' | 'BENCHMARKS'>(
    'PROSPECTS'
  );
  const [loading, setLoading] = useState(true);
  const [selectedClientId, setSelectedClientId] = useState('');

  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [prospects, setProspects] = useState<ProspectRecord[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [benchmarks, setBenchmarks] = useState<IndustryBenchmark[]>([]);

  // Modals
  const [prospectModal, setProspectModal] = useState(false);
  const [bulkModal, setBulkModal] = useState(false);
  const [campaignModal, setCampaignModal] = useState(false);
  const [aptModal, setAptModal] = useState(false);

  const [busy, setBusy] = useState(false);
  const [scoringId, setScoringId] = useState('');

  const [pForm, setPForm] = useState({
    clientId: '',
    campaignId: '',
    companyName: '',
    industry: '',
    country: '',
    contactName: '',
    jobTitle: '',
    email: '',
    phone: '',
    website: '',
  });

  const [bulkClientId, setBulkClientId] = useState('');
  const [bulkCampaignId, setBulkCampaignId] = useState('');
  const [bulkCsvText, setBulkCsvText] = useState('');

  const [cForm, setCForm] = useState({
    campaignId: '',
    clientId: '',
    campaignName: '',
    objective: 'Qualified B2B Discovery Calls',
    step1Subject: '',
    step1Body: '',
    step2DelayDays: 3,
    step2Subject: '',
    step2Body: '',
    step3DelayDays: 4,
    step3Subject: '',
    step3Body: '',
    linkedinScript: '',
    whatsappScript: '',
    callScript: '',
    dailySendLimit: 20,
  });

  const [aForm, setAForm] = useState({
    clientId: '',
    prospectId: '',
    title: '',
    scheduledStart: '',
    scheduledEnd: '',
    attendeesEmail: '',
    meetingLink: '',
  });

  const loadAll = async (cid = selectedClientId) => {
    setLoading(true);
    try {
      const filterPayload = cid ? { clientId: cid } : {};
      const [clRes, pRes, cRes, aRes, bRes] = await Promise.all([
        callApi<{ clients: ClientRecord[] }>('admin.listClients'),
        callApi<{ prospects: ProspectRecord[] }>('prospects.list', filterPayload),
        callApi<{ campaigns: CampaignRecord[] }>('campaigns.list', filterPayload),
        callApi<{ appointments: AppointmentRecord[] }>('appointments.list', filterPayload),
        callApi<{ benchmarks: IndustryBenchmark[] }>('admin.getIndustryBenchmarks'),
      ]);
      const cls = clRes.clients || [];
      setClients(cls);
      setProspects(pRes.prospects || []);
      setCampaigns(cRes.campaigns || []);
      setAppointments(aRes.appointments || []);
      setBenchmarks(bRes.benchmarks || []);

      if (cls.length > 0 && !pForm.clientId) {
        setPForm((prev) => ({ ...prev, clientId: cls[0].clientId }));
        setBulkClientId(cls[0].clientId);
        setCForm((prev) => ({ ...prev, clientId: cls[0].clientId }));
        setAForm((prev) => ({ ...prev, clientId: cls[0].clientId }));
      }
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Load failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll(selectedClientId);
  }, [selectedClientId]);

  const clientName = (cid: string) =>
    clients.find((c) => c.clientId === cid)?.companyName || cid;

  const handleSaveProspect = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await callApi('prospects.upsert', pForm);
      setProspectModal(false);
      showToast('Prospect added.', 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Save failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkCsvText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const rows = lines.map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      return {
        companyName: cols[0] || '',
        industry: cols[1] || '',
        country: cols[2] || '',
        contactName: cols[3] || '',
        jobTitle: cols[4] || '',
        email: cols[5] || '',
        phone: cols[6] || '',
        website: cols[7] || '',
      };
    });

    setBusy(true);
    try {
      const res = await callApi<{ importedCount: number; skippedCount: number }>(
        'prospects.bulkImport',
        { clientId: bulkClientId, campaignId: bulkCampaignId, rows }
      );
      setBulkModal(false);
      setBulkCsvText('');
      showToast(
        `Imported ${res.importedCount} prospects (${res.skippedCount} skipped/duplicate).`,
        'success'
      );
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Import failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAiScore = async (prospectId: string) => {
    setScoringId(prospectId);
    try {
      const res = await callApi<{ prospect: ProspectRecord }>('prospects.aiScore', { prospectId });
      setProspects((prev) =>
        prev.map((p) => (p.prospectId === prospectId ? res.prospect : p))
      );
      showToast(`AI Fit Score: ${res.prospect.fitScore}/100`, 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'AI scoring failed.', 'error');
    } finally {
      setScoringId('');
    }
  };

  const handleAiDraftCampaign = async () => {
    if (!cForm.clientId) return;
    setBusy(true);
    try {
      const res = await callApi<{ draft: Record<string, string> }>('campaigns.aiDraft', {
        clientId: cForm.clientId,
        objective: cForm.objective,
      });
      setCForm((prev) => ({
        ...prev,
        step1Subject: res.draft.step1Subject || '',
        step1Body: res.draft.step1Body || '',
        step2Subject: res.draft.step2Subject || '',
        step2Body: res.draft.step2Body || '',
        step3Subject: res.draft.step3Subject || '',
        step3Body: res.draft.step3Body || '',
        linkedinScript: res.draft.linkedinScript || '',
        whatsappScript: res.draft.whatsappScript || '',
        callScript: res.draft.callScript || '',
      }));
      showToast('AI sequence drafted! Review carefully before saving.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'AI drafting failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await callApi('campaigns.save', cForm);
      setCampaignModal(false);
      showToast('Campaign saved & queued for Client + Admin approval.', 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Save failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCampaignApprove = async (campaignId: string) => {
    try {
      await callApi('campaigns.approve', { campaignId });
      showToast('Admin approval recorded.', 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Approval failed.', 'error');
    }
  };

  const handleCreateAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await callApi('appointments.create', {
        ...aForm,
        scheduledStart: new Date(aForm.scheduledStart).toISOString(),
        scheduledEnd: new Date(aForm.scheduledEnd).toISOString(),
      });
      setAptModal(false);
      showToast('Appointment booked and synced to Google Calendar.', 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Booking failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyAppointment = async (apt: AppointmentRecord, qualified: boolean) => {
    try {
      await callApi('appointments.update', {
        appointmentId: apt.appointmentId,
        status: 'COMPLETED',
        verifyQualified: qualified,
      });
      showToast('Appointment verification updated.', 'success');
      await loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Update failed.', 'error');
    }
  };

  return (
    <PortalLayout mode="admin">
      <PageHeader
        title="Leads, Campaigns & Calendar Ops"
        subtitle="Manage buyer discovery lists, Gemini suitability scoring, dual-approved campaigns, and appointments."
        actions={
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            aria-label="Filter by client"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="">All Clients</option>
            {clients.map((c) => (
              <option key={c.clientId} value={c.clientId}>
                {c.companyName}
              </option>
            ))}
          </select>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'PROSPECTS', label: `Prospects (${prospects.length})`, icon: Users },
          { id: 'CAMPAIGNS', label: `Campaigns (${campaigns.length})`, icon: Send },
          { id: 'APPOINTMENTS', label: `Appointments (${appointments.length})`, icon: Calendar },
          { id: 'BENCHMARKS', label: 'Industry Intelligence', icon: BarChart3 },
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
        <LoadingState rows={5} label="Loading pipeline operations..." />
      ) : (
        <>
          {tab === 'PROSPECTS' && (
            <Card
              title="Global Prospect Engine"
              actions={
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setBulkModal(true)}>
                    <Upload className="h-4 w-4" /> Bulk CSV Import
                  </Button>
                  <Button size="sm" onClick={() => setProspectModal(true)}>
                    <Plus className="h-4 w-4" /> Add Prospect
                  </Button>
                </div>
              }
            >
              {prospects.length === 0 ? (
                <EmptyState
                  title="No Prospects Added"
                  description="Add researched B2B buyers individually or via bulk CSV import."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-3 pr-4">Client</th>
                        <th className="py-3 pr-4">Prospect Company</th>
                        <th className="py-3 pr-4">Contact</th>
                        <th className="py-3 pr-4">AI Fit</th>
                        <th className="py-3 pr-4">Client Approval</th>
                        <th className="py-3 pr-4">Stage</th>
                        <th className="py-3 text-right">AI Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {prospects.map((p) => (
                        <tr key={p.prospectId}>
                          <td className="py-3 pr-4 text-xs font-semibold text-indigo-900">
                            {clientName(p.clientId)}
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-slate-900">{p.companyName}</p>
                            <p className="text-xs text-slate-500">
                              {p.industry} • {p.country}
                            </p>
                          </td>
                          <td className="py-3 pr-4 text-xs">
                            <p className="font-medium text-slate-900">{p.contactName}</p>
                            <p className="text-slate-500">{p.email}</p>
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={Number(p.fitScore) >= 70 ? 'success' : 'neutral'}>
                              {p.fitScore}/100
                            </Badge>
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={statusToBadgeVariant(p.clientApproval)}>
                              {p.clientApproval}
                            </Badge>
                          </td>
                          <td className="py-3 pr-4 text-xs font-medium">{p.pipelineStage}</td>
                          <td className="py-3 text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              isLoading={scoringId === p.prospectId}
                              onClick={() => void handleAiScore(p.prospectId)}
                            >
                              <Sparkles className="h-3.5 w-3.5" /> AI Score
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {tab === 'CAMPAIGNS' && (
            <Card
              title="Campaigns & Approval Gate"
              actions={
                <Button size="sm" onClick={() => setCampaignModal(true)}>
                  <Plus className="h-4 w-4" /> Create Campaign
                </Button>
              }
            >
              {campaigns.length === 0 ? (
                <EmptyState
                  title="No Campaigns Created"
                  description="Draft a multi-step sequence using Gemini AI or custom copy."
                />
              ) : (
                <div className="space-y-3">
                  {campaigns.map((c) => (
                    <div
                      key={c.campaignId}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
                    >
                      <div>
                        <p className="text-xs font-bold text-indigo-900">{clientName(c.clientId)}</p>
                        <h4 className="text-base font-bold text-slate-900">{c.campaignName}</h4>
                        <p className="text-xs text-slate-500">Subject: {c.step1Subject}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <Badge variant={statusToBadgeVariant(c.status)}>{c.status}</Badge>
                          <Badge variant={isTruthy(c.clientApproved) ? 'success' : 'warning'}>
                            Client: {isTruthy(c.clientApproved) ? 'Yes' : 'Pending'}
                          </Badge>
                          <Badge variant={isTruthy(c.adminApproved) ? 'success' : 'warning'}>
                            Admin: {isTruthy(c.adminApproved) ? 'Yes' : 'Pending'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!isTruthy(c.adminApproved) && (
                          <Button
                            size="sm"
                            onClick={() => void handleCampaignApprove(c.campaignId)}
                          >
                            <CheckCircle2 className="h-4 w-4" /> Admin Approve
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'APPOINTMENTS' && (
            <Card
              title="Appointments & Qualification Verification"
              actions={
                <Button size="sm" onClick={() => setAptModal(true)}>
                  <Plus className="h-4 w-4" /> Book Appointment
                </Button>
              }
            >
              {appointments.length === 0 ? (
                <EmptyState
                  title="No Appointments"
                  description="Booked buyer discovery meetings will appear here."
                />
              ) : (
                <div className="space-y-3">
                  {appointments.map((a) => (
                    <div
                      key={a.appointmentId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-xs"
                    >
                      <div>
                        <p className="font-bold text-indigo-900">{clientName(a.clientId)}</p>
                        <p className="text-sm font-bold text-slate-900">{a.title}</p>
                        <p className="text-slate-500">
                          {formatDateTime(a.scheduledStart)} • {a.attendeesEmail}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusToBadgeVariant(a.status)}>{a.status}</Badge>
                        {isAdmin && !isTruthy(a.verifiedByAdmin) && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => void handleVerifyAppointment(a, true)}
                          >
                            Verify Qualified
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'BENCHMARKS' && (
            <Card
              title="Verified Industry Intelligence Benchmarks"
              subtitle="Calculated strictly from real platform prospect and deal records."
            >
              {benchmarks.length === 0 ? (
                <EmptyState
                  title="Insufficient Data"
                  description="Industry engagement benchmarks accumulate automatically as prospects move through outreach."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-3 pr-4">Industry</th>
                        <th className="py-3 pr-4">Prospects</th>
                        <th className="py-3 pr-4">Contacted</th>
                        <th className="py-3 pr-4">Positive Engagement %</th>
                        <th className="py-3">Won Orders</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {benchmarks.map((b) => (
                        <tr key={b.industry}>
                          <td className="py-3 pr-4 font-semibold">{b.industry}</td>
                          <td className="py-3 pr-4 tabular-nums">{b.totalProspects}</td>
                          <td className="py-3 pr-4 tabular-nums">{b.contacted}</td>
                          <td className="py-3 pr-4 font-bold text-teal-700 tabular-nums">
                            {b.positiveEngagementPct}%
                          </td>
                          <td className="py-3 font-bold text-emerald-700 tabular-nums">
                            {b.wonCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}
        </>
      )}

      {/* Add Prospect Modal */}
      <Modal open={prospectModal} onClose={() => setProspectModal(false)} title="Add Prospect">
        <form onSubmit={handleSaveProspect} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              required
              value={pForm.clientId}
              onChange={(e) => setPForm({ ...pForm, clientId: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {clients.map((c) => (
                <option key={c.clientId} value={c.clientId}>
                  {c.companyName}
                </option>
              ))}
            </select>
            <select
              value={pForm.campaignId}
              onChange={(e) => setPForm({ ...pForm, campaignId: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Assign Campaign (Optional) --</option>
              {campaigns
                .filter((c) => c.clientId === pForm.clientId)
                .map((c) => (
                  <option key={c.campaignId} value={c.campaignId}>
                    {c.campaignName}
                  </option>
                ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Prospect Company *"
              value={pForm.companyName}
              onChange={(e) => setPForm({ ...pForm, companyName: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Industry"
              value={pForm.industry}
              onChange={(e) => setPForm({ ...pForm, industry: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Decision Maker Name *"
              value={pForm.contactName}
              onChange={(e) => setPForm({ ...pForm, contactName: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Job Title"
              value={pForm.jobTitle}
              onChange={(e) => setPForm({ ...pForm, jobTitle: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Business Email *"
              value={pForm.email}
              onChange={(e) => setPForm({ ...pForm, email: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Country"
              value={pForm.country}
              onChange={(e) => setPForm({ ...pForm, country: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setProspectModal(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={busy}>
              Save Prospect
            </Button>
          </div>
        </form>
      </Modal>

      {/* Bulk CSV Import Modal */}
      <Modal open={bulkModal} onClose={() => setBulkModal(false)} title="Bulk CSV Prospect Import">
        <form onSubmit={handleBulkImport} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              required
              value={bulkClientId}
              onChange={(e) => setBulkClientId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {clients.map((c) => (
                <option key={c.clientId} value={c.clientId}>
                  {c.companyName}
                </option>
              ))}
            </select>
            <select
              value={bulkCampaignId}
              onChange={(e) => setBulkCampaignId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Optional Campaign --</option>
              {campaigns
                .filter((c) => c.clientId === bulkClientId)
                .map((c) => (
                  <option key={c.campaignId} value={c.campaignId}>
                    {c.campaignName}
                  </option>
                ))}
            </select>
          </div>
          <p className="text-xs text-slate-500">
            Paste up to 100 CSV rows (no header):{' '}
            <code>Company,Industry,Country,ContactName,JobTitle,Email,Phone,Website</code>
          </p>
          <textarea
            rows={6}
            required
            value={bulkCsvText}
            onChange={(e) => setBulkCsvText(e.target.value)}
            placeholder="Acme Manufacturing,Manufacturing,Germany,Hans Weber,VP Procurement,h.weber@acme.example,+4912345,https://acme.example"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setBulkModal(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={busy}>
              Import Batch
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Campaign Modal */}
      <Modal
        open={campaignModal}
        onClose={() => setCampaignModal(false)}
        title="Create Multi-Channel Campaign"
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSaveCampaign} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              required
              value={cForm.clientId}
              onChange={(e) => setCForm({ ...cForm, clientId: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {clients.map((c) => (
                <option key={c.clientId} value={c.clientId}>
                  {c.companyName}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Campaign Name *"
              value={cForm.campaignName}
              onChange={(e) => setCForm({ ...cForm, campaignName: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-indigo-50 p-3">
            <input
              type="text"
              value={cForm.objective}
              onChange={(e) => setCForm({ ...cForm, objective: e.target.value })}
              placeholder="Campaign Objective"
              className="flex-1 rounded-md border border-indigo-200 bg-white px-3 py-1.5 text-xs"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              isLoading={busy}
              onClick={() => void handleAiDraftCampaign()}
            >
              <Sparkles className="h-4 w-4" /> Draft With Gemini AI
            </Button>
          </div>

          {/* Step 1 Email Inputs */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">Step 1 Subject *</label>
            <input
              type="text"
              required
              placeholder="e.g., Question regarding {{companyName}} procurement"
              value={cForm.step1Subject}
              onChange={(e) => setCForm({ ...cForm, step1Subject: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Step 1 Body *</label>
            <textarea
              rows={3}
              required
              placeholder="Initial outreach message template..."
              value={cForm.step1Body}
              onChange={(e) => setCForm({ ...cForm, step1Body: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>

          {/* DEF-005 FIX: Step 2 Subject and Delay Inputs */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase text-slate-700">Step 2 (Follow-Up 1)</span>
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span>Delay:</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={cForm.step2DelayDays}
                  onChange={(e) => setCForm({ ...cForm, step2DelayDays: Number(e.target.value) })}
                  className="w-14 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs tabular-nums"
                />
                <span>days</span>
              </div>
            </div>
            <input
              type="text"
              placeholder="Step 2 Subject (leave blank to thread as Re: Step 1)"
              value={cForm.step2Subject}
              onChange={(e) => setCForm({ ...cForm, step2Subject: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Step 2 follow-up body..."
              value={cForm.step2Body}
              onChange={(e) => setCForm({ ...cForm, step2Body: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          {/* DEF-005 FIX: Step 3 Subject and Delay Inputs */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase text-slate-700">Step 3 (Follow-Up 2)</span>
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span>Delay:</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={cForm.step3DelayDays}
                  onChange={(e) => setCForm({ ...cForm, step3DelayDays: Number(e.target.value) })}
                  className="w-14 rounded border border-slate-300 bg-white px-2 py-0.5 text-xs tabular-nums"
                />
                <span>days</span>
              </div>
            </div>
            <input
              type="text"
              placeholder="Step 3 Subject (leave blank to thread as Re: Step 1)"
              value={cForm.step3Subject}
              onChange={(e) => setCForm({ ...cForm, step3Subject: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Step 3 follow-up body..."
              value={cForm.step3Body}
              onChange={(e) => setCForm({ ...cForm, step3Body: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />
          </div>

          {/* Multi-Channel Communication Scripts */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">LinkedIn Note</label>
              <textarea
                rows={2}
                placeholder="Connection note script..."
                value={cForm.linkedinScript}
                onChange={(e) => setCForm({ ...cForm, linkedinScript: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">WhatsApp Script</label>
              <textarea
                rows={2}
                placeholder="WhatsApp business message..."
                value={cForm.whatsappScript}
                onChange={(e) => setCForm({ ...cForm, whatsappScript: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Call Opener Script</label>
              <textarea
                rows={2}
                placeholder="Discovery phone script..."
                value={cForm.callScript}
                onChange={(e) => setCForm({ ...cForm, callScript: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setCampaignModal(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={busy}>
              Save for Dual Approval
            </Button>
          </div>
        </form>
      </Modal>

      {/* Book Appointment Modal */}
      <Modal open={aptModal} onClose={() => setAptModal(false)} title="Book Buyer Appointment">
        <form onSubmit={handleCreateAppointment} className="space-y-3">
          <select
            required
            value={aForm.clientId}
            onChange={(e) => setAForm({ ...aForm, clientId: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {clients.map((c) => (
              <option key={c.clientId} value={c.clientId}>
                {c.companyName}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Meeting Title *"
            value={aForm.title}
            onChange={(e) => setAForm({ ...aForm, title: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="datetime-local"
              required
              value={aForm.scheduledStart}
              onChange={(e) => setAForm({ ...aForm, scheduledStart: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="datetime-local"
              required
              value={aForm.scheduledEnd}
              onChange={(e) => setAForm({ ...aForm, scheduledEnd: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Attendee Emails (comma separated)"
            value={aForm.attendeesEmail}
            onChange={(e) => setAForm({ ...aForm, attendeesEmail: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="url"
            placeholder="Meeting URL (optional)"
            value={aForm.meetingLink}
            onChange={(e) => setAForm({ ...aForm, meetingLink: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setAptModal(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={busy}>
              Book &amp; Sync Calendar
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
