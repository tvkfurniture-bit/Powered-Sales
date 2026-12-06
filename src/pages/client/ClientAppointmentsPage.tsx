import React, { useEffect, useState } from 'react';
import { Calendar, CalendarPlus, ExternalLink } from 'lucide-react';
import { formatDateTime, isTruthy } from '../../config/constants';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type { AppointmentRecord, ProspectRecord } from '../../types';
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

export const ClientAppointmentsPage: React.FC = () => {
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [prospects, setProspects] = useState<ProspectRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    prospectId: '',
    title: '',
    scheduledStart: '',
    scheduledEnd: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    attendeesEmail: '',
    meetingLink: '',
    outcomeNotes: '',
  });

  const [editApt, setEditApt] = useState<AppointmentRecord | null>(null);
  const [editStatus, setEditStatus] = useState('COMPLETED');
  const [editNotes, setEditNotes] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [aptRes, prsRes] = await Promise.all([
        callApi<{ appointments: AppointmentRecord[] }>('appointments.list'),
        callApi<{ prospects: ProspectRecord[] }>('prospects.list'),
      ]);
      setAppointments(aptRes.appointments || []);
      setProspects(prsRes.prospects || []);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to load appointments.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSelectProspect = (prospectId: string) => {
    const p = prospects.find((item) => item.prospectId === prospectId);
    setForm((prev) => ({
      ...prev,
      prospectId,
      title: p ? `Discovery Call: ${p.companyName}` : prev.title,
      attendeesEmail: p ? p.email : prev.attendeesEmail,
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await callApi<{ appointment: AppointmentRecord }>('appointments.create', {
        ...form,
        scheduledStart: new Date(form.scheduledStart).toISOString(),
        scheduledEnd: new Date(form.scheduledEnd).toISOString(),
      });
      setAppointments((prev) => [res.appointment, ...prev]);
      setCreateOpen(false);
      showToast('Appointment scheduled and synced to Google Calendar.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Scheduling failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editApt) return;
    setSaving(true);
    try {
      const res = await callApi<{ appointment: AppointmentRecord }>('appointments.update', {
        appointmentId: editApt.appointmentId,
        status: editStatus,
        outcomeNotes: editNotes,
      });
      setAppointments((prev) =>
        prev.map((a) => (a.appointmentId === editApt.appointmentId ? res.appointment : a))
      );
      setEditApt(null);
      showToast('Appointment outcome updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout mode="client">
      <PageHeader
        title="Sales Appointments & Discovery Calls"
        subtitle="Calendar-synced meetings arranged with qualified B2B decision-makers."
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <CalendarPlus className="h-4 w-4" />
            Schedule Meeting
          </Button>
        }
      />

      {loading ? (
        <LoadingState rows={4} label="Loading appointments..." />
      ) : appointments.length === 0 ? (
        <EmptyState
          icon={<Calendar className="h-6 w-6" />}
          title="No Appointments Scheduled Yet"
          description="Booked prospect meetings will appear here with automated 24-hour reminders."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              Schedule First Meeting
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {appointments.map((apt) => (
            <Card
              key={apt.appointmentId}
              title={apt.title}
              subtitle={`${formatDateTime(apt.scheduledStart)} (${apt.timezone})`}
              actions={<Badge variant={statusToBadgeVariant(apt.status)}>{apt.status}</Badge>}
            >
              <div className="space-y-3 text-xs text-slate-600">
                <p>
                  <strong>Attendees:</strong> {apt.attendeesEmail || '—'}
                </p>
                {apt.meetingLink && (
                  <p>
                    <a
                      href={apt.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-indigo-900 hover:underline"
                    >
                      Join Video Call <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </p>
                )}
                {apt.outcomeNotes && (
                  <p className="rounded-lg bg-slate-50 p-2.5 text-slate-700">
                    <strong>Notes:</strong> {apt.outcomeNotes}
                  </p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex gap-1.5">
                    {isTruthy(apt.verifiedByAdmin) && (
                      <Badge variant={isTruthy(apt.isBillableQualified) ? 'success' : 'neutral'}>
                        {isTruthy(apt.isBillableQualified) ? 'Verified Qualified' : 'Reviewed'}
                      </Badge>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditApt(apt);
                      setEditStatus(apt.status);
                      setEditNotes(apt.outcomeNotes || '');
                    }}
                  >
                    Log Outcome
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Schedule Meeting Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Schedule Prospect Meeting">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Link to Prospect (Optional)
            </label>
            <select
              value={form.prospectId}
              onChange={(e) => handleSelectProspect(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Select Prospect --</option>
              {prospects.map((p) => (
                <option key={p.prospectId} value={p.prospectId}>
                  {p.companyName} — {p.contactName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Meeting Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Start Date &amp; Time *</label>
              <input
                type="datetime-local"
                required
                value={form.scheduledStart}
                onChange={(e) => setForm({ ...form, scheduledStart: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">End Date &amp; Time *</label>
              <input
                type="datetime-local"
                required
                value={form.scheduledEnd}
                onChange={(e) => setForm({ ...form, scheduledEnd: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Attendee Email(s)</label>
              <input
                type="text"
                placeholder="buyer@company.com"
                value={form.attendeesEmail}
                onChange={(e) => setForm({ ...form, attendeesEmail: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Video Meeting URL (Optional)
              </label>
              <input
                type="url"
                placeholder="https://meet.google.com/..."
                value={form.meetingLink}
                onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Confirm &amp; Sync Calendar
            </Button>
          </div>
        </form>
      </Modal>

      {/* Update Outcome Modal */}
      <Modal
        open={Boolean(editApt)}
        onClose={() => setEditApt(null)}
        title="Log Meeting Outcome"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Meeting Status</label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="SCHEDULED">Scheduled</option>
              <option value="COMPLETED">Completed</option>
              <option value="NO_SHOW">No Show</option>
              <option value="RESCHEDULED">Rescheduled</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Outcome Notes</label>
            <textarea
              rows={3}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder="Buyer requirements, next step, quotation requested..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditApt(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Outcome
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
