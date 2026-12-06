import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { formatCurrency, isTruthy, safeJsonParse } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type { ServiceOffering } from '../../types';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  LoadingState,
  Modal,
  PageHeader,
} from '../../components/ui/CommonUI';

export const AdminServicesPage: React.FC = () => {
  const { isAdmin, refreshPublicData } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [services, setServices] = useState<ServiceOffering[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    serviceId: '',
    slug: '',
    title: '',
    category: 'DISCOVERY',
    shortSummary: '',
    fullDescription: '',
    deliverablesText: '',
    eligibility: '',
    pricingModel: 'SUBSCRIPTION',
    basePrice: 0,
    currency: 'USD',
    billingCycle: 'MONTHLY',
    includedUnits: 0,
    commissionRatePct: 0,
    displayOrder: 1,
    isActive: true,
  });

  const loadServices = async () => {
    setLoading(true);
    try {
      const res = await callApi<{ services: ServiceOffering[] }>('services.list');
      setServices(res.services || []);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to load services.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadServices();
  }, []);

  const openNew = () => {
    setForm({
      serviceId: '',
      slug: '',
      title: '',
      category: 'DISCOVERY',
      shortSummary: '',
      fullDescription: '',
      deliverablesText: '',
      eligibility: '',
      pricingModel: 'SUBSCRIPTION',
      basePrice: 499,
      currency: 'USD',
      billingCycle: 'MONTHLY',
      includedUnits: 25,
      commissionRatePct: 0,
      displayOrder: services.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (srv: ServiceOffering) => {
    const deliverables = safeJsonParse<string[]>(srv.deliverablesJson, []);
    setForm({
      serviceId: srv.serviceId,
      slug: srv.slug,
      title: srv.title,
      category: srv.category,
      shortSummary: srv.shortSummary,
      fullDescription: srv.fullDescription,
      deliverablesText: deliverables.join('\n'),
      eligibility: srv.eligibility,
      pricingModel: srv.pricingModel,
      basePrice: Number(srv.basePrice) || 0,
      currency: srv.currency || 'USD',
      billingCycle: srv.billingCycle || 'MONTHLY',
      includedUnits: Number(srv.includedUnits) || 0,
      commissionRatePct: Number(srv.commissionRatePct) || 0,
      displayOrder: Number(srv.displayOrder) || 1,
      isActive: isTruthy(srv.isActive),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const deliverables = form.deliverablesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      await callApi('services.save', {
        ...form,
        deliverables,
      });
      setModalOpen(false);
      showToast('Service offering saved.', 'success');
      await loadServices();
      await refreshPublicData();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (srv: ServiceOffering) => {
    const ok = await confirmAction({
      title: 'Delete Service Offering',
      message: `Are you sure you want to permanently remove "${srv.title}" from the catalogue?`,
      confirmLabel: 'Delete Service',
      destructive: true,
    });
    if (!ok) return;

    try {
      await callApi('services.delete', { serviceId: srv.serviceId });
      showToast('Service removed.', 'success');
      await loadServices();
      await refreshPublicData();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <PortalLayout mode="admin">
      <PageHeader
        title="Service & Package Catalogue"
        subtitle="Manage public solutions, pricing models, deliverables, and verified commission rates."
        actions={
          isAdmin && (
            <Button size="sm" onClick={openNew}>
              <Plus className="h-4 w-4" />
              Add Service Offering
            </Button>
          )
        }
      />

      {!isAdmin && (
        <div className="mb-4">
          <AlertBanner variant="info">
            Read-only view. Only Super Administrators (`ADMIN`) can modify commercial catalogue items.
          </AlertBanner>
        </div>
      )}

      {loading ? (
        <LoadingState rows={4} label="Loading service catalogue..." />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Order &amp; Title</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Model</th>
                  <th className="py-3 pr-4">Base Price</th>
                  <th className="py-3 pr-4">Commission</th>
                  <th className="py-3 pr-4">Status</th>
                  {isAdmin && <th className="py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((srv) => (
                  <tr key={srv.serviceId}>
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-slate-900">
                        #{srv.displayOrder} {srv.title}
                      </p>
                      <p className="text-xs text-slate-500">/{srv.slug}</p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge variant="primary">{srv.category}</Badge>
                    </td>
                    <td className="py-3.5 pr-4 text-xs">{srv.pricingModel}</td>
                    <td className="py-3.5 pr-4 font-semibold tabular-nums">
                      {formatCurrency(srv.basePrice, srv.currency)} ({srv.billingCycle})
                    </td>
                    <td className="py-3.5 pr-4 tabular-nums">{srv.commissionRatePct}%</td>
                    <td className="py-3.5 pr-4">
                      <Badge variant={isTruthy(srv.isActive) ? 'success' : 'neutral'}>
                        {isTruthy(srv.isActive) ? 'Active' : 'Hidden'}
                      </Badge>
                    </td>
                    {isAdmin && (
                      <td className="py-3.5 text-right">
                        <div className="inline-flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => openEdit(srv)}>
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => void handleDelete(srv)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    )}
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
        title={form.serviceId ? 'Edit Service Offering' : 'Create Service Offering'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">URL Slug *</label>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="e.g., buyer-discovery"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="DISCOVERY">DISCOVERY</option>
                <option value="LEADS">LEADS</option>
                <option value="APPOINTMENTS">APPOINTMENTS</option>
                <option value="CONVERSION">CONVERSION</option>
                <option value="GROWTH">GROWTH</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Pricing Model</label>
              <select
                value={form.pricingModel}
                onChange={(e) => setForm({ ...form, pricingModel: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="SUBSCRIPTION">SUBSCRIPTION</option>
                <option value="FIXED_CAMPAIGN">FIXED_CAMPAIGN</option>
                <option value="LEAD_PACKAGE">LEAD_PACKAGE</option>
                <option value="PER_APPOINTMENT">PER_APPOINTMENT</option>
                <option value="COMMISSION">COMMISSION</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Base Price</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.basePrice}
                onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Currency</label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {['USD', 'INR', 'EUR', 'GBP', 'AED', 'SGD'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Billing Cycle</label>
              <select
                value={form.billingCycle}
                onChange={(e) => setForm({ ...form, billingCycle: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="MONTHLY">MONTHLY</option>
                <option value="ONE_TIME">ONE_TIME</option>
                <option value="PER_UNIT">PER_UNIT</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Included Units</label>
              <input
                type="number"
                min={0}
                value={form.includedUnits}
                onChange={(e) => setForm({ ...form, includedUnits: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Commission %</label>
              <input
                type="number"
                min={0}
                step="0.1"
                value={form.commissionRatePct}
                onChange={(e) => setForm({ ...form, commissionRatePct: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Display Order</label>
              <input
                type="number"
                min={1}
                value={form.displayOrder}
                onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Short Summary *</label>
            <input
              type="text"
              required
              value={form.shortSummary}
              onChange={(e) => setForm({ ...form, shortSummary: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Full Description</label>
            <textarea
              rows={3}
              value={form.fullDescription}
              onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Deliverables (One per line)
            </label>
            <textarea
              rows={3}
              value={form.deliverablesText}
              onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Eligibility</label>
            <input
              type="text"
              value={form.eligibility}
              onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            Visible on Public Website
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Offering
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
