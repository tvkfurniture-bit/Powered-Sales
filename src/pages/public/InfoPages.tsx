import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Compass,
  FileCheck2,
  Globe2,
  Lock,
  Send,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { ROUTES, TARGET_INDUSTRIES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Badge, Button, Card } from '../../components/ui/CommonUI';

/* ==============================================================================
 * 1. ABOUT US PAGE
 * ============================================================================== */
export const AboutPage: React.FC = () => {
  const navigate = useNavigate();
  const { publicSettings } = useAuth();
  const platformName = publicSettings.PLATFORM_NAME || 'Sales as a Service';

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">Our Mission</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Building Global B2B Sales Infrastructure So Builders Can Focus on Great Products
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            {platformName} was designed around a simple truth: countless manufacturers, industrial
            suppliers, EPC contractors, and specialized B2B service providers deliver exceptional
            value—yet struggle to build consistent pipelines, identify decision-makers, follow up
            methodically, and measure true sales ROI.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card title="Why We Exist">
            <p className="text-sm leading-relaxed text-slate-600">
              Hiring an internal SDR team takes months of recruitment, training, and fixed payroll
              before seeing pipeline results. Traditional lead agencies merely export static lists.
              We combine AI-assisted research and workflow automation with human approvals to act as
              an external, accountable revenue operations department.
            </p>
          </Card>
          <Card title="Long-Term Vision">
            <p className="text-sm leading-relaxed text-slate-600">
              Our long-term goal is a trusted global B2B sales infrastructure connecting suppliers
              with verified buyers actively seeking industrial and commercial capabilities—grounded in
              verified engagement history and real closed-order outcomes.
            </p>
          </Card>
        </div>

        <Card title="Core B2B Sectors We Serve Initially">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TARGET_INDUSTRIES.map((ind) => (
              <div
                key={ind}
                className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800"
              >
                <Globe2 className="h-4 w-4 text-teal-600" />
                {ind}
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => navigate(ROUTES.REGISTER)}>
              Create Client Workspace <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={() => navigate(ROUTES.CONTACT)}>
              Contact Our Team
            </Button>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
};

/* ==============================================================================
 * 2. HOW IT WORKS PAGE
 * ============================================================================== */
const STEPS = [
  {
    num: '01',
    title: 'Submit Product, Pricing & ICP Brief',
    desc: 'Register your workspace and provide your product summary, pricing structure, geographical coverage, target industries, decision-maker roles, and sales objectives. Upload brochures to your isolated Drive folder.',
    icon: Compass,
  },
  {
    num: '02',
    title: 'AI Market Research & Buyer Discovery',
    desc: 'Our team and Gemini AI synthesize buyer personas and search angles, then research, deduplicate, and score potential buyer contacts (0–100) against your ICP criteria.',
    icon: FileCheck2,
  },
  {
    num: '03',
    title: 'Mandatory Dual-Approval Gate',
    desc: 'You review and approve recommended prospects and multi-channel outreach sequences (3-step email + LinkedIn, WhatsApp & call scripts). Nothing sends externally without both Client and Admin approval.',
    icon: ShieldCheck,
  },
  {
    num: '04',
    title: 'Automated Outreach & AI Reply Triage',
    desc: 'Approved campaigns dispatch automatically within strict daily Gmail quota limits. Inbound replies are classified by AI for intent (Interested, Meeting Request, Objection, Opt-out) for prompt human follow-up.',
    icon: Send,
  },
  {
    num: '05',
    title: 'Calendar-Synced Appointments',
    desc: 'Qualified buyers are booked directly onto Google Calendar with automated 24-hour reminders. Your sales leadership conducts technical discovery and commercial negotiations.',
    icon: CalendarCheck,
  },
  {
    num: '06',
    title: 'Quotation Tracking & Deterministic ROI',
    desc: 'Log quotations and purchase orders inside your portal. Verified closed-won orders feed deterministic revenue attribution, commission billing, and downloadable PDF performance reports.',
    icon: TrendingUp,
  },
];

export const HowItWorksPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-14 text-center">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Badge variant="teal">Operational Blueprint</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            How Your External AI Sales Department Operates
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Automation handles repetitive research, scheduling, and tracking; humans retain full
            control over messaging approvals and commercial negotiations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-5">
          {STEPS.map((st) => (
            <div
              key={st.num}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-start"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-900 text-white">
                <st.icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Step {st.num}
                </span>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{st.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{st.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center gap-3">
          <Button size="lg" onClick={() => navigate(ROUTES.REGISTER)}>
            Start Onboarding Now <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="lg" onClick={() => navigate(ROUTES.PRICING)}>
            Explore Pricing Models
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
};

/* ==============================================================================
 * 3. FAQs PAGE
 * ============================================================================== */
const FULL_FAQS = [
  {
    cat: 'Onboarding & ICP',
    q: 'What information do we need to provide during onboarding?',
    a: 'You provide your product/service summary, value proposition, pricing structure, target industries, geographical coverage, target decision-maker titles, exclusions, and sales goals—plus optional brochures stored in your isolated Google Drive folder.',
  },
  {
    cat: 'Outreach & Compliance',
    q: 'How do you prevent spam and protect our brand reputation?',
    a: 'Every campaign requires dual approval (both Client and Admin), respects daily sending caps, targets only ICP-matched B2B contacts, and includes a clear opt-out mechanism that automatically stops further outreach on reply.',
  },
  {
    cat: 'AI & Human Control',
    q: 'Does AI negotiate prices or sign contracts on our behalf?',
    a: 'No. AI assists with market segmentation, prospect fit scoring, email drafting, and reply classification. Human teams always approve outbound messaging and lead commercial negotiations.',
  },
  {
    cat: 'Billing & Commissions',
    q: 'How are invoices and performance commissions calculated?',
    a: 'All invoice totals, taxes, referral credits, and commissions are computed deterministically on the backend from verified records. Payments are confirmed via bank/UPI/wire reference verification with downloadable PDF invoices.',
  },
  {
    cat: 'Security & Isolation',
    q: 'Can other clients view our prospects, quotations, or brochures?',
    a: 'Never. All backend queries enforce strict server-side Role-Based Access Control and tenant isolation locked to your authenticated account.',
  },
];

export const FaqsPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const navigate = useNavigate();

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-14 text-center">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">Knowledge Base</Badge>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Clear answers on onboarding, approvals, AI safeguards, pricing, and security.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-3">
          {FULL_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                      {item.cat}
                    </span>
                    <h3 className="mt-0.5 text-sm font-bold text-slate-900">{item.q}</h3>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6 text-center">
          <p className="text-sm font-semibold text-slate-900">Still have specific questions?</p>
          <Button className="mt-4" onClick={() => navigate(ROUTES.CONTACT)}>
            Contact Our Operations Team
          </Button>
        </div>
      </section>
    </PublicLayout>
  );
};

/* ==============================================================================
 * 4. TERMS & CONDITIONS PAGE
 * ============================================================================== */
export const TermsPage: React.FC = () => (
  <PublicLayout>
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <Badge variant="neutral">Legal</Badge>
      <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Terms and Conditions</h1>
      <p className="mt-2 text-xs text-slate-500">Effective Date: Platform Launch Edition</p>

      <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
        <div>
          <h2 className="text-base font-bold text-slate-900">1. Scope of Services</h2>
          <p className="mt-1">
            Sales as a Service provides B2B buyer discovery, lead qualification, appointment
            scheduling, outreach workflow automation, and CRM pipeline tracking as agreed in your
            selected subscription or campaign package. No guaranteed sales volume or revenue multiplier
            is implied or promised.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">2. Human Approval &amp; Lawful Outreach</h2>
          <p className="mt-1">
            Clients are responsible for verifying the accuracy of product claims, pricing, and
            target exclusions in their ICP brief. Outbound email campaigns remain paused until both
            Client and Administrator explicitly approve prospect lists and message sequences.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">3. Billing, Attribution &amp; Commissions</h2>
          <p className="mt-1">
            Invoices are issued deterministically based on active service plans, verified qualified
            appointments, or verified closed-won orders confirmed inside the platform. Payment
            references submitted by clients become final upon Administrator verification.
          </p>
        </div>
      </div>
    </section>
  </PublicLayout>
);

/* ==============================================================================
 * 5. PRIVACY POLICY PAGE
 * ============================================================================== */
export const PrivacyPage: React.FC = () => (
  <PublicLayout>
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700">
        <Lock className="h-4 w-4" /> Data Protection
      </div>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
      <p className="mt-2 text-xs text-slate-500">Last Updated: Platform Launch Edition</p>

      <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-sm leading-relaxed text-slate-700 sm:p-8">
        <div>
          <h2 className="text-base font-bold text-slate-900">1. Data We Collect &amp; Storage Environment</h2>
          <p className="mt-1">
            We store business account profiles, ICP briefs, prospect business contact records,
            outreach logs, quotations, and invoices securely within our Google-hosted backend
            (Google Apps Script, Google Sheets, and tenant-isolated Google Drive folders).
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">2. AI Processing &amp; Data Minimization</h2>
          <p className="mt-1">
            When AI features (Google Gemini free tier) are used for ICP synthesis, prospect scoring,
            or reply classification, only B2B firmographic context and message drafts are processed.
            Passwords, session tokens, and confidential payment credentials are never sent to AI models.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">3. Tenant Isolation &amp; Opt-Out Rights</h2>
          <p className="mt-1">
            Client workspaces are strictly isolated on the backend. Newsletter subscribers and B2B
            outreach recipients may opt out at any time using their unsubscribe link or by replying
            UNSUBSCRIBE.
          </p>
        </div>
      </div>
    </section>
  </PublicLayout>
);
