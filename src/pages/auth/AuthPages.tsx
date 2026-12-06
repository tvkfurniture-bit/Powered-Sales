import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, KeyRound, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { ROUTES, TARGET_INDUSTRIES } from '../../config/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ApiClientError, callApi } from '../../services/api';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { AlertBanner, Badge, Button, Card } from '../../components/ui/CommonUI';

/* ==============================================================================
 * 1. CLIENT LOGIN PAGE
 * ============================================================================== */
export const LoginPage: React.FC = () => {
  const { login, verifyOtpAndLogin, backendConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      showToast(`Welcome back, ${user.fullName}.`, 'success');
      navigate(user.role === 'CLIENT' ? ROUTES.CLIENT_DASHBOARD : ROUTES.ADMIN_DASHBOARD);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'VERIFICATION_REQUIRED') {
        setOtpMode(true);
        setErrorMsg('Your email is not verified yet. Enter your OTP code or click Resend OTP.');
      } else {
        setErrorMsg(err instanceof ApiClientError ? err.message : 'Sign in failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await verifyOtpAndLogin(email.trim(), otpCode.trim());
      showToast('Email verified! Welcome to your workspace.', 'success');
      navigate(user.role === 'CLIENT' ? ROUTES.CLIENT_ICP : ROUTES.ADMIN_DASHBOARD);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      await callApi('auth.resendOtp', { email: email.trim() }, { skipAuth: true });
      showToast('A new verification code has been sent to your email.', 'success');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'Failed to resend code.', 'error');
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <Card title={otpMode ? 'Verify Your Email' : 'Client Portal Sign In'}>
          {!backendConfigured && (
            <div className="mb-4">
              <AlertBanner variant="warning">
                Backend endpoint <code>VITE_GAS_WEBAPP_URL</code> is not configured yet.
              </AlertBanner>
            </div>
          )}
          {errorMsg && (
            <div className="mb-4">
              <AlertBanner variant="error">{errorMsg}</AlertBanner>
            </div>
          )}

          {!otpMode ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Business Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <Button type="submit" isLoading={loading} className="w-full">
                <Lock className="h-4 w-4" />
                Sign In
              </Button>
              <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
                <Link to={ROUTES.REGISTER} className="font-semibold text-indigo-900 hover:underline">
                  Create Client Account
                </Link>
                <Link to={ROUTES.ADMIN_LOGIN} className="hover:underline">
                  Admin Login
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <p className="text-xs text-slate-600">
                Enter the 6-digit code sent to <strong>{email}</strong>.
              </p>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="123456"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-center text-lg font-bold tracking-widest tabular-nums"
              />
              <Button type="submit" isLoading={loading} className="w-full">
                Verify &amp; Continue
              </Button>
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => void handleResendOtp()}
                  className="font-semibold text-indigo-900 hover:underline"
                >
                  Resend Code
                </button>
                <button
                  type="button"
                  onClick={() => setOtpMode(false)}
                  className="text-slate-500 hover:underline"
                >
                  Back to Login
                </button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
};

/* ==============================================================================
 * 2. CLIENT REGISTRATION + OTP VERIFICATION PAGE
 * ============================================================================== */
export const RegisterPage: React.FC = () => {
  const { verifyOtpAndLogin, backendConfigured } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState<'FORM' | 'OTP'>('FORM');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    companyName: '',
    industry: TARGET_INDUSTRIES[0],
    country: '',
    website: '',
    phone: '',
    password: '',
    referralCode: searchParams.get('ref') || '',
  });
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await callApi('auth.register', form, { skipAuth: true });
      showToast('Verification code sent to your business email.', 'success');
      setStep('OTP');
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await verifyOtpAndLogin(form.email.trim(), otpCode.trim());
      showToast('Account activated! Please complete your Company & ICP brief.', 'success');
      navigate(ROUTES.CLIENT_ICP);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <Card
          title={step === 'FORM' ? 'Create Your Client Workspace' : 'Verify Business Email'}
          subtitle={
            step === 'FORM'
              ? 'Launch your external AI-powered B2B sales department.'
              : `Enter the 6-digit code sent to ${form.email}`
          }
        >
          {!backendConfigured && (
            <div className="mb-4">
              <AlertBanner variant="warning">
                Backend endpoint <code>VITE_GAS_WEBAPP_URL</code> must be configured to register
                accounts.
              </AlertBanner>
            </div>
          )}
          {errorMsg && (
            <div className="mb-4">
              <AlertBanner variant="error">{errorMsg}</AlertBanner>
            </div>
          )}

          {step === 'FORM' ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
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
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Industry *</label>
                  <select
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {TARGET_INDUSTRIES.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                    <option value="Other B2B">Other B2B</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Country *</label>
                  <input
                    type="text"
                    required
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Website</label>
                  <input
                    type="url"
                    placeholder="https://"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Referral Code
                  </label>
                  <input
                    type="text"
                    value={form.referralCode}
                    onChange={(e) => setForm({ ...form, referralCode: e.target.value.toUpperCase() })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Password * (min 8 chars, include letters &amp; numbers)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <Button type="submit" size="lg" isLoading={loading} className="w-full">
                <UserPlus className="h-4 w-4" />
                Register &amp; Send Verification Code
              </Button>

              <p className="text-center text-xs text-slate-600">
                Already registered?{' '}
                <Link to={ROUTES.LOGIN} className="font-semibold text-indigo-900 hover:underline">
                  Sign In Here
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="flex justify-center">
                <KeyRound className="h-10 w-10 text-indigo-800" />
              </div>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-center text-xl font-bold tracking-widest tabular-nums"
              />
              <Button type="submit" size="lg" isLoading={loading} className="w-full">
                Verify &amp; Enter Workspace
              </Button>
            </form>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
};

/* ==============================================================================
 * 3. ADMIN / STAFF LOGIN PAGE
 * ============================================================================== */
export const AdminLoginPage: React.FC = () => {
  const { adminLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await adminLogin(email.trim(), password);
      showToast(`Signed in to Command Centre (${user.role}).`, 'success');
      navigate(ROUTES.ADMIN_DASHBOARD);
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-900" />
            <Badge variant="primary">Restricted Access</Badge>
          </div>
          <h1 className="text-xl font-bold text-slate-900">Admin &amp; Operations Sign In</h1>
          <p className="mt-1 text-xs text-slate-500">
            Authorized platform administrators and operations managers only.
          </p>

          {errorMsg && (
            <div className="mt-4">
              <AlertBanner variant="error">{errorMsg}</AlertBanner>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Staff Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <Button type="submit" isLoading={loading} className="w-full">
              Enter Command Centre
            </Button>
          </form>
        </Card>
      </div>
    </PublicLayout>
  );
};

/* ==============================================================================
 * 4. MARKETING UNSUBSCRIBE PAGE
 * ============================================================================== */
export const UnsubscribePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [status, setStatus] = useState<'IDLE' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const runUnsubscribe = async (tok: string) => {
    if (!tok.trim()) return;
    setLoading(true);
    try {
      const res = await callApi<{ email: string }>(
        'public.unsubscribe',
        { token: tok.trim() },
        { skipAuth: true }
      );
      setStatus('SUCCESS');
      setMessage(`${res.email} has been unsubscribed from future marketing updates.`);
    } catch (err) {
      setStatus('ERROR');
      setMessage(err instanceof ApiClientError ? err.message : 'Unable to unsubscribe.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = searchParams.get('token');
    if (t) void runUnsubscribe(t);
  }, [searchParams]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-16">
        <Card title="Email Subscription Preferences">
          {status === 'SUCCESS' ? (
            <div className="flex flex-col items-center py-4 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
              <p className="mt-3 text-sm text-slate-700">{message}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {status === 'ERROR' && <AlertBanner variant="error">{message}</AlertBanner>}
              <p className="text-xs text-slate-600">
                Paste your unsubscribe token below to opt out of marketing broadcasts.
              </p>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Unsubscribe token"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <Button
                isLoading={loading}
                onClick={() => void runUnsubscribe(token)}
                className="w-full"
              >
                Unsubscribe
              </Button>
            </div>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
};
