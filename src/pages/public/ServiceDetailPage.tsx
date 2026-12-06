import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, Star } from 'lucide-react';
import { formatCurrency, ROUTES, safeJsonParse } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Badge, Button, Card, EmptyState } from '../../components/ui/CommonUI';
import { SocialShare } from '../../components/ui/SocialShare';

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { services, testimonials, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const service = services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-4xl px-4 py-20">
          <EmptyState
            title="Solution Not Found"
            description="The requested service offering could not be found or is no longer active."
            action={<Button onClick={() => navigate(ROUTES.SERVICES)}>Browse All Solutions</Button>}
          />
        </div>
      </PublicLayout>
    );
  }

  const deliverables = safeJsonParse<string[]>(service.deliverablesJson, []);
  const faqs = safeJsonParse<{ q: string; a: string }[]>(service.faqsJson, []);
  const serviceReviews = testimonials.filter(
    (t) => !t.serviceSlug || t.serviceSlug === service.slug
  );
  const relatedServices = services.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <PublicLayout>
      {/* Header Banner */}
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to={ROUTES.SERVICES}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-900 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Solutions
          </Link>

          <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">{service.category}</Badge>
                <Badge variant="teal">{service.pricingModel.replace('_', ' ')}</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {service.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {service.fullDescription || service.shortSummary}
              </p>

              <div className="mt-6">
                <SocialShare title={service.title} summary={service.shortSummary} />
              </div>
            </div>

            {/* Pricing & Conversion Card */}
            <div className="lg:col-span-4">
              <Card className="border-indigo-200 bg-slate-50/70">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Commercial Terms
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-indigo-950 tabular-nums">
                    {formatCurrency(service.basePrice, service.currency)}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    / {service.billingCycle.toLowerCase().replace('_', ' ')}
                  </span>
                </div>

                <ul className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-700">
                  <li>
                    <strong>Included Units:</strong>{' '}
                    {service.includedUnits > 0 ? `${service.includedUnits} units` : 'Custom campaign scope'}
                  </li>
                  <li>
                    <strong>Verified Order Commission:</strong>{' '}
                    {Number(service.commissionRatePct) > 0
                      ? `${service.commissionRatePct}% on verified closed-won orders`
                      : '0% (Fixed/Package pricing)'}
                  </li>
                  <li className="flex items-center gap-1.5 text-teal-700 font-medium">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    Dual Client + Admin Approval Guarantee
                  </li>
                </ul>

                <div className="mt-6 flex flex-col gap-2.5">
                  <Button
                    size="lg"
                    onClick={() =>
                      navigate(isAuthenticated ? ROUTES.CLIENT_BILLING : ROUTES.REGISTER)
                    }
                  >
                    {isAuthenticated ? 'Subscribe in Billing' : 'Start With This Solution'}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate(`${ROUTES.CONTACT}?service=${service.slug}`)}
                  >
                    Ask a Pre-Sales Question
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Deliverables, Eligibility & FAQs */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <Card title="Included Deliverables & Scope">
              {deliverables.length === 0 ? (
                <p className="text-sm text-slate-600">{service.shortSummary}</p>
              ) : (
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card title="Eligibility & Best Fit">
              <p className="text-sm leading-relaxed text-slate-700">
                {service.eligibility ||
                  'Designed for B2B businesses with clear product/service offerings and defined target geographies.'}
              </p>
            </Card>

            {faqs.length > 0 && (
              <Card title="Frequently Asked Questions">
                <div className="space-y-4">
                  {faqs.map((faq) => (
                    <div key={faq.q} className="border-b border-slate-100 pb-4 last:border-none last:pb-0">
                      <h4 className="text-sm font-bold text-slate-900">{faq.q}</h4>
                      <p className="mt-1 text-sm text-slate-600">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Verified Reviews or Honest Placeholder */}
            <Card title="Verified Customer Reviews">
              {serviceReviews.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {serviceReviews.map((rev) => (
                    <div key={rev.testimonialId} className="rounded-lg border border-slate-200 p-4">
                      <div className="flex items-center gap-1 text-amber-500">
                        {Array.from({ length: Number(rev.rating) || 5 }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="mt-2 text-sm text-slate-700">“{rev.quoteText}”</p>
                      <p className="mt-3 text-xs font-semibold text-slate-900">
                        {rev.authorName} — {rev.companyName}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No verified client reviews have been published for this offering yet. Only genuine
                  feedback verified by an Administrator is displayed here.
                </p>
              )}
            </Card>
          </div>

          {/* Related Offerings */}
          <div className="lg:col-span-4">
            <Card title="Related Offerings">
              <div className="space-y-3">
                {relatedServices.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={`/services/${rel.slug}`}
                    className="block rounded-xl border border-slate-200 p-4 transition-colors hover:border-indigo-300 hover:bg-indigo-50/30"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">{rel.title}</span>
                      <span className="text-xs font-bold text-indigo-900 tabular-nums">
                        {formatCurrency(rel.basePrice, rel.currency)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">{rel.shortSummary}</p>
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
