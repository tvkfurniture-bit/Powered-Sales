import React, { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from './config/constants';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import type { UserRole } from './types';
import { PublicLayout } from './components/layout/PublicLayout';
import { Button, EmptyState, LoadingState } from './components/ui/CommonUI';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { ServicesPage } from './pages/public/ServicesPage';
import { ServiceDetailPage } from './pages/public/ServiceDetailPage';
import { PricingPage } from './pages/public/PricingPage';
import {
  AboutPage,
  FaqsPage,
  HowItWorksPage,
  PrivacyPage,
  TermsPage,
} from './pages/public/InfoPages';
import { ContactPage } from './pages/public/ContactPage';

// Auth Pages
import {
  AdminLoginPage,
  LoginPage,
  RegisterPage,
  UnsubscribePage,
} from './pages/auth/AuthPages';

// Client Portal Pages
import { ClientDashboardPage } from './pages/client/ClientDashboardPage';
import { ClientICPPage } from './pages/client/ClientICPPage';
import { ClientProspectsPage } from './pages/client/ClientProspectsPage';
import { ClientCampaignsPage } from './pages/client/ClientCampaignsPage';
import { ClientAppointmentsPage } from './pages/client/ClientAppointmentsPage';
import { ClientBillingPage, ClientRevenuePage } from './pages/client/ClientRevenueBillingPage';
import { ClientGrowthSupportPage } from './pages/client/ClientGrowthSupportPage';

// Admin Command Centre Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminClientsTasksPage } from './pages/admin/AdminClientsTasksPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import { AdminPipelineOpsPage } from './pages/admin/AdminPipelineOpsPage';
import { AdminFinancePage } from './pages/admin/AdminFinancePage';
import { AdminSystemPage } from './pages/admin/AdminSystemPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const ProtectedRoute: React.FC<{
  allowedRoles: UserRole[];
  redirectTo?: string;
  children: React.ReactNode;
}> = ({ allowedRoles, redirectTo = ROUTES.LOGIN, children }) => {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="mx-auto max-w-xl p-8">
        <LoadingState rows={3} label="Verifying your session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={redirectTo} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const fallback =
      user.role === 'CLIENT' ? ROUTES.CLIENT_DASHBOARD : ROUTES.ADMIN_DASHBOARD;
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
};

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <PublicLayout>
      <div className="mx-auto max-w-2xl px-4 py-20">
        <EmptyState
          title="Page Not Found (404)"
          description="The page you requested does not exist or may have moved."
          action={<Button onClick={() => navigate(ROUTES.HOME)}>Return Home</Button>}
        />
      </div>
    </PublicLayout>
  );
};

export const App: React.FC = () => {
  const CLIENT_ROLES: UserRole[] = ['CLIENT'];
  const STAFF_ROLES: UserRole[] = ['ADMIN', 'OPS_MANAGER'];

  return (
    <ToastProvider>
      <AuthProvider>
        <HashRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Routes */}
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.SERVICES} element={<ServicesPage />} />
            <Route path={ROUTES.SERVICE_DETAIL} element={<ServiceDetailPage />} />
            <Route path={ROUTES.HOW_IT_WORKS} element={<HowItWorksPage />} />
            <Route path={ROUTES.PRICING} element={<PricingPage />} />
            <Route path={ROUTES.ABOUT} element={<AboutPage />} />
            <Route path={ROUTES.FAQS} element={<FaqsPage />} />
            <Route path={ROUTES.CONTACT} element={<ContactPage />} />
            <Route path={ROUTES.TERMS} element={<TermsPage />} />
            <Route path={ROUTES.PRIVACY} element={<PrivacyPage />} />

            {/* Auth & Opt-Out Routes */}
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
            <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLoginPage />} />
            <Route path={ROUTES.UNSUBSCRIBE} element={<UnsubscribePage />} />

            {/* Customer Portal Routes */}
            <Route
              path={ROUTES.CLIENT_DASHBOARD}
              element={
                <ProtectedRoute allowedRoles={CLIENT_ROLES}>
                  <ClientDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CLIENT_ICP}
              element={
                <ProtectedRoute allowedRoles={CLIENT_ROLES}>
                  <ClientICPPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CLIENT_PROSPECTS}
              element={
                <ProtectedRoute allowedRoles={CLIENT_ROLES}>
                  <ClientProspectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CLIENT_CAMPAIGNS}
              element={
                <ProtectedRoute allowedRoles={CLIENT_ROLES}>
                  <ClientCampaignsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CLIENT_APPOINTMENTS}
              element={
                <ProtectedRoute allowedRoles={CLIENT_ROLES}>
                  <ClientAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CLIENT_REVENUE}
              element={
                <ProtectedRoute allowedRoles={CLIENT_ROLES}>
                  <ClientRevenuePage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CLIENT_BILLING}
              element={
                <ProtectedRoute allowedRoles={CLIENT_ROLES}>
                  <ClientBillingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.CLIENT_GROWTH_SUPPORT}
              element={
                <ProtectedRoute allowedRoles={CLIENT_ROLES}>
                  <ClientGrowthSupportPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Command Centre Routes */}
            <Route
              path={ROUTES.ADMIN_DASHBOARD}
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo={ROUTES.ADMIN_LOGIN}>
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_CLIENTS_TASKS}
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo={ROUTES.ADMIN_LOGIN}>
                  <AdminClientsTasksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_SERVICES}
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo={ROUTES.ADMIN_LOGIN}>
                  <AdminServicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_PIPELINE_OPS}
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo={ROUTES.ADMIN_LOGIN}>
                  <AdminPipelineOpsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_FINANCE}
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo={ROUTES.ADMIN_LOGIN}>
                  <AdminFinancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path={ROUTES.ADMIN_SYSTEM}
              element={
                <ProtectedRoute allowedRoles={STAFF_ROLES} redirectTo={ROUTES.ADMIN_LOGIN}>
                  <AdminSystemPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </HashRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
