import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  Plus,
  Receipt,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { formatCurrency, isTruthy, roundMoney } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type {
  ClientRecord,
  ExpenseRecord,
  InvoiceRecord,
  QuoteOrderDeal,
  SubscriptionRecord,
} from '../../types';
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

export const AdminFinancePage: React.FC = () => {
  const { isAdmin } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<'DEALS' | 'INVOICES' | 'SUBSCRIPTIONS' | 'EXPENSES'>('DEALS');
  const [loading, setLoading] = useState(true);

  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [deals, setDeals] = useState<QuoteOrderDeal[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [subs, setSubs] = useState<SubscriptionRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);

  // Modals
  const [verifyDeal, setVerifyDeal] = useState<QuoteOrderDeal | null>(null);
  const [verifyOrderAmt, setVerifyOrderAmt] = useState(0);
  const [verifyCommPct, setVerifyCommPct] = useState(2.5);

  const [invModalOpen, setInvModalOpen] = useState(false);
  const [invForm, setInvForm] = useState({
    clientId: '',
    invoiceType: 'COMMISSION',
    description: '',
    unitPrice: 0,
    quantity: 1,
    taxPct: 0,
    currency: 'USD',
  });

  const [expModalOpen, setExpModalOpen] = useState(false);
  const [expForm, setExpForm] = useState({
    clientId: '',
    category: 'OPS_LABOR',
    description: '',
    amount: 0,
    currency: 'USD',
    expenseDate: new Date().toISOString().slice(0, 10),
  });

  const [busy, setBusy] = useState(false);

  const loadFinance = async () => {
    setLoading(true);
    try {
      const [clRes, dRes, iRes, sRes] = await Promise.all([
        callApi<{ clients: ClientRecord[] }>('admin.listClients'),
        callApi<{ deals: QuoteOrderDeal[] }>('deals.list'),
        callApi<{ invoices: InvoiceRecord[] }>('invoices.list'),
        callApi<{ subscriptions: SubscriptionRecord[] }>('subscriptions.list'),
      ]);
      const cls = clRes.clients || [];
      setClients(cls);
      setDeals(dRes.deals || []);
      setInvoices(iRes.invoices || []);
      setSubs(sRes.subscriptions || []);
      if (cls.length > 0 && !invForm.clientId) {
        setInvForm((prev) => ({ ...prev, clientId: cls[0].clientId }));
      }
      if (isAdmin) {
        const eRes = await callApi<{ expenses: ExpenseRecord[] }>('expenses.list');
        setExpenses(eRes.expenses || []);
      }
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to load finance.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadFinance();
  }, [isAdmin]);

  const clientName = (cid: string) =>
    clients.find((c) => c.clientId === cid)?.companyName || cid || 'General Overhead';

  const handleVerifyOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyDeal) return;
    setBusy(true);
    try {
      await callApi('deals.verifyOrder', {
        dealId: verifyDeal.dealId,
        confirmedOrderAmount: verifyOrderAmt,
        commissionRatePct: verifyCommPct,
      });
      setVerifyDeal(null);
      showToast('Closed-won order and deterministic commission verified.', 'success');
      await loadFinance();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Verification failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await callApi('invoices.create', {
        clientId: invForm.clientId,
        invoiceType: invForm.invoiceType,
        taxPct: invForm.taxPct,
        currency: invForm.currency,
        lineItems: [
          {
            description: invForm.description,
            quantity: invForm.quantity,
            unitPrice: invForm.unitPrice,
          },
        ],
      });
      setInvModalOpen(false);
      showToast('Deterministic invoice created and PDF saved to Drive.', 'success');
      await loadFinance();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Invoice creation failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyPayment = async (inv: InvoiceRecord) => {
    const ok = await confirmAction({
      title: 'Verify Client Payment',
      message: `Confirm receipt of ${formatCurrency(inv.totalDue, inv.currency)} for ${inv.invoiceId} (Ref: ${inv.paymentReference || 'N/A'})? This activates linked subscriptions and referral rewards.`,
      confirmLabel: 'Confirm Paid',
    });
    if (!ok) return;

    try {
      await callApi('invoices.verifyPayment', { invoiceId: inv.invoiceId });
      showToast('Payment verified & invoice marked PAID.', 'success');
      await loadFinance();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Verification failed.', 'error');
    }
  };

  const handleSubStatus = async (subscriptionId: string, status: string) => {
    try {
      await callApi('subscriptions.adminUpdate', { subscriptionId, status });
      showToast('Subscription updated.', 'success');
      await loadFinance();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Update failed.', 'error');
    }
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await callApi('expenses.save', expForm);
      setExpModalOpen(false);
      showToast('Expense recorded.', 'success');
      await loadFinance();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Save failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteExpense = async (exp: ExpenseRecord) => {
    const ok = await confirmAction({
      title: 'Delete Expense Record',
      message: `Delete expense "${exp.description}" (${formatCurrency(exp.amount, exp.currency)})?`,
      confirmLabel: 'Delete',
      destructive: true,
    });
    if (!ok) return;

    try {
      await callApi('expenses.delete', { expenseId: exp.expenseId });
      showToast('Expense removed.', 'success');
      await loadFinance();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <PortalLayout mode="admin">
      <PageHeader
        title="Revenue, Expenses & Billing Control"
        subtitle="Verify closed-won deals, issue deterministic PDF invoices, confirm payments, and track business expenses."
      />

      {!isAdmin && (
        <div className="mb-4">
          <AlertBanner variant="info">
            Financial verification, invoice issuance, and expense tracking require `ADMIN` role.
          </AlertBanner>
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'DEALS', label: `Quotes & Orders (${deals.length})`, icon: TrendingUp },
          { id: 'INVOICES', label: `Invoices (${invoices.length})`, icon: FileText },
          { id: 'SUBSCRIPTIONS', label: `Subscriptions (${subs.length})`, icon: CreditCard },
          ...(isAdmin ? [{ id: 'EXPENSES', label: `Expenses (${expenses.length})`, icon: Receipt }] : []),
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
        <LoadingState rows={5} label="Loading financial records..." />
      ) : (
        <>
          {tab === 'DEALS' && (
            <Card title="Client Quotations, POs & Attributable Orders">
              {deals.length === 0 ? (
                <EmptyState
                  title="No Deals Logged"
                  description="Client quotations and purchase orders appear here for audit and commission verification."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-3 pr-4">Client</th>
                        <th className="py-3 pr-4">Quote / PO Ref</th>
                        <th className="py-3 pr-4">Quote Amt</th>
                        <th className="py-3 pr-4">Order Amt</th>
                        <th className="py-3 pr-4">Commission</th>
                        <th className="py-3 pr-4">Status</th>
                        {isAdmin && <th className="py-3 text-right">Action</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {deals.map((d) => (
                        <tr key={d.dealId}>
                          <td className="py-3 pr-4 text-xs font-bold text-indigo-900">
                            {clientName(d.clientId)}
                          </td>
                          <td className="py-3 pr-4 text-xs">
                            <p className="font-semibold text-slate-900">{d.quoteReference}</p>
                            {d.poReference && <p className="text-slate-500">PO: {d.poReference}</p>}
                          </td>
                          <td className="py-3 pr-4 tabular-nums">
                            {formatCurrency(d.quoteAmount, d.currency)}
                          </td>
                          <td className="py-3 pr-4 font-semibold tabular-nums">
                            {Number(d.confirmedOrderAmount) > 0
                              ? formatCurrency(d.confirmedOrderAmount, d.currency)
                              : '—'}
                          </td>
                          <td className="py-3 pr-4 tabular-nums">
                            {Number(d.commissionAmount) > 0
                              ? formatCurrency(d.commissionAmount, d.currency)
                              : '—'}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={statusToBadgeVariant(d.stage)}>{d.stage}</Badge>
                          </td>
                          {isAdmin && (
                            <td className="py-3 text-right">
                              {!isTruthy(d.verifiedByAdmin) ? (
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    setVerifyDeal(d);
                                    setVerifyOrderAmt(
                                      Number(d.confirmedOrderAmount) || Number(d.quoteAmount) || 0
                                    );
                                    setVerifyCommPct(Number(d.commissionRatePct) || 2.5);
                                  }}
                                >
                                  Verify Order
                                </Button>
                              ) : (
                                <Badge variant="success">Verified</Badge>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {tab === 'INVOICES' && (
            <Card
              title="Invoices & Payment Verification"
              actions={
                isAdmin && (
                  <Button size="sm" onClick={() => setInvModalOpen(true)}>
                    <Plus className="h-4 w-4" /> Issue Invoice
                  </Button>
                )
              }
            >
              {invoices.length === 0 ? (
                <EmptyState title="No Invoices" description="Issued invoices will appear here." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-3 pr-4">Invoice #</th>
                        <th className="py-3 pr-4">Client</th>
                        <th className="py-3 pr-4">Total Due</th>
                        <th className="py-3 pr-4">Payment Ref</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {invoices.map((inv) => (
                        <tr key={inv.invoiceId}>
                          <td className="py-3 pr-4 font-semibold tabular-nums">
                            {inv.invoiceId}
                            {inv.pdfDriveUrl && (
                              <a
                                href={inv.pdfDriveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-2 inline-flex items-center text-xs text-indigo-800 hover:underline"
                              >
                                PDF <ExternalLink className="ml-0.5 h-3 w-3" />
                              </a>
                            )}
                          </td>
                          <td className="py-3 pr-4 text-xs">{clientName(inv.clientId)}</td>
                          <td className="py-3 pr-4 font-bold tabular-nums">
                            {formatCurrency(inv.totalDue, inv.currency)}
                          </td>
                          <td className="py-3 pr-4 text-xs">
                            {inv.paymentReference ? (
                              <span>
                                {inv.paymentMethod}: <strong>{inv.paymentReference}</strong>
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={statusToBadgeVariant(inv.status)}>{inv.status}</Badge>
                          </td>
                          <td className="py-3 text-right">
                            {isAdmin && inv.status !== 'PAID' && inv.status !== 'VOID' && (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => void handleVerifyPayment(inv)}
                              >
                                <CheckCircle2 className="h-4 w-4" /> Verify Paid
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {tab === 'SUBSCRIPTIONS' && (
            <Card title="Client Subscriptions & Retainers">
              {subs.length === 0 ? (
                <EmptyState title="No Subscriptions" description="Client plan subscriptions appear here." />
              ) : (
                <div className="space-y-3">
                  {subs.map((s) => (
                    <div
                      key={s.subscriptionId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-sm"
                    >
                      <div>
                        <p className="text-xs font-bold text-indigo-900">{clientName(s.clientId)}</p>
                        <p className="font-bold text-slate-900">{s.planName}</p>
                        <p className="text-xs text-slate-500">
                          {s.startDate} to {s.endDate} • {formatCurrency(s.amount, s.currency)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={statusToBadgeVariant(s.status)}>{s.status}</Badge>
                        {isAdmin && (
                          <select
                            value={s.status}
                            onChange={(e) => void handleSubStatus(s.subscriptionId, e.target.value)}
                            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                          >
                            <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="EXPIRED">EXPIRED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'EXPENSES' && isAdmin && (
            <Card
              title="Operating Expenses Ledger"
              actions={
                <Button size="sm" onClick={() => setExpModalOpen(true)}>
                  <Plus className="h-4 w-4" /> Record Expense
                </Button>
              }
            >
              {expenses.length === 0 ? (
                <EmptyState
                  title="No Expenses Logged"
                  description="Record operational, data research, or marketing costs to calculate true net profit."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3 pr-4">Category</th>
                        <th className="py-3 pr-4">Client / Scope</th>
                        <th className="py-3 pr-4">Description</th>
                        <th className="py-3 pr-4">Amount</th>
                        <th className="py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {expenses.map((exp) => (
                        <tr key={exp.expenseId}>
                          <td className="py-3 pr-4 text-xs tabular-nums">{exp.expenseDate}</td>
                          <td className="py-3 pr-4">
                            <Badge variant="neutral">{exp.category}</Badge>
                          </td>
                          <td className="py-3 pr-4 text-xs">{clientName(exp.clientId)}</td>
                          <td className="py-3 pr-4 text-xs text-slate-700">{exp.description}</td>
                          <td className="py-3 pr-4 font-bold text-rose-700 tabular-nums">
                            {formatCurrency(exp.amount, exp.currency)}
                          </td>
                          <td className="py-3 text-right">
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => void handleDeleteExpense(exp)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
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
        </>
      )}

      {/* Verify Deal Modal */}
      <Modal
        open={Boolean(verifyDeal)}
        onClose={() => setVerifyDeal(null)}
        title="Verify Closed-Won Order & Commission"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleVerifyOrder} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Confirmed Order Amount ({verifyDeal?.currency || 'USD'})
            </label>
            <input
              type="number"
              min={1}
              step="0.01"
              required
              value={verifyOrderAmt}
              onChange={(e) => setVerifyOrderAmt(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Applicable Commission Rate (%)
            </label>
            <input
              type="number"
              min={0}
              step="0.1"
              required
              value={verifyCommPct}
              onChange={(e) => setVerifyCommPct(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div className="rounded-lg bg-slate-50 p-3 text-xs">
            Deterministic Commission Due:{' '}
            <strong className="text-indigo-900 tabular-nums">
              {formatCurrency(
                roundMoney((verifyOrderAmt * verifyCommPct) / 100),
                verifyDeal?.currency
              )}
            </strong>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setVerifyDeal(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={busy}>
              Confirm Verification
            </Button>
          </div>
        </form>
      </Modal>

      {/* Issue Invoice Modal */}
      <Modal
        open={invModalOpen}
        onClose={() => setInvModalOpen(false)}
        title="Issue Deterministic Invoice"
      >
        <form onSubmit={handleCreateInvoice} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              required
              value={invForm.clientId}
              onChange={(e) => setInvForm({ ...invForm, clientId: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {clients.map((c) => (
                <option key={c.clientId} value={c.clientId}>
                  {c.companyName}
                </option>
              ))}
            </select>
            <select
              value={invForm.invoiceType}
              onChange={(e) => setInvForm({ ...invForm, invoiceType: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="SUBSCRIPTION">SUBSCRIPTION</option>
              <option value="PACKAGE">PACKAGE</option>
              <option value="APPOINTMENT">APPOINTMENT</option>
              <option value="COMMISSION">COMMISSION</option>
            </select>
          </div>
          <input
            type="text"
            required
            placeholder="Line Item Description *"
            value={invForm.description}
            onChange={(e) => setInvForm({ ...invForm, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              type="number"
              min={1}
              value={invForm.quantity}
              onChange={(e) => setInvForm({ ...invForm, quantity: Number(e.target.value) })}
              placeholder="Qty"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
            <input
              type="number"
              min={0}
              step="0.01"
              value={invForm.unitPrice}
              onChange={(e) => setInvForm({ ...invForm, unitPrice: Number(e.target.value) })}
              placeholder="Unit Price"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
            <input
              type="number"
              min={0}
              step="0.1"
              value={invForm.taxPct}
              onChange={(e) => setInvForm({ ...invForm, taxPct: Number(e.target.value) })}
              placeholder="Tax %"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
            <select
              value={invForm.currency}
              onChange={(e) => setInvForm({ ...invForm, currency: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {['USD', 'INR', 'EUR', 'GBP', 'AED', 'SGD'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setInvModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={busy}>
              Generate Invoice PDF
            </Button>
          </div>
        </form>
      </Modal>

      {/* Record Expense Modal */}
      <Modal open={expModalOpen} onClose={() => setExpModalOpen(false)} title="Record Expense">
        <form onSubmit={handleSaveExpense} className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={expForm.clientId}
              onChange={(e) => setExpForm({ ...expForm, clientId: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">General Platform Overhead</option>
              {clients.map((c) => (
                <option key={c.clientId} value={c.clientId}>
                  {c.companyName}
                </option>
              ))}
            </select>
            <select
              value={expForm.category}
              onChange={(e) => setExpForm({ ...expForm, category: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="OPS_LABOR">OPS_LABOR</option>
              <option value="DATA_RESEARCH">DATA_RESEARCH</option>
              <option value="MARKETING">MARKETING</option>
              <option value="INFRASTRUCTURE">INFRASTRUCTURE</option>
              <option value="COMMISSION_PAYOUT">COMMISSION_PAYOUT</option>
              <option value="OTHER">OTHER</option>
            </select>
          </div>
          <input
            type="text"
            required
            placeholder="Expense Description *"
            value={expForm.description}
            onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="number"
              min={0.01}
              step="0.01"
              required
              value={expForm.amount}
              onChange={(e) => setExpForm({ ...expForm, amount: Number(e.target.value) })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
            <select
              value={expForm.currency}
              onChange={(e) => setExpForm({ ...expForm, currency: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {['USD', 'INR', 'EUR', 'GBP', 'AED', 'SGD'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={expForm.expenseDate}
              onChange={(e) => setExpForm({ ...expForm, expenseDate: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setExpModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={busy}>
              Save Expense
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
