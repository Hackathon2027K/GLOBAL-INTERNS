import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminLoginPage } from "./pages/auth/AdminLoginPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { InternDashboardPage } from "./pages/intern/InternDashboardPage";
import { PartnerDashboardPage } from "./pages/partner/PartnerDashboardPage";
import { BrowseInternshipsPage } from "./pages/public/BrowseInternshipsPage";
import { HomePage } from "./pages/public/HomePage";
import { InternshipDetailPage } from "./pages/public/InternshipDetailPage";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/internships" element={<BrowseInternshipsPage />} />
          <Route path="/internships/:id" element={<InternshipDetailPage />} />

          {/* Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Role Dashboards */}
          <Route
            path="/intern/dashboard"
            element={
              <ProtectedRoute role="intern">
                <InternDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/partner/dashboard"
            element={
              <ProtectedRoute role="partner">
                <PartnerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Role shortcut redirects & fallback */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/intern" element={<Navigate to="/intern/dashboard" replace />} />
          <Route path="/partner" element={<Navigate to="/partner/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
