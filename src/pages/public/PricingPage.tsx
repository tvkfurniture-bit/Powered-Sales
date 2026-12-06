import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calculator, CheckCircle2 } from 'lucide-react';
import { formatCurrency, roundMoney, ROUTES, safeJsonParse } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { AlertBanner, Badge, Button, Card } from '../../components/ui/CommonUI';

export const PricingPage: React.FC = () => {
  const { services, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [selectedSlug, setSelectedSlug] = useState<string>(services[0]?.slug || 'buyer-discovery');
  const [avgDealSize, setAvgDealSize] = useState<number>(15000);
  const [targetMeetings, setTargetMeetings] = useState<number>(6);
  const [closeRatePct, setCloseRatePct] = useState<number>(20);

  const selectedService = useMemo(
    () => services.find((s) => s.slug === selectedSlug) || services[0],
    [services, selectedSlug]
  );

  // Pure deterministic calculations based strictly on user inputs
  const estimate = useMemo(() => {
    const dealVal = Math.max(0, Number(avgDealSize) || 0);
    const meetings = Math.max(0, Number(targetMeetings) || 0);
    const closePct = Math.max(0, Math.min(100, Number(closeRatePct) || 0));

    const estimatedWonOrders = roundMoney(meetings * (closePct / 100));
    const potentialPipelineValue = roundMoney(meetings * dealVal);
    const scenarioRevenue = roundMoney(estimatedWonOrders * dealVal);
    const basePlanCost = Number(selectedService?.basePrice) || 0;
    const commRate = Number(selectedService?.commissionRatePct) || 0;
    const estimatedCommission = roundMoney((scenarioRevenue * commRate) / 100);
    const totalEstimatedFee = roundMoney(basePlanCost + estimatedCommission);

    return {
      estimatedWonOrders,
      potentialPipelineValue,
      scenarioRevenue,
      basePlanCost,
      estimatedCommission,
      totalEstimatedFee,
    };
  }, [avgDealSize, targetMeetings, closeRatePct, selectedService]);

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <Badge variant="primary">Transparent Commercial Models</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Flexible Engagement Models Aligned With Real Pipeline Outcomes
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">
            Start with a fixed-price buyer discovery sprint, purchase a qualified lead bundle, pay
            per booked appointment, or deploy a full monthly revenue operations desk.
          </p>
        </div>
      </section>

      {/* Plans Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((srv) => {
            const deliverables = safeJsonParse<string[]>(srv.deliverablesJson, []);
            const isFeatured = srv.slug === 'revenue-growth' || srv.slug === 'sales-conversion-support';
            return (
              <div
                key={srv.slug}
                className={`flex flex-col justify-between rounded-2xl border p-6 ${
                  isFeatured
                    ? 'border-indigo-900 bg-white shadow-lg ring-1 ring-indigo-900/10'
                    : 'border-slate-200 bg-white shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={isFeatured ? 'primary' : 'neutral'}>
                      {srv.pricingModel.replace('_', ' ')}
                    </Badge>
                    {isFeatured && <Badge variant="teal">Popular</Badge>}
                  </div>

                  <h2 className="mt-4 text-xl font-bold text-slate-900">{srv.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{srv.shortSummary}</p>

                  <div className="mt-5 border-y border-slate-100 py-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                        {formatCurrency(srv.basePrice, srv.currency)}
                      </span>
                      <span className="text-xs text-slate-500">
                        / {srv.billingCycle.toLowerCase().replace('_', ' ')}
                      </span>
                    </div>
                    {Number(srv.commissionRatePct) > 0 && (
                      <p className="mt-1 text-xs font-semibold text-teal-700">
                        + {srv.commissionRatePct}% commission on verified closed-won orders
                      </p>
                    )}
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                    {deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-col gap-2 pt-4">
                  <Button
                    variant={isFeatured ? 'primary' : 'outline'}
                    onClick={() =>
                      navigate(isAuthenticated ? ROUTES.CLIENT_BILLING : ROUTES.REGISTER)
                    }
                  >
                    {isAuthenticated ? 'Request Plan' : 'Get Started'}
                  </Button>
                  <Link
                    to={`/services/${srv.slug}`}
                    className="text-center text-xs font-semibold text-indigo-900 hover:underline"
                  >
                    Inspect Scope &amp; Eligibility
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Deterministic ROI & Scope Estimator */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <Card
          title="Deterministic Scenario & Campaign Fee Estimator"
          subtitle="Calculate hypothetical pipeline math based on your own average order size and close rate."
          actions={<Calculator className="h-5 w-5 text-indigo-800" />}
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Inputs */}
            <div className="space-y-4 lg:col-span-6">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Engagement Plan
                </label>
                <select
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900"
                >
                  {services.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.title} ({formatCurrency(s.basePrice, s.currency)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Your Average B2B Order / Contract Value ({selectedService?.currency || 'USD'})
                </label>
                <input
                  type="number"
                  min={100}
                  step={500}
                  value={avgDealSize}
                  onChange={(e) => setAvgDealSize(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm tabular-nums"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Target Qualified Meetings ({targetMeetings})
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={30}
                    value={targetMeetings}
                    onChange={(e) => setTargetMeetings(Number(e.target.value))}
                    className="mt-2 w-full accent-indigo-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Your Historical Close Rate ({closeRatePct}%)
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={50}
                    step={5}
                    value={closeRatePct}
                    onChange={(e) => setCloseRatePct(Number(e.target.value))}
                    className="mt-2 w-full accent-teal-600"
                  />
                </div>
              </div>

              <AlertBanner variant="info">
                This tool performs pure deterministic arithmetic on your inputs. Actual B2B sales
                results depend on market demand, product competitiveness, pricing, and closing
                execution.
              </AlertBanner>
            </div>

            {/* Outputs */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span className="text-sm text-slate-600">Hypothetical Pipeline Created</span>
                  <span className="text-lg font-bold text-slate-900 tabular-nums">
                    {formatCurrency(estimate.potentialPipelineValue, selectedService?.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span className="text-sm text-slate-600">
                    Projected Won Orders ({closeRatePct}% of {targetMeetings})
                  </span>
                  <span className="text-lg font-bold text-slate-900 tabular-nums">
                    {estimate.estimatedWonOrders} orders
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span className="text-sm text-slate-600">Scenario Revenue Attributed</span>
                  <span className="text-xl font-extrabold text-emerald-700 tabular-nums">
                    {formatCurrency(estimate.scenarioRevenue, selectedService?.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>
                    Plan Base Fee ({formatCurrency(estimate.basePlanCost, selectedService?.currency)})
                    + Est. Commission ({formatCurrency(estimate.estimatedCommission, selectedService?.currency)})
                  </span>
                  <span className="font-bold text-indigo-900 tabular-nums">
                    {formatCurrency(estimate.totalEstimatedFee, selectedService?.currency)}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <Button className="w-full" onClick={() => navigate(ROUTES.CONTACT)}>
                  Discuss This Scope With Our Team
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </section>
    </PublicLayout>
  );
};
