import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Columns3,
  Download,
  ExternalLink,
  Search,
  Table2,
  XCircle,
} from 'lucide-react';
import { PIPELINE_STAGE_META } from '../../config/constants';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type { PipelineStage, ProspectRecord } from '../../types';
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

export const ClientProspectsPage: React.FC = () => {
  const { showToast } = useToast();

  const [prospects, setProspects] = useState<ProspectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'TABLE' | 'KANBAN'>('TABLE');
  const [search, setSearch] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('ALL');
  const [selectedProspect, setSelectedProspect] = useState<ProspectRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingId, setSavingId] = useState('');

  const loadProspects = async () => {
    setLoading(true);
    try {
      const res = await callApi<{ prospects: ProspectRecord[] }>('prospects.list');
      setProspects(res.prospects || []);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to load prospects.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadProspects();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prospects.filter((p) => {
      const appOk = approvalFilter === 'ALL' || p.clientApproval === approvalFilter;
      const textOk =
        !q ||
        p.companyName.toLowerCase().includes(q) ||
        p.contactName.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q);
      return appOk && textOk;
    });
  }, [prospects, search, approvalFilter]);

  const handleDecision = async (prospectId: string, decision: 'APPROVED' | 'REJECTED') => {
    setSavingId(prospectId);
    try {
      const res = await callApi<{ prospect: ProspectRecord }>('prospects.clientDecision', {
        prospectId,
        decision,
      });
      setProspects((prev) => prev.map((p) => (p.prospectId === prospectId ? res.prospect : p)));
      if (selectedProspect?.prospectId === prospectId) setSelectedProspect(res.prospect);
      showToast(`Prospect ${decision.toLowerCase()}.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Decision failed.', 'error');
    } finally {
      setSavingId('');
    }
  };

  const handleStageChange = async (
    prospectId: string,
    pipelineStage: PipelineStage,
    assignedNotes?: string
  ) => {
    setSavingId(prospectId);
    try {
      const res = await callApi<{ prospect: ProspectRecord }>('prospects.updateStage', {
        prospectId,
        pipelineStage,
        assignedNotes,
      });
      setProspects((prev) => prev.map((p) => (p.prospectId === prospectId ? res.prospect : p)));
      if (selectedProspect?.prospectId === prospectId) setSelectedProspect(res.prospect);
      showToast('Pipeline stage updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Stage update failed.', 'error');
    } finally {
      setSavingId('');
    }
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const headers = [
      'Company',
      'Industry',
      'Country',
      'Contact Name',
      'Job Title',
      'Email',
      'Fit Score',
      'Approval',
      'Pipeline Stage',
    ];

    // DEF-004 FIX: Neutralize formula injection triggers (=, +, -, @, \t, \r) in CSV export
    const escapeCsv = (v: unknown) => {
      let str = String(v ?? '');
      if (/^[=+\-@\t\r]/.test(str)) {
        str = "'" + str;
      }
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = filtered.map((p) =>
      [
        p.companyName,
        p.industry,
        p.country,
        p.contactName,
        p.jobTitle,
        p.email,
        p.fitScore,
        p.clientApproval,
        p.pipelineStage,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prospects-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PortalLayout mode="client">
      <PageHeader
        title="Prospects & Sales Pipeline"
        subtitle="Review AI-qualified buyers, approve contacts for outreach, and track opportunities across stages."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant={viewMode === 'TABLE' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setViewMode('TABLE')}
            >
              <Table2 className="h-4 w-4" /> Table
            </Button>
            <Button
              variant={viewMode === 'KANBAN' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setViewMode('KANBAN')}
            >
              <Columns3 className="h-4 w-4" /> Pipeline Kanban
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={filtered.length === 0}
              onClick={handleExportCsv}
            >
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          </div>
        }
      />

      {/* Filter Bar */}
      <Card className="mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setApprovalFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  approvalFilter === st
                    ? 'bg-indigo-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, buyer, email..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm"
            />
          </div>
        </div>
      </Card>

      {loading ? (
        <LoadingState rows={5} label="Loading qualified prospects..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Prospects Found"
          description="Once our operations team adds ICP-matched prospects to your workspace, they will appear here for your approval."
        />
      ) : viewMode === 'TABLE' ? (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Company &amp; Industry</th>
                  <th className="py-3 pr-4">Decision Maker</th>
                  <th className="py-3 pr-4">AI Fit</th>
                  <th className="py-3 pr-4">Approval</th>
                  <th className="py-3 pr-4">Pipeline Stage</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.prospectId} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-slate-900">{p.companyName}</p>
                      <p className="text-xs text-slate-500">
                        {p.industry || 'B2B'} {p.country ? `• ${p.country}` : ''}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-slate-900">{p.contactName}</p>
                      <p className="text-xs text-slate-500">
                        {p.jobTitle} • {p.email}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge
                        variant={
                          Number(p.fitScore) >= 75
                            ? 'success'
                            : Number(p.fitScore) >= 50
                              ? 'teal'
                              : 'neutral'
                        }
                      >
                        {p.fitScore || 0}/100
                      </Badge>
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge variant={statusToBadgeVariant(p.clientApproval)}>
                        {p.clientApproval}
                      </Badge>
                    </td>
                    <td className="py-3.5 pr-4">
                      <select
                        value={p.pipelineStage}
                        disabled={savingId === p.prospectId}
                        onChange={(e) =>
                          void handleStageChange(p.prospectId, e.target.value as PipelineStage)
                        }
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                      >
                        {PIPELINE_STAGE_META.map((st) => (
                          <option key={st.stage} value={st.stage}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {p.clientApproval === 'PENDING' && (
                          <>
                            <button
                              type="button"
                              disabled={savingId === p.prospectId}
                              onClick={() => void handleDecision(p.prospectId, 'APPROVED')}
                              title="Approve for outreach"
                              className="rounded-md bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={savingId === p.prospectId}
                              onClick={() => void handleDecision(p.prospectId, 'REJECTED')}
                              title="Reject prospect"
                              className="rounded-md bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100 cursor-pointer"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedProspect(p);
                            setNotesDraft(p.assignedNotes || '');
                          }}
                        >
                          Inspect
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        /* Visual Kanban Pipeline */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {PIPELINE_STAGE_META.slice(0, 8).map((col) => {
            const colItems = filtered.filter((p) => p.pipelineStage === col.stage);
            return (
              <div
                key={col.stage}
                className="w-72 shrink-0 rounded-xl border border-slate-200 bg-slate-100/70 p-3"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${col.badgeColor}`}>
                    {col.label}
                  </span>
                  <span className="text-xs font-bold text-slate-500 tabular-nums">
                    {colItems.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {colItems.map((p) => (
                    <div
                      key={p.prospectId}
                      onClick={() => {
                        setSelectedProspect(p);
                        setNotesDraft(p.assignedNotes || '');
                      }}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3 shadow-2xs hover:border-indigo-300"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">{p.companyName}</p>
                        <span className="text-xs font-semibold text-teal-700 tabular-nums">
                          {p.fitScore || 0}%
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {p.contactName} • {p.jobTitle}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <Badge variant={statusToBadgeVariant(p.clientApproval)}>
                          {p.clientApproval}
                        </Badge>
                        <span className="text-[11px] text-slate-400">Step {p.currentStep}/3</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Prospect Inspector Modal */}
      <Modal
        open={Boolean(selectedProspect)}
        onClose={() => setSelectedProspect(null)}
        title={selectedProspect?.companyName || 'Prospect Details'}
      >
        {selectedProspect && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Contact Person</p>
                <p className="font-semibold text-slate-900">
                  {selectedProspect.contactName} ({selectedProspect.jobTitle})
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email &amp; Phone</p>
                <p className="font-medium text-slate-900">
                  {selectedProspect.email} {selectedProspect.phone ? `• ${selectedProspect.phone}` : ''}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Industry &amp; Region</p>
                <p className="font-medium text-slate-900">
                  {selectedProspect.industry} • {selectedProspect.country}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Links</p>
                <div className="flex gap-3">
                  {selectedProspect.website && (
                    <a
                      href={selectedProspect.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-900 hover:underline"
                    >
                      Website <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {selectedProspect.linkedinUrl && (
                    <a
                      href={selectedProspect.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-900 hover:underline"
                    >
                      LinkedIn <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase text-slate-500">
                AI Suitability Rationale (Score: {selectedProspect.fitScore}/100)
              </p>
              <p className="mt-1 rounded-lg border border-slate-200 p-3 text-slate-700">
                {selectedProspect.aiRationale || 'Not scored yet.'}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500">
                Pipeline Stage &amp; Notes
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => void handleDecision(selectedProspect.prospectId, 'APPROVED')}
                >
                  Approve Lead
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => void handleDecision(selectedProspect.prospectId, 'REJECTED')}
                >
                  Reject
                </Button>
              </div>
              <Button
                size="sm"
                onClick={() =>
                  void handleStageChange(
                    selectedProspect.prospectId,
                    selectedProspect.pipelineStage,
                    notesDraft
                  )
                }
              >
                Save Notes
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </PortalLayout>
  );
};
