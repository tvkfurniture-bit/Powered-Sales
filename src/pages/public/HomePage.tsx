import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Factory,
  HardHat,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { formatCurrency, ROUTES, TARGET_INDUSTRIES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Badge, Button, Card } from '../../components/ui/CommonUI';
import { HeroScrollShowcase } from '../../components/ui/HeroScrollShowcase';

const HOME_FAQS = [
  {
    q: 'Does Sales as a Service send emails to prospects without our permission?',
    a: 'Never. Every target prospect list and every multi-step outreach sequence enforces a mandatory Client + Admin approval gate before a single email is dispatched.',
  },
  {
    q: 'How is attributable revenue tracked?',
    a: 'Your team logs quotations and purchase orders directly in the Customer Portal. Our operations team verifies closed-won orders, and commissions or campaign ROI are calculated deterministically.',
  },
  {
    q: 'Which industries benefit most initially?',
    a: 'We are purpose-built for B2B manufacturers, industrial suppliers, EPC contractors, and B2B professional service providers selling high-consideration products or contracts.',
  },
  {
    q: 'What stays human vs. what is automated?',
    a: 'Market research structuring, ICP scoring, email drafting, follow-up scheduling, reply classification, reminders, and reporting are automated. Strategy, approvals, relationship building, and commercial negotiations remain human-led.',
  },
];

export const HomePage: React.FC = () => {
  const { services, testimonials, publicSettings } = useAuth();
  const navigate = useNavigate();

  const industryIcons = [Factory, Wrench, HardHat, Building2, Layers, Target];

  return (
    <PublicLayout>
      {/* 1. Modern Hero with Scroll-Linked Visual Showcase */}
      <section className="bg-enterprise-grid relative overflow-hidden border-b border-slate-200/80 bg-white pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-900">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            AI-Powered B2B Customer Acquisition &amp; Revenue Operations
          </div>

          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            You Build Great Products.{' '}
            <span className="bg-gradient-to-r from-indigo-900 via-indigo-700 to-teal-600 bg-clip-text text-transparent">
              We Build Your Sales Pipeline.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Sales as a Service acts as your external, intelligent B2B sales department—researching
            target markets, identifying decision-makers, executing human-approved outreach, booking
            qualified appointments, and tracking verifiable revenue without in-house hiring overhead.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Button size="lg" onClick={() => navigate(ROUTES.REGISTER)}>
              Launch Your Sales Engine
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate(ROUTES.SERVICES)}>
              Explore 5 Solutions
            </Button>
            <Link
              to={ROUTES.CONTACT}
              className="px-4 py-2.5 text-sm font-semibold text-indigo-900 hover:underline"
            >
              Book Discovery Call
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-teal-600" /> Dual-Approved Outreach Gate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck className="h-4 w-4 text-indigo-700" /> Calendar-Synced Appointments
            </span>
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-emerald-600" /> Deterministic Revenue Attribution
            </span>
          </div>

          {/* Scroll-Interactive Hero Video / Parallax Image / Live Workflow Showcase */}
          <HeroScrollShowcase
            mediaMode={publicSettings.HERO_MEDIA_MODE}
            mediaUrl={publicSettings.HERO_MEDIA_URL}
          />
        </div>
      </section>

      {/* 2. Problem vs. Solution Contrast */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="primary">Why Businesses Switch</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Stop Choosing Between Expensive In-House Teams and Unverified Lead Lists
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Great manufacturers, contractors, and service firms often lose momentum due to inconsistent
            prospecting and unfollowed quotations.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="border-rose-100 bg-rose-50/30">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
              Traditional Challenges
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">
              In-House Overhead &amp; Fragmented Agencies
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                High fixed salaries, slow hiring ramp-up, and high SDR turnover.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                Traditional agencies hand over unverified spreadsheets and leave follow-ups to you.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                Zero closed-loop visibility connecting outreach emails to quotations and closed orders.
              </li>
            </ul>
          </Card>

          <Card className="border-teal-200 bg-teal-50/30">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
              The Integrated Approach
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">
              Sales as a Service (AI + Human Ops)
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                Submit your product, pricing, geography, and ICP once—we structure the entire sales desk.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                AI accelerates buyer research, scoring, and copywriting while humans approve every step.
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                Track every prospect, meeting, quotation, and confirmed order inside one transparent portal.
              </li>
            </ul>
          </Card>
        </div>
      </section>

      {/* 3. Five Outcome-Oriented Solutions */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge variant="teal">Outcome-Oriented Solutions</Badge>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                Modular Solutions Built Around Your Revenue Stage
              </h2>
            </div>
            <Link
              to={ROUTES.SERVICES}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-900 hover:underline"
            >
              View All Offerings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((srv) => (
              <div
                key={srv.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-6 transition-all hover:border-indigo-300 hover:bg-white hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="primary">{srv.category}</Badge>
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatCurrency(srv.basePrice, srv.currency)}
                      <span className="text-xs font-normal text-slate-500">
                        /{srv.billingCycle === 'MONTHLY' ? 'mo' : srv.billingCycle === 'ONE_TIME' ? 'sprint' : 'pkg'}
                      </span>
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-slate-900">{srv.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{srv.shortSummary}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-4">
                  <span className="text-xs font-medium text-slate-500">
                    {srv.includedUnits > 0 ? `Includes ${srv.includedUnits} units` : 'Custom scope'}
                  </span>
                  <Link
                    to={`/services/${srv.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-900 hover:text-teal-700"
                  >
                    Details <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Target B2B Industries */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="neutral">Core Verticals</Badge>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            Purpose-Built for High-Value B2B Commerce
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Designed around technical buyers, procurement teams, and multi-stage B2B sales cycles.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TARGET_INDUSTRIES.map((industry, idx) => {
            const Icon = industryIcons[idx % industryIcons.length];
            return (
              <div
                key={industry}
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-900">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{industry}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    ICP targeting, buyer discovery &amp; pipeline support
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Trust, Governance & Verified Customer Feedback */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Governance Pillars */}
            <div className="lg:col-span-5">
              <Badge variant="primary">Built on Integrity</Badge>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                Governance &amp; Security You Can Verify
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                We automate repetitive research and follow-up mechanics while safeguarding your brand
                reputation, customer data isolation, and commercial transparency.
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <Lock className="mt-0.5 h-5 w-5 shrink-0 text-indigo-800" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">Strict Tenant Isolation</h4>
                    <p className="text-xs text-slate-600">
                      Each client’s ICP, prospects, Drive documents, and revenue metrics are strictly
                      isolated on the backend.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Compass className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      Human-in-the-Loop Approvals
                    </h4>
                    <p className="text-xs text-slate-600">
                      You approve prospect lists and messaging sequences; humans always handle pricing
                      negotiations and closing.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Testimonials or Honest Placeholder */}
            <div className="lg:col-span-7">
              <h3 className="text-lg font-bold text-slate-900">Verified Client Feedback</h3>
              {testimonials.length > 0 ? (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {testimonials.slice(0, 4).map((t) => (
                    <div
                      key={t.testimonialId}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: Number(t.rating) || 5 }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <p className="mt-3 text-sm italic text-slate-700">“{t.quoteText}”</p>
                      <div className="mt-4 border-t border-slate-200 pt-3 text-xs">
                        <p className="font-bold text-slate-900">{t.authorName}</p>
                        <p className="text-slate-500">
                          {t.authorTitle}, {t.companyName}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                  <Badge variant="warning">Placeholder — Verified Feedback Only</Badge>
                  <h4 className="mt-3 text-base font-semibold text-slate-900">
                    No Published Client Reviews Yet
                  </h4>
                  <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                    In keeping with our strict transparency policy, we never invent testimonials or
                    claim fabricated results. Once verified clients submit reviews from their Customer
                    Portal and an Administrator approves them, they appear here automatically.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQs & Final Conversion CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold text-slate-900">Frequently Asked Questions</h2>
        </div>
        <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
          {HOME_FAQS.map((item) => (
            <div key={item.q} className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">{item.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-gradient-to-r from-indigo-950 via-indigo-900 to-teal-800 px-6 py-12 text-center text-white shadow-xl sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Ready to Build a Predictable B2B Sales Pipeline?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-indigo-100 sm:text-base">
            Create your client workspace in minutes, submit your ICP &amp; product details, and let our
            AI-assisted revenue operations engine go to work.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button variant="secondary" size="lg" onClick={() => navigate(ROUTES.REGISTER)}>
              Create Client Workspace
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              onClick={() => navigate(ROUTES.PRICING)}
            >
              Estimate Campaign Scope
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
