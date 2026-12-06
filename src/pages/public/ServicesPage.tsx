import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Search } from 'lucide-react';
import { formatCurrency, ROUTES, safeJsonParse } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { Badge, Button, EmptyState } from '../../components/ui/CommonUI';

const CATEGORIES = [
  { key: 'ALL', label: 'All Solutions' },
  { key: 'DISCOVERY', label: 'Buyer Discovery' },
  { key: 'LEADS', label: 'Qualified Leads' },
  { key: 'APPOINTMENTS', label: 'Appointments' },
  { key: 'CONVERSION', label: 'Conversion Support' },
  { key: 'GROWTH', label: 'Revenue Growth' },
];

export const ServicesPage: React.FC = () => {
  const { services, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services.filter((srv) => {
      const catMatch = selectedCategory === 'ALL' || srv.category === selectedCategory;
      const textMatch =
        !q ||
        srv.title.toLowerCase().includes(q) ||
        srv.shortSummary.toLowerCase().includes(q) ||
        srv.fullDescription.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [services, selectedCategory, searchQuery]);

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Badge variant="teal">Service Catalogue</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Outcome-Oriented B2B Sales Solutions
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
            Choose a standalone buyer discovery sprint, qualified lead package, appointment
            generation engine, or full-cycle external sales department.
          </p>

          {/* Filter & Search Bar */}
          <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat.key
                      ? 'bg-indigo-900 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search solutions..."
                aria-label="Search solutions"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-900 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {filteredServices.length === 0 ? (
          <EmptyState
            title="No Matching Solutions"
            description="Try clearing your search filter or switching solution categories."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredServices.map((srv) => {
              const deliverables = safeJsonParse<string[]>(srv.deliverablesJson, []);
              return (
                <div
                  key={srv.serviceId || srv.slug}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="primary">{srv.category}</Badge>
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {srv.pricingModel.replace('_', ' ')}
                      </span>
                    </div>

                    <h2 className="mt-4 text-2xl font-bold text-slate-900">{srv.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{srv.shortSummary}</p>

                    <div className="mt-5 flex flex-wrap items-baseline gap-2 rounded-xl bg-slate-50 px-4 py-3">
                      <span className="text-2xl font-extrabold text-indigo-950 tabular-nums">
                        {formatCurrency(srv.basePrice, srv.currency)}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        / {srv.billingCycle.toLowerCase().replace('_', ' ')}
                      </span>
                      {Number(srv.commissionRatePct) > 0 && (
                        <Badge variant="teal">+{srv.commissionRatePct}% verified order commission</Badge>
                      )}
                    </div>

                    {deliverables.length > 0 && (
                      <ul className="mt-5 space-y-2">
                        {deliverables.slice(0, 4).map((del) => (
                          <li key={del} className="flex items-start gap-2 text-sm text-slate-700">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                            <span>{del}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                    <Link
                      to={`/services/${srv.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-900 hover:underline"
                    >
                      View Full Scope &amp; FAQs
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <Button
                      size="sm"
                      onClick={() =>
                        navigate(isAuthenticated ? ROUTES.CLIENT_BILLING : ROUTES.REGISTER)
                      }
                    >
                      {isAuthenticated ? 'Select Plan' : 'Get Started'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </PublicLayout>
  );
};
