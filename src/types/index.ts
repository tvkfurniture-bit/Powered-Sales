/**
 * ==============================================================================
 * Sales as a Service (SaaS) — Shared TypeScript Domain & API Types
 * ==============================================================================
 */

export type UserRole = 'ADMIN' | 'OPS_MANAGER' | 'CLIENT';

export type PipelineStage =
  | 'NEW'
  | 'QUEUED'
  | 'CONTACTED'
  | 'REPLIED'
  | 'QUALIFIED'
  | 'MEETING_BOOKED'
  | 'QUOTED'
  | 'WON'
  | 'LOST'
  | 'UNSUBSCRIBED';

export interface ApiError {
  code: string;
  message: string;
}

export interface ApiMeta {
  timestamp: string;
  requestId: string;
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data: T | null;
  error: ApiError | null;
  meta: ApiMeta;
}

export interface AuthUser {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  clientId: string;
  status?: string;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface ClientRecord {
  clientId: string;
  companyName: string;
  industry: string;
  website: string;
  country: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  assignedOpsUserId: string;
  onboardingStatus: 'NEW' | 'ICP_SUBMITTED' | 'ACTIVE' | 'PAUSED' | string;
  driveFolderId: string;
  referredByCode: string;
  referralCode: string;
  referralCreditBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface ClientICP {
  icpId: string;
  clientId: string;
  productSummary: string;
  valueProposition: string;
  pricingStructure: string;
  avgDealSize: number;
  currency: string;
  targetIndustries: string;
  geographicalCoverage: string;
  decisionMakerTitles: string;
  companySizeRange: string;
  exclusions: string;
  salesObjectives: string;
  aiSynthesisJson: string;
  marketResearchJson: string;
  brochureDriveUrl: string;
  approvalStatus: 'DRAFT' | 'APPROVED' | string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceOffering {
  serviceId: string;
  slug: string;
  title: string;
  category: 'DISCOVERY' | 'LEADS' | 'APPOINTMENTS' | 'CONVERSION' | 'GROWTH' | string;
  shortSummary: string;
  fullDescription: string;
  deliverablesJson: string;
  eligibility: string;
  pricingModel: 'SUBSCRIPTION' | 'FIXED_CAMPAIGN' | 'LEAD_PACKAGE' | 'PER_APPOINTMENT' | 'COMMISSION' | string;
  basePrice: number;
  currency: string;
  billingCycle: 'MONTHLY' | 'ONE_TIME' | 'PER_UNIT' | string;
  includedUnits: number;
  commissionRatePct: number;
  faqsJson: string;
  isActive: boolean | string;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubscriptionRecord {
  subscriptionId: string;
  clientId: string;
  serviceId: string;
  planName: string;
  pricingModel: string;
  amount: number;
  currency: string;
  commissionRatePct: number;
  leadQuotaTotal: number;
  leadQuotaUsed: number;
  appointmentQuotaTotal: number;
  appointmentQuotaUsed: number;
  startDate: string;
  endDate: string;
  autoRenewAlert: boolean | string;
  status: 'PENDING_PAYMENT' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignRecord {
  campaignId: string;
  clientId: string;
  icpId: string;
  campaignName: string;
  objective: string;
  channel: string;
  step1Subject: string;
  step1Body: string;
  step2DelayDays: number;
  step2Subject: string;
  step2Body: string;
  step3DelayDays: number;
  step3Subject: string;
  step3Body: string;
  linkedinScript: string;
  whatsappScript: string;
  callScript: string;
  dailySendLimit: number;
  clientApproved: boolean | string;
  adminApproved: boolean | string;
  approvedByUserId: string;
  approvedAt: string;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | string;
  createdAt: string;
  updatedAt: string;
}

export interface ProspectRecord {
  prospectId: string;
  clientId: string;
  campaignId: string;
  companyName: string;
  industry: string;
  country: string;
  website: string;
  contactName: string;
  jobTitle: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  source: string;
  fitScore: number;
  aiRationale: string;
  clientApproval: 'PENDING' | 'APPROVED' | 'REJECTED' | string;
  pipelineStage: PipelineStage;
  currentStep: number;
  nextFollowUpAt: string;
  assignedNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachLog {
  logId: string;
  clientId: string;
  campaignId: string;
  prospectId: string;
  direction: 'OUTBOUND' | 'INBOUND';
  channel: string;
  stepNumber: number;
  gmailMessageId: string;
  gmailThreadId: string;
  subject: string;
  bodySnippet: string;
  aiIntent: string;
  aiSuggestedReply: string;
  deliveryStatus: string;
  timestamp: string;
}

export interface AppointmentRecord {
  appointmentId: string;
  clientId: string;
  prospectId: string;
  title: string;
  scheduledStart: string;
  scheduledEnd: string;
  timezone: string;
  calendarEventId: string;
  meetingLink: string;
  attendeesEmail: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'NO_SHOW' | 'RESCHEDULED' | 'CANCELLED' | string;
  outcomeNotes: string;
  isBillableQualified: boolean | string;
  verifiedByAdmin: boolean | string;
  createdAt: string;
  updatedAt: string;
}

export interface QuoteOrderDeal {
  dealId: string;
  clientId: string;
  prospectId: string;
  subscriptionId: string;
  quoteReference: string;
  quoteAmount: number;
  currency: string;
  quoteDate: string;
  quoteDriveUrl: string;
  poReference: string;
  confirmedOrderAmount: number;
  orderDate: string;
  poDriveUrl: string;
  stage: 'QUOTATION_SENT' | 'NEGOTIATION' | 'ORDER_CONFIRMED' | 'CANCELLED' | string;
  verifiedByAdmin: boolean | string;
  verifiedAt: string;
  commissionRatePct: number;
  commissionAmount: number;
  invoiceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceRecord {
  invoiceId: string;
  clientId: string;
  subscriptionId: string;
  invoiceType: string;
  lineItemsJson: string;
  subtotal: number;
  taxPct: number;
  taxAmount: number;
  referralCreditApplied: number;
  totalDue: number;
  currency: string;
  dueDate: string;
  status: 'DRAFT' | 'ISSUED' | 'PAYMENT_SUBMITTED' | 'PAID' | 'OVERDUE' | 'VOID' | string;
  paymentMethod: string;
  paymentReference: string;
  paymentSubmittedAt: string;
  paidVerifiedAt: string;
  paidVerifiedBy: string;
  pdfDriveUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskRecord {
  taskId: string;
  clientId: string;
  assignedToUserId: string;
  createdByUserId: string;
  title: string;
  description: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | string;
  dueDate: string;
  status: 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE' | string;
  calendarEventId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseRecord {
  expenseId: string;
  clientId: string;
  category: string;
  description: string;
  amount: number;
  currency: string;
  expenseDate: string;
  receiptDriveUrl: string;
  recordedByUserId: string;
  createdAt: string;
}

export interface TestimonialRecord {
  testimonialId: string;
  clientId: string;
  serviceSlug: string;
  authorName: string;
  authorTitle: string;
  companyName: string;
  industry: string;
  rating: number;
  quoteText: string;
  verifiedByAdmin: boolean | string;
  isPublished: boolean | string;
  createdAt: string;
}

export interface EnquiryRecord {
  enquiryId: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  industry: string;
  interestedServiceSlug: string;
  message: string;
  preferredSlot: string;
  referralCode: string;
  status: 'NEW' | 'CONTACTED' | 'CONVERTED' | 'CLOSED' | string;
  createdAt: string;
}

export interface ReferralRecord {
  referralId: string;
  referrerClientId: string;
  referralCode: string;
  referredEmail: string;
  referredClientId: string;
  status: string;
  rewardAmount: number;
  rewardAppliedInvoiceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicket {
  ticketId: string;
  clientId: string;
  createdByUserId: string;
  subject: string;
  category: string;
  priority: string;
  message: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | string;
  adminResponse: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationRecord {
  notificationId: string;
  userId: string;
  clientId: string;
  title: string;
  message: string;
  type: 'INFO' | 'APPROVAL_REQUIRED' | 'SUCCESS' | 'WARNING' | string;
  actionUrl: string;
  isRead: boolean | string;
  createdAt: string;
}

export interface PerformanceReport {
  reportId: string;
  clientId: string;
  periodLabel: string;
  metricsJson: string;
  aiRecommendations: string;
  pdfDriveUrl: string;
  generatedByUserId: string;
  createdAt: string;
}

export interface MarketingSubscriber {
  subscriberId: string;
  email: string;
  name: string;
  source: string;
  unsubscribeToken: string;
  status: 'SUBSCRIBED' | 'UNSUBSCRIBED' | string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  auditId: string;
  timestamp: string;
  actorUserId: string;
  actorRole: string;
  clientId: string;
  action: string;
  targetEntity: string;
  targetId: string;
  detailsJson: string;
  status: string;
}

export interface AutomationLogRecord {
  runId: string;
  timestamp: string;
  jobName: string;
  status: string;
  itemsProcessed: number;
  durationMs: number;
  message: string;
}

export interface SettingRecord {
  key: string;
  value: string;
  category: string;
  isPublic: boolean | string;
  description: string;
  updatedAt: string;
  updatedBy: string;
}

export interface QuotaDiagnostics {
  remainingGmailQuota: number;
  configuredDailyCap: number;
  reservedTransactionalBuffer: number;
  campaignAllowanceRemaining: number;
  geminiConfigured: boolean;
}

export interface ClientDashboardData {
  client: ClientRecord | null;
  icp: ClientICP | null;
  activeSubscription: SubscriptionRecord | null;
  kpis: {
    totalProspects: number;
    approvedProspects: number;
    outboundSent: number;
    inboundReplies: number;
    appointmentsScheduled: number;
    appointmentsCompleted: number;
    openPipelineValue: number;
    confirmedRevenue: number;
    pendingApprovals: number;
    unpaidInvoicesCount: number;
  };
  upcomingAppointments: AppointmentRecord[];
}

export interface AdminOverviewData {
  financials: {
    paidRevenue: number;
    pendingRevenue: number;
    totalExpenses: number;
    netProfit: number;
    activeSubscriptions: number;
    totalClientRevenueAttributed: number;
  };
  operations: {
    totalClients: number;
    activeClients: number;
    totalProspects: number;
    outboundSent: number;
    inboundReplies: number;
    appointmentsTotal: number;
    newEnquiries: number;
  };
  growthExperiments: {
    positiveReplyRatePct: number;
    meetingConversionPct: number;
    referralsTotal: number;
    referralsConverted: number;
  };
  quotas: QuotaDiagnostics;
}
