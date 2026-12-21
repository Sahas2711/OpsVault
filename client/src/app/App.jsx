import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './AuthContext.jsx';
import { RequireAuth, RequireRole } from './RequireAuth.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import Layout from './Layout.jsx';
import PublicLayout from './PublicLayout.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';
import RegisterPage from '../features/auth/RegisterPage.jsx';
import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import IncidentsPage from '../features/incidents/IncidentsPage.jsx';
import IncidentCreatePage from '../features/incidents/IncidentCreatePage.jsx';
import IncidentDetailPage from '../features/incidents/IncidentDetailPage.jsx';
import ServicesPage from '../features/services/ServicesPage.jsx';
import ServiceDetailPage from '../features/services/ServiceDetailPage.jsx';
import ServiceFormPage from '../features/services/ServiceFormPage.jsx';
import RunbooksPage from '../features/runbooks/RunbooksPage.jsx';
import RunbookDetailPage from '../features/runbooks/RunbookDetailPage.jsx';
import RunbookFormPage from '../features/runbooks/RunbookFormPage.jsx';
import AnalyticsPage from '../features/analytics/AnalyticsPage.jsx';
import UsersPage from '../features/users/UsersPage.jsx';
import ApiDocsPage from '../pages/ApiDocsPage.jsx';
import LandingPage from '../pages/LandingPage.jsx';
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage.jsx';
import TermsOfServicePage from '../pages/TermsOfServicePage.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/api-docs" element={<ApiDocsPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />
            </Route>
            <Route element={<RequireAuth />}>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/incidents" element={<IncidentsPage />} />
                <Route path="/incidents/new" element={<IncidentCreatePage />} />
                <Route path="/incidents/:incidentId" element={<IncidentDetailPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/new" element={<ServiceFormPage mode="create" />} />
                <Route path="/services/:serviceId" element={<ServiceDetailPage />} />
                <Route path="/services/:serviceId/edit" element={<ServiceFormPage mode="edit" />} />
                <Route path="/runbooks" element={<RunbooksPage />} />
                <Route path="/runbooks/new" element={<RunbookFormPage mode="create" />} />
                <Route path="/runbooks/:runbookId" element={<RunbookDetailPage />} />
                <Route path="/runbooks/:runbookId/edit" element={<RunbookFormPage mode="edit" />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route
                  path="/users"
                  element={
                    <RequireRole roles={['Admin']}>
                      <UsersPage />
                    </RequireRole>
                  }
                />
                <Route path="/404" element={<NotFoundPage />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Route>
            </Route>
          </Routes>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
