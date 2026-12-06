import React, { useEffect, useState } from 'react';
import { CreditCard, ExternalLink, FileCheck, FileUp, Plus, TrendingUp } from 'lucide-react';
import { formatCurrency, isTruthy, roundMoney } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi, prepareFileForDriveUpload } from '../../services/api';
import type {
  InvoiceRecord,
  ProspectRecord,
  QuoteOrderDeal,
  SubscriptionRecord,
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
  StatCard,
  statusToBadgeVariant,
} from '../../components/ui/CommonUI';

/* ==============================================================================
 * 1. QUOTATIONS, PURCHASE ORDERS & ATTRIBUTABLE REVENUE PAGE (/app/revenue)
 * ============================================================================== */
export const ClientRevenuePage: React.FC = () => {
  const { showToast } = useToast();

  const [deals, setDeals] = useState<QuoteOrderDeal[]>([]);
  const [prospects, setProspects] = useState<ProspectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'quote' | 'po' | null>(null);

  const [form, setForm] = useState({
    dealId: '',
    prospectId: '',
    quoteReference: '',
    quoteAmount: 0,
    currency: 'USD',
    quoteDate: new Date().toISOString().slice(0, 10),
    quoteDriveUrl: '',
    poReference: '',
    confirmedOrderAmount: 0,
    orderDate: '',
    poDriveUrl: '',
    stage: 'QUOTATION_SENT',
  });

  const loadDeals = async () => {
    setLoading(true);
    try {
      const [dRes, pRes] = await Promise.all([
        callApi<{ deals: QuoteOrderDeal[] }>('deals.list'),
        callApi<{ prospects: ProspectRecord[] }>('prospects.list'),
      ]);
      setDeals(dRes.deals || []);
      setProspects(pRes.prospects || []);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to load deals.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDeals();
  }, []);

  const openNewModal = () => {
    setForm({
      dealId: '',
      prospectId: '',
      quoteReference: '',
      quoteAmount: 0,
      currency: 'USD',
      quoteDate: new Date().toISOString().slice(0, 10),
      quoteDriveUrl: '',
      poReference: '',
      confirmedOrderAmount: 0,
      orderDate: '',
      poDriveUrl: '',
      stage: 'QUOTATION_SENT',
    });
    setModalOpen(true);
  };

  const openEditModal = (d: QuoteOrderDeal) => {
    setForm({
      dealId: d.dealId,
      prospectId: d.prospectId || '',
      quoteReference: d.quoteReference,
      quoteAmount: Number(d.quoteAmount) || 0,
      currency: d.currency || 'USD',
      quoteDate: d.quoteDate || new Date().toISOString().slice(0, 10),
      quoteDriveUrl: d.quoteDriveUrl || '',
      poReference: d.poReference || '',
      confirmedOrderAmount: Number(d.confirmedOrderAmount) || 0,
      orderDate: d.orderDate || '',
      poDriveUrl: d.poDriveUrl || '',
      stage: d.stage,
    });
    setModalOpen(true);
  };

  const handleUploadDoc = async (e: React.ChangeEvent<HTMLInputElement>, target: 'quote' | 'po') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(target);
    try {
      const payload = await prepareFileForDriveUpload(file);
      const uploaded = await callApi<{ url: string; name: string }>('files.upload', payload);
      setForm((prev) =>
        target === 'quote'
          ? { ...prev, quoteDriveUrl: uploaded.url }
          : { ...prev, poDriveUrl: uploaded.url }
      );
      showToast(`Uploaded ${uploaded.name} to Google Drive.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await callApi<{ deal: QuoteOrderDeal }>('deals.upsert', form);
      setDeals((prev) => {
        const exists = prev.some((x) => x.dealId === res.deal.dealId);
        return exists
          ? prev.map((x) => (x.dealId === res.deal.dealId ? res.deal : x))
          : [res.deal, ...prev];
      });
      setModalOpen(false);
      showToast('Quotation / order record saved.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const openQuoteTotal = deals
    .filter((d) => d.stage === 'QUOTATION_SENT' || d.stage === 'NEGOTIATION')
    .reduce((s, d) => roundMoney(s + (Number(d.quoteAmount) || 0)), 0);

  const verifiedRevenueTotal = deals
    .filter((d) => d.stage === 'ORDER_CONFIRMED' && isTruthy(d.verifiedByAdmin))
    .reduce((s, d) => roundMoney(s + (Number(d.confirmedOrderAmount) || 0)), 0);

  const totalCommissions = deals
    .filter((d) => isTruthy(d.verifiedByAdmin))
    .reduce((s, d) => roundMoney(s + (Number(d.commissionAmount) || 0)), 0);

  return (
    <PortalLayout mode="client">
      <PageHeader
        title="Quotations, Orders & Attributable Revenue"
        subtitle="Log commercial quotations and purchase orders to track deterministic pipeline ROI."
        actions={
          <Button size="sm" onClick={openNewModal}>
            <Plus className="h-4 w-4" />
            Log Quote / Order
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Open Quotations"
          value={formatCurrency(openQuoteTotal)}
          icon={<FileCheck className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Verified Closed-Won Revenue"
          value={formatCurrency(verifiedRevenueTotal)}
          icon={<TrendingUp className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Verified Commission Accrued"
          value={formatCurrency(totalCommissions)}
          helper="Calculated only on verified orders"
          icon={<CreditCard className="h-5 w-5" />}
          accent="teal"
        />
      </div>

      {loading ? (
        <LoadingState rows={4} label="Loading quotations and orders..." />
      ) : deals.length === 0 ? (
        <EmptyState
          title="No Quotations or Orders Logged"
          description="Record quotations sent to platform-sourced buyers to track conversion and attributable revenue."
          action={<Button onClick={openNewModal}>Log First Quotation</Button>}
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Quote Ref &amp; Date</th>
                  <th className="py-3 pr-4">Quote Amount</th>
                  <th className="py-3 pr-4">PO / Order Amount</th>
                  <th className="py-3 pr-4">Stage</th>
                  <th className="py-3 pr-4">Admin Verified</th>
                  <th className="py-3 pr-4">Commission</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deals.map((d) => (
                  <tr key={d.dealId}>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-slate-900">{d.quoteReference}</p>
                      <p className="text-xs text-slate-500">{d.quoteDate}</p>
                      {d.quoteDriveUrl && (
                        <a
                          href={d.quoteDriveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-800 hover:underline"
                        >
                          Quote PDF <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold tabular-nums">
                      {formatCurrency(d.quoteAmount, d.currency)}
                    </td>
                    <td className="py-3.5 pr-4 tabular-nums">
                      {Number(d.confirmedOrderAmount) > 0
                        ? formatCurrency(d.confirmedOrderAmount, d.currency)
                        : '—'}
                      {d.poReference && (
                        <p className="text-xs text-slate-500">PO: {d.poReference}</p>
                      )}
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge variant={statusToBadgeVariant(d.stage)}>{d.stage}</Badge>
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge variant={isTruthy(d.verifiedByAdmin) ? 'success' : 'warning'}>
                        {isTruthy(d.verifiedByAdmin) ? 'Verified' : 'Pending'}
                      </Badge>
                    </td>
                    <td className="py-3.5 pr-4 tabular-nums">
                      {Number(d.commissionAmount) > 0
                        ? `${formatCurrency(d.commissionAmount, d.currency)} (${d.commissionRatePct}%)`
                        : '—'}
                    </td>
                    <td className="py-3.5 text-right">
                      <Button size="sm" variant="outline" onClick={() => openEditModal(d)}>
                        Update
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.dealId ? 'Update Quotation / Purchase Order' : 'Log New Quotation'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Linked Prospect (Optional)
              </label>
              <select
                value={form.prospectId}
                onChange={(e) => setForm({ ...form, prospectId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">-- Select Prospect --</option>
                {prospects.map((p) => (
                  <option key={p.prospectId} value={p.prospectId}>
                    {p.companyName} ({p.contactName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Deal Stage</label>
              <select
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="QUOTATION_SENT">Quotation Sent</option>
                <option value="NEGOTIATION">Negotiation</option>
                <option value="ORDER_CONFIRMED">Order Confirmed (PO Received)</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Quote Reference *
              </label>
              <input
                type="text"
                required
                value={form.quoteReference}
                onChange={(e) => setForm({ ...form, quoteReference: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Quote Amount *</label>
              <input
                type="number"
                min={0}
                step="0.01"
                required
                value={form.quoteAmount}
                onChange={(e) => setForm({ ...form, quoteAmount: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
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
              <label className="block text-xs font-semibold text-slate-700">PO Reference</label>
              <input
                type="text"
                value={form.poReference}
                onChange={(e) => setForm({ ...form, poReference: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Confirmed Order Amount
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.confirmedOrderAmount}
                onChange={(e) => setForm({ ...form, confirmedOrderAmount: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs font-semibold text-slate-700">Upload Quote PDF (Drive)</p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-indigo-900">
                <FileUp className="h-4 w-4" />
                {uploadingField === 'quote' ? 'Uploading...' : 'Select Quote File'}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => void handleUploadDoc(e, 'quote')}
                />
              </label>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs font-semibold text-slate-700">Upload PO Document (Drive)</p>
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-indigo-900">
                <FileUp className="h-4 w-4" />
                {uploadingField === 'po' ? 'Uploading...' : 'Select PO File'}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => void handleUploadDoc(e, 'po')}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Record
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};

/* ==============================================================================
 * 2. BILLING, SUBSCRIPTIONS & INVOICES PAGE (/app/billing)
 * ============================================================================== */
export const ClientBillingPage: React.FC = () => {
  const { services } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [subs, setSubs] = useState<SubscriptionRecord[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestingId, setRequestingId] = useState('');

  const [payInvoice, setPayInvoice] = useState<InvoiceRecord | null>(null);
  const [payMethod, setPayMethod] = useState('BANK_TRANSFER');
  const [payRef, setPayRef] = useState('');
  const [submittingPay, setSubmittingPay] = useState(false);

  const loadBilling = async () => {
    setLoading(true);
    try {
      const [sRes, iRes] = await Promise.all([
        callApi<{ subscriptions: SubscriptionRecord[] }>('subscriptions.list'),
        callApi<{ invoices: InvoiceRecord[] }>('invoices.list'),
      ]);
      setSubs(sRes.subscriptions || []);
      setInvoices(iRes.invoices || []);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to load billing.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadBilling();
  }, []);

  const handleRequestPlan = async (serviceId: string, title: string) => {
    const ok = await confirmAction({
      title: 'Request Service Plan',
      message: `Subscribe to "${title}"? A deterministic PDF invoice will be generated for your account.`,
      confirmLabel: 'Confirm & Generate Invoice',
    });
    if (!ok) return;

    setRequestingId(serviceId);
    try {
      await callApi('subscriptions.request', { serviceId });
      showToast('Plan requested and invoice generated.', 'success');
      await loadBilling();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Request failed.', 'error');
    } finally {
      setRequestingId('');
    }
  };

  const handleSubmitPaymentRef = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInvoice) return;
    setSubmittingPay(true);
    try {
      const res = await callApi<{ invoice: InvoiceRecord }>('invoices.submitPaymentRef', {
        invoiceId: payInvoice.invoiceId,
        paymentMethod: payMethod,
        paymentReference: payRef.trim(),
      });
      setInvoices((prev) =>
        prev.map((inv) => (inv.invoiceId === payInvoice.invoiceId ? res.invoice : inv))
      );
      setPayInvoice(null);
      setPayRef('');
      showToast('Payment reference submitted for Admin verification.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Submission failed.', 'error');
    } finally {
      setSubmittingPay(false);
    }
  };

  return (
    <PortalLayout mode="client">
      <PageHeader
        title="Plans, Subscriptions & Invoices"
        subtitle="Manage active engagements, download deterministic PDF invoices, and submit payment references."
      />

      {loading ? (
        <LoadingState rows={4} label="Loading subscriptions and invoices..." />
      ) : (
        <div className="space-y-6">
          {/* Active & Past Subscriptions */}
          <Card title="Your Subscriptions & Packages">
            {subs.length === 0 ? (
              <p className="text-sm text-slate-500">
                No plans requested yet. Choose a solution below to start.
              </p>
            ) : (
              <div className="space-y-3">
                {subs.map((s) => (
                  <div
                    key={s.subscriptionId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{s.planName}</p>
                      <p className="text-xs text-slate-500">
                        {s.startDate} to {s.endDate} • {formatCurrency(s.amount, s.currency)}
                      </p>
                    </div>
                    <Badge variant={statusToBadgeVariant(s.status)}>{s.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Invoices Table */}
          <Card title="Invoices & Payment Verification">
            {invoices.length === 0 ? (
              <EmptyState
                title="No Invoices Issued"
                description="Invoices generated from subscriptions, appointment fees, or verified commissions appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-3 pr-4">Invoice #</th>
                      <th className="py-3 pr-4">Type</th>
                      <th className="py-3 pr-4">Total Due</th>
                      <th className="py-3 pr-4">Due Date</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.map((inv) => (
                      <tr key={inv.invoiceId}>
                        <td className="py-3.5 pr-4 font-semibold text-slate-900 tabular-nums">
                          {inv.invoiceId}
                        </td>
                        <td className="py-3.5 pr-4 text-xs">{inv.invoiceType}</td>
                        <td className="py-3.5 pr-4 font-bold text-slate-900 tabular-nums">
                          {formatCurrency(inv.totalDue, inv.currency)}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-500">{inv.dueDate}</td>
                        <td className="py-3.5 pr-4">
                          <Badge variant={statusToBadgeVariant(inv.status)}>{inv.status}</Badge>
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {inv.pdfDriveUrl && (
                              <a
                                href={inv.pdfDriveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                PDF <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                            {(inv.status === 'ISSUED' || inv.status === 'OVERDUE') && (
                              <Button size="sm" onClick={() => setPayInvoice(inv)}>
                                Submit Payment Ref
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Available Plans Catalogue */}
          <Card title="Available Plans & Solutions">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((srv) => (
                <div
                  key={srv.serviceId}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 p-4"
                >
                  <div>
                    <Badge variant="primary">{srv.pricingModel.replace('_', ' ')}</Badge>
                    <h4 className="mt-2 font-bold text-slate-900">{srv.title}</h4>
                    <p className="mt-1 text-xs text-slate-600">{srv.shortSummary}</p>
                    <p className="mt-3 text-lg font-extrabold text-indigo-950 tabular-nums">
                      {formatCurrency(srv.basePrice, srv.currency)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    className="mt-4 w-full"
                    isLoading={requestingId === srv.serviceId}
                    onClick={() => void handleRequestPlan(srv.serviceId, srv.title)}
                  >
                    Request This Plan
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Submit Payment Reference Modal */}
      <Modal
        open={Boolean(payInvoice)}
        onClose={() => setPayInvoice(null)}
        title={`Submit Payment for ${payInvoice?.invoiceId || ''}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmitPaymentRef} className="space-y-4">
          <p className="text-xs text-slate-600">
            Amount Due:{' '}
            <strong className="text-slate-900">
              {formatCurrency(payInvoice?.totalDue, payInvoice?.currency)}
            </strong>
          </p>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Payment Method</label>
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="BANK_TRANSFER">Bank Wire / NEFT / ACH</option>
              <option value="UPI">UPI Transfer</option>
              <option value="SWIFT">International SWIFT</option>
              <option value="CHEQUE">Cheque / Demand Draft</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Transaction Reference / UTR Number *
            </label>
            <input
              type="text"
              required
              value={payRef}
              onChange={(e) => setPayRef(e.target.value)}
              placeholder="e.g., UTR1234567890"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPayInvoice(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submittingPay}>
              Submit Reference
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
