import type { PipelineStage, ServiceOffering } from '../types';

export const ENV_CONFIG = {
  GAS_WEBAPP_URL: (import.meta.env.VITE_GAS_WEBAPP_URL || '').trim(),
  APP_NAME: (import.meta.env.VITE_APP_NAME || 'Sales as a Service').trim(),
  DEFAULT_CURRENCY: (import.meta.env.VITE_DEFAULT_CURRENCY || 'USD').trim().toUpperCase(),
};

export const ROUTES = {
  HOME: '/',
  SERVICES: '/services',
  SERVICE_DETAIL: '/services/:slug',
  HOW_IT_WORKS: '/how-it-works',
  PRICING: '/pricing',
  ABOUT: '/about',
  FAQS: '/faqs',
  CONTACT: '/contact',
  TERMS: '/terms',
  PRIVACY: '/privacy',

  LOGIN: '/login',
  REGISTER: '/register',
  ADMIN_LOGIN: '/admin-login',
  UNSUBSCRIBE: '/unsubscribe',

  CLIENT_DASHBOARD: '/app/dashboard',
  CLIENT_ICP: '/app/icp',
  CLIENT_PROSPECTS: '/app/prospects',
  CLIENT_CAMPAIGNS: '/app/campaigns',
  CLIENT_APPOINTMENTS: '/app/appointments',
  CLIENT_REVENUE: '/app/revenue',
  CLIENT_BILLING: '/app/billing',
  CLIENT_GROWTH_SUPPORT: '/app/growth-support',

  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_CLIENTS_TASKS: '/admin/clients-tasks',
  ADMIN_SERVICES: '/admin/services',
  ADMIN_PIPELINE_OPS: '/admin/pipeline-ops',
  ADMIN_FINANCE: '/admin/finance',
  ADMIN_SYSTEM: '/admin/system',
} as const;

export const TARGET_INDUSTRIES = [
  'B2B Manufacturing & OEMs',
  'Industrial Suppliers & Distributors',
  'EPC Contractors & Infrastructure',
  'B2B Professional & Engineering Services',
  'Logistics, Packaging & Supply Chain',
  'Industrial Automation & SaaS',
];

export const PIPELINE_STAGE_META: {
  stage: PipelineStage;
  label: string;
  badgeColor: string;
}[] = [
  { stage: 'NEW', label: 'New Discovery', badgeColor: 'bg-slate-100 text-slate-700' },
  { stage: 'QUEUED', label: 'Approved & Queued', badgeColor: 'bg-indigo-100 text-indigo-800' },
  { stage: 'CONTACTED', label: 'Outreach Active', badgeColor: 'bg-blue-100 text-blue-800' },
  { stage: 'REPLIED', label: 'Replied', badgeColor: 'bg-amber-100 text-amber-800' },
  { stage: 'QUALIFIED', label: 'Qualified Lead', badgeColor: 'bg-teal-100 text-teal-800' },
  { stage: 'MEETING_BOOKED', label: 'Meeting Booked', badgeColor: 'bg-purple-100 text-purple-800' },
  { stage: 'QUOTED', label: 'Quotation Sent', badgeColor: 'bg-cyan-100 text-cyan-800' },
  { stage: 'WON', label: 'Order Won', badgeColor: 'bg-emerald-100 text-emerald-800' },
  { stage: 'LOST', label: 'Closed Lost', badgeColor: 'bg-rose-100 text-rose-800' },
  { stage: 'UNSUBSCRIBED', label: 'Opted Out', badgeColor: 'bg-slate-200 text-slate-600' },
];

export function isTruthy(val: unknown): boolean {
  if (val === true) return true;
  if (typeof val === 'string') return val.trim().toUpperCase() === 'TRUE';
  return false;
}

export function safeJsonParse<T>(raw: string | undefined | null, fallback: T): T {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function roundMoney(val: number): number {
  const num = Number(val) || 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatCurrency(amount: number | string | undefined, currency?: string): string {
  const num = Number(amount) || 0;
  const cur = (currency || ENV_CONFIG.DEFAULT_CURRENCY || 'USD').toUpperCase();
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: cur,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${cur} ${num.toFixed(2)}`;
  }
}

export function formatDateShort(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso).slice(0, 10);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Standard catalogue metadata mirroring backend/Code.gs seed definitions.
 * Used as fallback display ONLY when VITE_GAS_WEBAPP_URL is not yet configured.
 */
export const CATALOGUE_DEFAULTS: ServiceOffering[] = [
  {
    serviceId: 'DEFAULT-DISCOVERY',
    slug: 'buyer-discovery',
    title: 'Buyer Discovery',
    category: 'DISCOVERY',
    shortSummary:
      'AI-assisted market research to identify verified B2B companies and decision-makers actively suited for your products.',
    fullDescription:
      'Ideal for manufacturers, industrial suppliers, and EPC contractors entering new regions or launching new product lines. We map your ICP, research target accounts, verify contact points, and deliver a structured, deduplicated buyer intelligence list.',
    deliverablesJson: JSON.stringify([
      'Structured Ideal Customer Profile (ICP) & Market Research Brief',
      'Verified Target Account & Decision-Maker Directory',
      'AI Suitability Scoring (0–100) with clear qualification rationale',
      'Exclusion filtering for competitors and existing customers',
    ]),
    eligibility:
      'B2B manufacturers, industrial distributors, EPC firms, and B2B service providers with defined product/service pricing.',
    pricingModel: 'FIXED_CAMPAIGN',
    basePrice: 499,
    currency: 'USD',
    billingCycle: 'ONE_TIME',
    includedUnits: 100,
    commissionRatePct: 0,
    faqsJson: JSON.stringify([
      {
        q: 'How are target buyers validated?',
        a: 'Every prospect is scored against your approved ICP criteria and reviewed before entering outreach.',
      },
    ]),
    isActive: true,
    displayOrder: 1,
  },
  {
    serviceId: 'DEFAULT-LEADS',
    slug: 'qualified-leads',
    title: 'Qualified Leads',
    category: 'LEADS',
    shortSummary:
      'Receive ICP-matched, outreach-engaged B2B prospects ready for commercial discovery conversations.',
    fullDescription:
      'Instead of cold spreadsheets, our external sales desk executes dual-approved multi-step outreach, classifies prospect replies, and delivers only prospects who match your predefined buyer criteria and express interest.',
    deliverablesJson: JSON.stringify([
      'Pre-approved target prospect batches matching your ICP',
      'Personalized 3-step email + LinkedIn/WhatsApp outreach scripts',
      'AI reply triage & human-verified lead qualification',
      'Real-time Client Portal pipeline visibility',
    ]),
    eligibility:
      'Businesses seeking a predictable flow of qualified B2B enquiries without hiring in-house SDRs.',
    pricingModel: 'LEAD_PACKAGE',
    basePrice: 899,
    currency: 'USD',
    billingCycle: 'PER_UNIT',
    includedUnits: 25,
    commissionRatePct: 0,
    faqsJson: JSON.stringify([
      {
        q: 'Do I approve messages before they are sent?',
        a: 'Yes. Campaigns cannot send until both your team and our operations admin approve the sequence.',
      },
    ]),
    isActive: true,
    displayOrder: 2,
  },
  {
    serviceId: 'DEFAULT-APPOINTMENTS',
    slug: 'appointment-generation',
    title: 'Appointment Generation',
    category: 'APPOINTMENTS',
    shortSummary:
      'Qualified B2B discovery meetings booked directly onto your calendar with relevant decision-makers.',
    fullDescription:
      'Focus strictly on closing deals while our sales operations engine handles market research, follow-ups, objection triage, and Google Calendar meeting coordination with verified buyers.',
    deliverablesJson: JSON.stringify([
      'End-to-end prospect outreach and multi-step follow-ups',
      'Calendar-synchronized discovery meeting scheduling',
      'Pre-meeting prospect dossier & ICP fit notes',
      'Automated 24-hour meeting reminders',
    ]),
    eligibility:
      'Technical founders, sales directors, and commercial teams ready to conduct discovery calls and demos.',
    pricingModel: 'PER_APPOINTMENT',
    basePrice: 1200,
    currency: 'USD',
    billingCycle: 'MONTHLY',
    includedUnits: 8,
    commissionRatePct: 0,
    faqsJson: JSON.stringify([
      {
        q: 'What counts as a qualified appointment?',
        a: 'A confirmed meeting with a decision-maker matching your approved ICP criteria who attends the scheduled call.',
      },
    ]),
    isActive: true,
    displayOrder: 3,
  },
  {
    serviceId: 'DEFAULT-CONVERSION',
    slug: 'sales-conversion-support',
    title: 'Sales Conversion Support',
    category: 'CONVERSION',
    shortSummary:
      'Structured pipeline nurturing, quotation follow-ups, and CRM tracking from enquiry to purchase order.',
    fullDescription:
      'Bridge the gap between initial meeting and signed purchase order. We track quotations, automate polite follow-ups, monitor deal stages, and keep opportunities moving through your commercial cycle.',
    deliverablesJson: JSON.stringify([
      'Visual Sales Pipeline Kanban & deal stage management',
      'Quotation & Purchase Order tracking with Drive archiving',
      'Structured post-proposal follow-up sequences',
      'Monthly deterministic conversion & attribution reporting',
    ]),
    eligibility:
      'Companies with active quotations or long B2B industrial/EPC sales cycles needing disciplined follow-up.',
    pricingModel: 'SUBSCRIPTION',
    basePrice: 1499,
    currency: 'USD',
    billingCycle: 'MONTHLY',
    includedUnits: 50,
    commissionRatePct: 2.5,
    faqsJson: JSON.stringify([
      {
        q: 'How are commissions calculated?',
        a: 'Commissions apply deterministically only to verified, client-confirmed closed-won orders attributed to platform opportunities.',
      },
    ]),
    isActive: true,
    displayOrder: 4,
  },
  {
    serviceId: 'DEFAULT-GROWTH',
    slug: 'revenue-growth',
    title: 'Full-Cycle Revenue Growth',
    category: 'GROWTH',
    shortSummary:
      'Your complete external AI-powered sales department combining discovery, appointments, conversion, and analytics.',
    fullDescription:
      'A comprehensive growth retainer acting as your dedicated B2B revenue operations partner—combining buyer discovery, multi-channel outreach, appointment generation, pipeline nurturing, and monthly AI-assisted performance optimization.',
    deliverablesJson: JSON.stringify([
      'Dedicated Operations Manager & AI ICP optimization',
      'Continuous buyer discovery & multi-step outreach management',
      'Appointment scheduling & quotation-to-order attribution',
      'Monthly PDF Executive Performance & ROI Reports',
    ]),
    eligibility:
      'Growth-focused B2B enterprises looking to scale into new territories or verticals systematically.',
    pricingModel: 'SUBSCRIPTION',
    basePrice: 2499,
    currency: 'USD',
    billingCycle: 'MONTHLY',
    includedUnits: 100,
    commissionRatePct: 3.0,
    faqsJson: JSON.stringify([
      {
        q: 'Can we pause or adjust ICP targets monthly?',
        a: 'Yes, you can update your ICP brief and pause or refine active campaigns directly from your Client Dashboard.',
      },
    ]),
    isActive: true,
    displayOrder: 5,
  },
];
