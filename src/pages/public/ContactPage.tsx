import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Mail, MessageCircle, Send } from 'lucide-react';
import { ROUTES, TARGET_INDUSTRIES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { AlertBanner, Badge, Button, Card } from '../../components/ui/CommonUI';

export const ContactPage: React.FC = () => {
  const { services, publicSettings, backendConfigured } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    industry: TARGET_INDUSTRIES[0],
    interestedServiceSlug: searchParams.get('service') || services[0]?.slug || 'buyer-discovery',
    preferredSlot: '',
    referralCode: searchParams.get('ref') || '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await callApi<{ enquiryId: string }>(
        'public.enquiryCreate',
        form,
        { skipAuth: true }
      );
      setSubmittedId(res.enquiryId);
      showToast('Enquiry submitted successfully.', 'success');
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Failed to submit enquiry.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Badge variant="primary">Contact &amp; Strategy Discovery</Badge>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Let’s Scope Your B2B Customer Acquisition Engine
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600">
            Share your products, target markets, and sales goals. Our operations team will review
            your enquiry and coordinate a tailored discovery conversation.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Info Column */}
          <div className="space-y-6 lg:col-span-5">
            <Card title="Direct Channels">
              <div className="space-y-4 text-sm text-slate-700">
                {publicSettings.SUPPORT_EMAIL && (
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-5 w-5 text-indigo-800" />
                    <div>
                      <p className="font-semibold text-slate-900">Operations Desk Email</p>
                      <a
                        href={`mailto:${publicSettings.SUPPORT_EMAIL}`}
                        className="text-indigo-900 hover:underline"
                      >
                        {publicSettings.SUPPORT_EMAIL}
                      </a>
                    </div>
                  </div>
                )}

                {publicSettings.SOCIAL_WHATSAPP && (
                  <div className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 h-5 w-5 text-teal-600" />
                    <div>
                      <p className="font-semibold text-slate-900">WhatsApp Business</p>
                      <a
                        href={publicSettings.SOCIAL_WHATSAPP}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-teal-700 hover:underline"
                      >
                        Start WhatsApp Chat
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-5 w-5 text-indigo-800" />
                  <div>
                    <p className="font-semibold text-slate-900">Prefer Self-Service Onboarding?</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Create your Client Workspace right away and submit your ICP brief inside the
                      portal.
                    </p>
                    <Link
                      to={ROUTES.REGISTER}
                      className="mt-2 inline-block text-xs font-bold text-indigo-900 hover:underline"
                    >
                      Register Client Workspace &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <Card title="Send an Enquiry or Request a Call">
              {!backendConfigured && (
                <div className="mb-4">
                  <AlertBanner variant="warning" title="Backend URL Not Configured">
                    Set <code>VITE_GAS_WEBAPP_URL</code> in your environment to enable live enquiry
                    submissions to Google Sheets &amp; Gmail.
                  </AlertBanner>
                </div>
              )}

              {errorMsg && (
                <div className="mb-4">
                  <AlertBanner variant="error">{errorMsg}</AlertBanner>
                </div>
              )}

              {submittedId ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                  <h3 className="mt-3 text-lg font-bold text-emerald-950">Enquiry Received</h3>
                  <p className="mt-1 text-sm text-emerald-800">
                    Reference ID: <strong className="tabular-nums">{submittedId}</strong>. A
                    confirmation email has been sent to <strong>{form.email}</strong>.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-5"
                    onClick={() => {
                      setSubmittedId('');
                      setForm((prev) => ({ ...prev, message: '' }));
                    }}
                  >
                    Submit Another Enquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Business Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Your Industry
                      </label>
                      <select
                        value={form.industry}
                        onChange={(e) => setForm({ ...form, industry: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
                      >
                        {TARGET_INDUSTRIES.map((ind) => (
                          <option key={ind} value={ind}>
                            {ind}
                          </option>
                        ))}
                        <option value="Other B2B">Other B2B</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Solution of Interest
                      </label>
                      <select
                        value={form.interestedServiceSlug}
                        onChange={(e) =>
                          setForm({ ...form, interestedServiceSlug: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm"
                      >
                        {services.map((s) => (
                          <option key={s.slug} value={s.slug}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Preferred Call Date/Time (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Next Tue 10:30 AM GMT"
                        value={form.preferredSlot}
                        onChange={(e) => setForm({ ...form, preferredSlot: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Referral Code (Optional)
                      </label>
                      <input
                        type="text"
                        value={form.referralCode}
                        onChange={(e) => setForm({ ...form, referralCode: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Products, Target Geography &amp; Sales Goals *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Briefly describe what you sell, who your ideal buyers are, and your target regions..."
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                    />
                  </div>

                  <Button type="submit" size="lg" isLoading={submitting} className="w-full">
                    <Send className="h-4 w-4" />
                    Submit Enquiry
                  </Button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
