import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, ClipboardList, Plus, Star, Users } from 'lucide-react';
import { isTruthy } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import type {
  AuthUser,
  ClientICP,
  ClientRecord,
  TaskRecord,
  TestimonialRecord,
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

export const AdminClientsTasksPage: React.FC = () => {
  const { isAdmin } = useAuth();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<'CLIENTS' | 'TASKS' | 'TESTIMONIALS' | 'USERS'>('CLIENTS');
  const [loading, setLoading] = useState(true);

  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [icps, setIcps] = useState<ClientICP[]>([]);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);

  const [inspectIcp, setInspectIcp] = useState<ClientICP | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    taskId: '',
    clientId: '',
    assignedToUserId: '',
    title: '',
    description: '',
    category: 'RESEARCH',
    priority: 'MEDIUM',
    dueDate: '',
    status: 'TODO',
  });
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cRes, tRes, revRes] = await Promise.all([
        callApi<{ clients: ClientRecord[]; icps: ClientICP[] }>('admin.listClients'),
        callApi<{ tasks: TaskRecord[] }>('tasks.list'),
        callApi<{ testimonials: TestimonialRecord[] }>('testimonials.list'),
      ]);
      setClients(cRes.clients || []);
      setIcps(cRes.icps || []);
      setTasks(tRes.tasks || []);
      setTestimonials(revRes.testimonials || []);

      if (isAdmin) {
        const uRes = await callApi<{ users: AuthUser[] }>('admin.listUsers');
        setUsers(uRes.users || []);
      }
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to load data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, [isAdmin]);

  const handleApproveClient = async (client: ClientRecord, status: 'ACTIVE' | 'PAUSED') => {
    const ok = await confirmAction({
      title: status === 'ACTIVE' ? 'Activate & Provision Workspace' : 'Pause Client Workspace',
      message:
        status === 'ACTIVE'
          ? `Activate "${client.companyName}" and provision its isolated Google Drive folder?`
          : `Pause outreach and workspace activity for "${client.companyName}"?`,
      confirmLabel: status === 'ACTIVE' ? 'Activate Client' : 'Pause Client',
    });
    if (!ok) return;

    try {
      const res = await callApi<{ client: ClientRecord }>('admin.approveClient', {
        clientId: client.clientId,
        onboardingStatus: status,
      });
      setClients((prev) =>
        prev.map((c) => (c.clientId === client.clientId ? res.client : c))
      );
      showToast(`Client ${status.toLowerCase()}.`, 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Action failed.', 'error');
    }
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await callApi<{ task: TaskRecord }>('tasks.save', taskForm);
      setTasks((prev) => {
        const exists = prev.some((t) => t.taskId === res.task.taskId);
        return exists
          ? prev.map((t) => (t.taskId === res.task.taskId ? res.task : t))
          : [res.task, ...prev];
      });
      setTaskModalOpen(false);
      showToast('Task saved.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Task save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickTaskStatus = async (t: TaskRecord, status: string) => {
    try {
      const res = await callApi<{ task: TaskRecord }>('tasks.save', { ...t, status });
      setTasks((prev) => prev.map((x) => (x.taskId === t.taskId ? res.task : x)));
      showToast('Task status updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Update failed.', 'error');
    }
  };

  const handleModerateTestimonial = async (
    t: TestimonialRecord,
    verifiedByAdmin: boolean,
    isPublished: boolean
  ) => {
    try {
      const res = await callApi<{ testimonial: TestimonialRecord }>('testimonials.moderate', {
        testimonialId: t.testimonialId,
        verifiedByAdmin,
        isPublished,
      });
      setTestimonials((prev) =>
        prev.map((x) => (x.testimonialId === t.testimonialId ? res.testimonial : x))
      );
      showToast('Testimonial moderation updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Moderation failed.', 'error');
    }
  };

  const handleUpdateUser = async (userId: string, patch: { role?: string; status?: string }) => {
    try {
      const res = await callApi<{ user: AuthUser }>('admin.updateUser', { userId, ...patch });
      setUsers((prev) => prev.map((u) => (u.userId === userId ? res.user : u)));
      showToast('User account updated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Update failed.', 'error');
    }
  };

  const staffUsers = users.filter((u) => u.role === 'ADMIN' || u.role === 'OPS_MANAGER');

  return (
    <PortalLayout mode="admin">
      <PageHeader
        title="Clients, Tasks & Governance"
        subtitle="Approve client workspaces, allocate operations tasks, verify reviews, and manage RBAC users."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { id: 'CLIENTS', label: `Clients (${clients.length})`, icon: Building2 },
          { id: 'TASKS', label: `Ops Tasks (${tasks.length})`, icon: ClipboardList },
          { id: 'TESTIMONIALS', label: `Reviews (${testimonials.length})`, icon: Star },
          ...(isAdmin ? [{ id: 'USERS', label: `Users & RBAC (${users.length})`, icon: Users }] : []),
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
        <LoadingState rows={4} label="Loading management tables..." />
      ) : (
        <>
          {tab === 'CLIENTS' && (
            <Card title="Registered Client Workspaces">
              {clients.length === 0 ? (
                <EmptyState
                  title="No Clients Registered Yet"
                  description="New client registrations will appear here for onboarding approval and Drive provisioning."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-3 pr-4">Company</th>
                        <th className="py-3 pr-4">Contact</th>
                        <th className="py-3 pr-4">ICP</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Admin Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {clients.map((cl) => {
                        const icp = icps.find((i) => i.clientId === cl.clientId);
                        return (
                          <tr key={cl.clientId}>
                            <td className="py-3.5 pr-4">
                              <p className="font-bold text-slate-900">{cl.companyName}</p>
                              <p className="text-xs text-slate-500">
                                {cl.industry} • {cl.country}
                              </p>
                            </td>
                            <td className="py-3.5 pr-4 text-xs">
                              <p className="font-medium text-slate-900">{cl.contactName}</p>
                              <p className="text-slate-500">{cl.contactEmail}</p>
                            </td>
                            <td className="py-3.5 pr-4">
                              {icp ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setInspectIcp(icp)}
                                >
                                  View ICP ({icp.approvalStatus})
                                </Button>
                              ) : (
                                <span className="text-xs text-slate-400">Not submitted</span>
                              )}
                            </td>
                            <td className="py-3.5 pr-4">
                              <Badge variant={statusToBadgeVariant(cl.onboardingStatus)}>
                                {cl.onboardingStatus}
                              </Badge>
                            </td>
                            <td className="py-3.5 text-right">
                              {isAdmin && (
                                <div className="inline-flex gap-2">
                                  {cl.onboardingStatus !== 'ACTIVE' ? (
                                    <Button
                                      size="sm"
                                      onClick={() => void handleApproveClient(cl, 'ACTIVE')}
                                    >
                                      <CheckCircle2 className="h-4 w-4" />
                                      Activate &amp; Provision
                                    </Button>
                                  ) : (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => void handleApproveClient(cl, 'PAUSED')}
                                    >
                                      Pause
                                    </Button>
                                  )}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {tab === 'TASKS' && (
            <Card
              title="Operations Task Allocation & Tracking"
              actions={
                <Button
                  size="sm"
                  onClick={() => {
                    setTaskForm({
                      taskId: '',
                      clientId: clients[0]?.clientId || '',
                      assignedToUserId: staffUsers[0]?.userId || '',
                      title: '',
                      description: '',
                      category: 'RESEARCH',
                      priority: 'MEDIUM',
                      dueDate: new Date().toISOString().slice(0, 10),
                      status: 'TODO',
                    });
                    setTaskModalOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" /> Assign Task
                </Button>
              }
            >
              {tasks.length === 0 ? (
                <EmptyState
                  title="No Operational Tasks"
                  description="Assign buyer discovery, outreach drafting, or follow-up tasks to staff."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-3 pr-4">Task</th>
                        <th className="py-3 pr-4">Category</th>
                        <th className="py-3 pr-4">Priority</th>
                        <th className="py-3 pr-4">Due Date</th>
                        <th className="py-3 pr-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {tasks.map((t) => (
                        <tr key={t.taskId}>
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-slate-900">{t.title}</p>
                            <p className="text-xs text-slate-500">{t.description}</p>
                          </td>
                          <td className="py-3 pr-4 text-xs">{t.category}</td>
                          <td className="py-3 pr-4">
                            <Badge variant={t.priority === 'URGENT' ? 'danger' : 'primary'}>
                              {t.priority}
                            </Badge>
                          </td>
                          <td className="py-3 pr-4 text-xs tabular-nums">{t.dueDate || '—'}</td>
                          <td className="py-3 pr-4">
                            <select
                              value={t.status}
                              onChange={(e) => void handleQuickTaskStatus(t, e.target.value)}
                              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                            >
                              <option value="TODO">To Do</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="BLOCKED">Blocked</option>
                              <option value="DONE">Done</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {tab === 'TESTIMONIALS' && (
            <Card title="Client Feedback Moderation">
              {testimonials.length === 0 ? (
                <EmptyState
                  title="No Submitted Testimonials"
                  description="Genuine reviews submitted by clients from their portal will appear here for Admin verification."
                />
              ) : (
                <div className="space-y-3">
                  {testimonials.map((rev) => (
                    <div
                      key={rev.testimonialId}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="max-w-2xl">
                        <p className="text-sm font-bold text-slate-900">
                          {rev.authorName} ({rev.authorTitle}, {rev.companyName}) — {rev.rating}/5
                        </p>
                        <p className="mt-1 text-sm text-slate-600">“{rev.quoteText}”</p>
                      </div>
                      {isAdmin && (
                        <div className="flex gap-2">
                          {!isTruthy(rev.isPublished) ? (
                            <Button
                              size="sm"
                              onClick={() => void handleModerateTestimonial(rev, true, true)}
                            >
                              Verify &amp; Publish
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => void handleModerateTestimonial(rev, true, false)}
                            >
                              Unpublish
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === 'USERS' && isAdmin && (
            <Card title="Platform Users & Role-Based Access Control">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-3 pr-4">User</th>
                      <th className="py-3 pr-4">Email</th>
                      <th className="py-3 pr-4">Role</th>
                      <th className="py-3 pr-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.userId}>
                        <td className="py-3 pr-4 font-semibold text-slate-900">{u.fullName}</td>
                        <td className="py-3 pr-4 text-xs text-slate-600">{u.email}</td>
                        <td className="py-3 pr-4">
                          <select
                            value={u.role}
                            onChange={(e) => void handleUpdateUser(u.userId, { role: e.target.value })}
                            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                          >
                            <option value="CLIENT">CLIENT</option>
                            <option value="OPS_MANAGER">OPS_MANAGER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>
                        <td className="py-3 pr-4">
                          <select
                            value={u.status || 'ACTIVE'}
                            onChange={(e) =>
                              void handleUpdateUser(u.userId, { status: e.target.value })
                            }
                            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                          >
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="SUSPENDED">SUSPENDED</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}

      {/* Inspect ICP Modal */}
      <Modal
        open={Boolean(inspectIcp)}
        onClose={() => setInspectIcp(null)}
        title="Client ICP Brief"
      >
        {inspectIcp && (
          <div className="space-y-3 text-sm text-slate-700">
            <p><strong>Products:</strong> {inspectIcp.productSummary}</p>
            <p><strong>Value Prop:</strong> {inspectIcp.valueProposition}</p>
            <p><strong>Pricing:</strong> {inspectIcp.pricingStructure} (Avg {inspectIcp.avgDealSize} {inspectIcp.currency})</p>
            <p><strong>Target Industries:</strong> {inspectIcp.targetIndustries}</p>
            <p><strong>Geographies:</strong> {inspectIcp.geographicalCoverage}</p>
            <p><strong>Decision Makers:</strong> {inspectIcp.decisionMakerTitles}</p>
            <p><strong>Sales Objectives:</strong> {inspectIcp.salesObjectives}</p>
            <p><strong>Exclusions:</strong> {inspectIcp.exclusions || 'None'}</p>
          </div>
        )}
      </Modal>

      {/* Assign Task Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Assign Operations Task"
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Task Title *</label>
            <input
              type="text"
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Client</label>
              <select
                value={taskForm.clientId}
                onChange={(e) => setTaskForm({ ...taskForm, clientId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Platform General</option>
                {clients.map((c) => (
                  <option key={c.clientId} value={c.clientId}>
                    {c.companyName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Assign To</label>
              <select
                value={taskForm.assignedToUserId}
                onChange={(e) => setTaskForm({ ...taskForm, assignedToUserId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Me / Unassigned</option>
                {staffUsers.map((u) => (
                  <option key={u.userId} value={u.userId}>
                    {u.fullName} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <select
              value={taskForm.category}
              onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="RESEARCH">Research</option>
              <option value="OUTREACH">Outreach</option>
              <option value="FOLLOW_UP">Follow-Up</option>
              <option value="ONBOARDING">Onboarding</option>
              <option value="BILLING">Billing</option>
            </select>
            <select
              value={taskForm.priority}
              onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
            <input
              type="date"
              value={taskForm.dueDate}
              onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <textarea
            rows={3}
            value={taskForm.description}
            onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
            placeholder="Instructions and SLA details..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Save Task
            </Button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
};
