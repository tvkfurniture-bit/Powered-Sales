import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, FileUp, Save, Sparkles } from 'lucide-react';
import { safeJsonParse, TARGET_INDUSTRIES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi, prepareFileForDriveUpload } from '../../services/api';
import type { ClientICP } from '../../types';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  LoadingState,
  PageHeader,
  statusToBadgeVariant,
} from '../../components/ui/CommonUI';

interface AiSynthesis {
  primaryBuyerPersonas?: string[];
  keyPainPoints?: string[];
  qualifyingQuestions?: string[];
  disqualificationSignals?: string[];
  messagingAngles?: string[];
}

interface MarketResearch {
  prioritySegments?: { segment: string; reason: string }[];
  searchKeywords?: string[];
  regionalConsiderations?: string;
  recommendedOutreachCadence?: string;
}

export const ClientICPPage: React.FC = () => {
  const { client, refreshAuth } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingIcp, setSavingIcp] = useState(false);
  const [runningAi, setRunningAi] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [profileForm, setProfileForm] = useState({
    companyName: '',
    industry: '',
    website: '',
    country: '',
    contactName: '',
    contactPhone: '',
  });

  const [icpRecord, setIcpRecord] = useState<ClientICP | null>(null);
  const [icpForm, setIcpForm] = useState({
    productSummary: '',
    valueProposition: '',
    pricingStructure: '',
    avgDealSize: 10000,
    currency: 'USD',
    targetIndustries: '',
    geographicalCoverage: '',
    decisionMakerTitles: '',
    companySizeRange: '50-500 employees',
    exclusions: '',
    salesObjectives: '',
    brochureDriveUrl: '',
  });

  useEffect(() => {
    if (client) {
      setProfileForm({
        companyName: client.companyName || '',
        industry: client.industry || '',
        website: client.website || '',
        country: client.country || '',
        contactName: client.contactName || '',
        contactPhone: client.contactPhone || '',
      });
    }
  }, [client]);

  useEffect(() => {
    let active = true;
    callApi<{ icp: ClientICP | null }>('icp.get')
      .then((res) => {
        if (!active) return;
        if (res.icp) {
          setIcpRecord(res.icp);
          setIcpForm({
            productSummary: res.icp.productSummary || '',
            valueProposition: res.icp.valueProposition || '',
            pricingStructure: res.icp.pricingStructure || '',
            avgDealSize: Number(res.icp.avgDealSize) || 0,
            currency: res.icp.currency || 'USD',
            targetIndustries: res.icp.targetIndustries || '',
            geographicalCoverage: res.icp.geographicalCoverage || '',
            decisionMakerTitles: res.icp.decisionMakerTitles || '',
            companySizeRange: res.icp.companySizeRange || '',
            exclusions: res.icp.exclusions || '',
            salesObjectives: res.icp.salesObjectives || '',
            brochureDriveUrl: res.icp.brochureDriveUrl || '',
          });
        }
      })
      .catch((err) => {
        showToast(err instanceof ApiClientError ? err.message : 'Failed to load ICP.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await callApi('client.updateProfile', profileForm);
      await refreshAuth();
      showToast('Company profile updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Update failed.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveIcp = async (approve = false) => {
    if (approve) {
      const ok = await confirmAction({
        title: 'Approve ICP & Market Brief',
        message:
          'Confirming this ICP allows our operations team to begin buyer discovery and draft outreach campaigns targeting these criteria.',
        confirmLabel: 'Approve ICP',
      });
      if (!ok) return;
    }

    setSavingIcp(true);
    try {
      const res = await callApi<{ icp: ClientICP }>('icp.save', {
        ...icpForm,
        approve,
      });
      setIcpRecord(res.icp);
      showToast(approve ? 'ICP approved!' : 'ICP brief saved as draft.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to save ICP.', 'error');
    } finally {
      setSavingIcp(false);
    }
  };

  const handleRunAi = async () => {
    setRunningAi(true);
    try {
      const res = await callApi<{ icp: ClientICP }>('icp.runAiSynthesis');
      setIcpRecord(res.icp);
      showToast('AI Market Research & ICP Synthesis generated for review.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'AI synthesis failed.', 'error');
    } finally {
      setRunningAi(false);
    }
  };

  const handleBrochureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const payload = await prepareFileForDriveUpload(file);
      const uploaded = await callApi<{ url: string; name: string }>('files.upload', payload);
      setIcpForm((prev) => ({ ...prev, brochureDriveUrl: uploaded.url }));
      showToast(`Uploaded "${uploaded.name}" to your Google Drive workspace.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const synthesis = safeJsonParse<AiSynthesis>(icpRecord?.aiSynthesisJson, {});
  const marketResearch = safeJsonParse<MarketResearch>(icpRecord?.marketResearchJson, {});

  return (
    <PortalLayout mode="client">
      <PageHeader
        title="Company Profile & ICP Intake"
        subtitle="Provide your product specifications, pricing, target geography, and ideal buyer profile."
        actions={
          icpRecord && (
            <Badge variant={statusToBadgeVariant(icpRecord.approvalStatus)}>
              ICP Status: {icpRecord.approvalStatus}
            </Badge>
          )
        }
      />

      {loading ? (
        <LoadingState rows={5} label="Loading company & ICP configuration..." />
      ) : (
        <div className="space-y-6">
          {/* 1. Company Profile Card */}
          <Card title="1. Business Profile">
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Company Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.companyName}
                    onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Industry</label>
                  <select
                    value={profileForm.industry}
                    onChange={(e) => setProfileForm({ ...profileForm, industry: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {TARGET_INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                    <option value="Other B2B">Other B2B</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Country</label>
                  <input
                    type="text"
                    required
                    value={profileForm.country}
                    onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Website</label>
                  <input
                    type="url"
                    value={profileForm.website}
                    onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Primary Contact</label>
                  <input
                    type="text"
                    required
                    value={profileForm.contactName}
                    onChange={(e) => setProfileForm({ ...profileForm, contactName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Phone</label>
                  <input
                    type="tel"
                    value={profileForm.contactPhone}
                    onChange={(e) => setProfileForm({ ...profileForm, contactPhone: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="outline" size="sm" isLoading={savingProfile}>
                  <Save className="h-4 w-4" />
                  Save Business Profile
                </Button>
              </div>
            </form>
          </Card>

          {/* 2. ICP & Product Brief */}
          <Card
            title="2. Products, Pricing & Ideal Customer Profile (ICP)"
            subtitle="Save your brief first, then generate AI market research & buyer personas."
          >
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Products &amp; Services Summary *
                </label>
                <textarea
                  rows={3}
                  value={icpForm.productSummary}
                  onChange={(e) => setIcpForm({ ...icpForm, productSummary: e.target.value })}
                  placeholder="Describe your core industrial products, engineering services, certifications, and capacity..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Core Value Proposition &amp; Differentiators *
                </label>
                <textarea
                  rows={2}
                  value={icpForm.valueProposition}
                  onChange={(e) => setIcpForm({ ...icpForm, valueProposition: e.target.value })}
                  placeholder="Why do B2B buyers choose you over incumbents? (lead times, ISO specs, lifecycle cost...)"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Pricing Structure
                  </label>
                  <input
                    type="text"
                    value={icpForm.pricingStructure}
                    onChange={(e) => setIcpForm({ ...icpForm, pricingStructure: e.target.value })}
                    placeholder="e.g., Unit rate / Turnkey contract"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Average Order Value
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={icpForm.avgDealSize}
                    onChange={(e) => setIcpForm({ ...icpForm, avgDealSize: Number(e.target.value) })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Currency</label>
                  <select
                    value={icpForm.currency}
                    onChange={(e) => setIcpForm({ ...icpForm, currency: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {['USD', 'INR', 'EUR', 'GBP', 'AED', 'SGD'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Target Industries &amp; Buyer Segments *
                  </label>
                  <input
                    type="text"
                    value={icpForm.targetIndustries}
                    onChange={(e) => setIcpForm({ ...icpForm, targetIndustries: e.target.value })}
                    placeholder="e.g., Automotive Tier-1, Chemical Plants, EPC Contractors"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Geographical Coverage *
                  </label>
                  <input
                    type="text"
                    value={icpForm.geographicalCoverage}
                    onChange={(e) =>
                      setIcpForm({ ...icpForm, geographicalCoverage: e.target.value })
                    }
                    placeholder="e.g., Germany, UAE, India (West & South)"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Decision-Maker Titles *
                  </label>
                  <input
                    type="text"
                    value={icpForm.decisionMakerTitles}
                    onChange={(e) =>
                      setIcpForm({ ...icpForm, decisionMakerTitles: e.target.value })
                    }
                    placeholder="e.g., VP Procurement, Plant Head, Operations Director"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Target Company Size
                  </label>
                  <input
                    type="text"
                    value={icpForm.companySizeRange}
                    onChange={(e) => setIcpForm({ ...icpForm, companySizeRange: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Sales Objectives (90-Day Goals)
                  </label>
                  <input
                    type="text"
                    value={icpForm.salesObjectives}
                    onChange={(e) => setIcpForm({ ...icpForm, salesObjectives: e.target.value })}
                    placeholder="e.g., 10 qualified discovery meetings / enter European OEMs"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Exclusions (Do-Not-Contact Firms/Regions)
                  </label>
                  <input
                    type="text"
                    value={icpForm.exclusions}
                    onChange={(e) => setIcpForm({ ...icpForm, exclusions: e.target.value })}
                    placeholder="Competitors or existing accounts to exclude"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Brochure Upload */}
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      Product Brochure / Capability Deck (Saved to Isolated Google Drive)
                    </p>
                    <p className="text-xs text-slate-500">PDF, DOCX, PNG, JPG up to 5 MB.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {icpForm.brochureDriveUrl && (
                      <a
                        href={icpForm.brochureDriveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-900 hover:underline"
                      >
                        View Uploaded File <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      <FileUp className="h-4 w-4" />
                      {uploading ? 'Uploading...' : 'Upload Document'}
                      <input
                        type="file"
                        disabled={uploading}
                        onChange={(e) => void handleBrochureUpload(e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <Button
                  variant="outline"
                  isLoading={savingIcp}
                  onClick={() => void handleSaveIcp(false)}
                >
                  Save Draft
                </Button>
                <Button
                  variant="secondary"
                  isLoading={runningAi}
                  disabled={!icpRecord}
                  onClick={() => void handleRunAi()}
                >
                  <Sparkles className="h-4 w-4" />
                  Generate AI Market &amp; ICP Brief
                </Button>
                <Button isLoading={savingIcp} onClick={() => void handleSaveIcp(true)}>
                  <CheckCircle2 className="h-4 w-4" />
                  Approve ICP
                </Button>
              </div>
            </div>
          </Card>

          {/* 3. AI Synthesis & Market Research Output */}
          {(synthesis.primaryBuyerPersonas || marketResearch.prioritySegments) && (
            <Card
              title="3. AI-Generated Market Research & ICP Synthesis"
              subtitle="Generated by Gemini from your brief. Review carefully before approving."
            >
              <AlertBanner variant="info">
                AI output is advisory—edit any input above or verify before clicking Approve ICP.
              </AlertBanner>
              <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-900">Buyer Personas &amp; Pain Points</h4>
                  {synthesis.primaryBuyerPersonas && (
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Personas</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
                        {synthesis.primaryBuyerPersonas.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {synthesis.keyPainPoints && (
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Pain Points</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
                        {synthesis.keyPainPoints.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {synthesis.messagingAngles && (
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">
                        Recommended Messaging Angles
                      </p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
                        {synthesis.messagingAngles.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-slate-900">Market Research Brief</h4>
                  {marketResearch.prioritySegments && (
                    <div className="space-y-2">
                      {marketResearch.prioritySegments.map((seg) => (
                        <div
                          key={seg.segment}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                        >
                          <p className="font-bold text-slate-900">{seg.segment}</p>
                          <p className="mt-0.5 text-slate-600">{seg.reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {marketResearch.searchKeywords && (
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">
                        Target Discovery Keywords
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {marketResearch.searchKeywords.map((kw) => (
                          <Badge key={kw} variant="teal">
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {marketResearch.regionalConsiderations && (
                    <p className="text-xs text-slate-600">
                      <strong>Regional Notes:</strong> {marketResearch.regionalConsiderations}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </PortalLayout>
  );
};
