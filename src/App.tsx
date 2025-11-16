import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Sidebar } from '@/components/layout/Sidebar';
import { ToastContainer } from '@/components/ui/Toast';
import { useToast } from '@/hooks/useToast';

// Pages
import { Home } from '@/pages/Home';
import { Login } from '@/pages/auth/Login';
import { Register } from '@/pages/auth/Register';
import { PatientDashboard } from '@/pages/dashboards/PatientDashboard';
import { DoctorDashboard } from '@/pages/dashboards/DoctorDashboard';
import { AdminDashboard } from '@/pages/dashboards/AdminDashboard';
import { Appointments } from '@/pages/Appointments';
import { HealthRecords } from '@/pages/HealthRecords';
import { AIDiagnosis } from '@/pages/AIDiagnosis';
import { Pharmacy } from '@/pages/Pharmacy';
import { Consultations } from '@/pages/Consultations';
import { Patients } from '@/pages/Patients';
import { UserManagement } from '@/pages/admin/UserManagement';
import { Analytics } from '@/pages/admin/Analytics';
import { Emergency } from '@/pages/Emergency';
import { Hospitals } from '@/pages/Hospitals';
import { Messages } from '@/pages/Messages';

// Import useAuth at module level
import { useAuth } from '@/contexts/AuthContext';

// Layout wrapper for authenticated pages
const AuthenticatedLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-surface-50 dark:bg-surface">
      <Sidebar />
      <main className="flex-1 ml-[280px] transition-all duration-300">
        {children}
      </main>
    </div>
  );
};

// Dashboard router based on user role
const DashboardRouter: React.FC = () => {
  const { user } = useAuth();
  
  if (!user) return null;

  switch (user.role) {
    case 'patient':
      return <PatientDashboard />;
    case 'doctor':
      return <DoctorDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <Navigate to="/" replace />;
  }
};

// Main App content
const AppContent: React.FC = () => {
  const { toasts } = useToast();

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Dashboard Route */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <DashboardRouter />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />

          {/* Protected Patient Routes */}
          <Route
            path="/appointments"
            element={
              <ProtectedRoute allowedRoles={['patient', 'doctor']}>
                <AuthenticatedLayout>
                  <Appointments />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/health-records"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <AuthenticatedLayout>
                  <HealthRecords />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/ai-diagnosis"
            element={
              <ProtectedRoute allowedRoles={['patient', 'doctor']}>
                <AuthenticatedLayout>
                  <AIDiagnosis />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/pharmacy"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <AuthenticatedLayout>
                  <Pharmacy />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/consultations"
            element={
              <ProtectedRoute allowedRoles={['patient', 'doctor']}>
                <AuthenticatedLayout>
                  <Consultations />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />

          {/* Messages Route */}
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            }
          />
          
          {/* Emergency Route - Patient only */}
          <Route
            path="/emergency"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <AuthenticatedLayout>
                  <Emergency />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          
          {/* Hospitals Route */}
          <Route
            path="/hospitals"
            element={
              <ProtectedRoute>
                <AuthenticatedLayout>
                  <Hospitals />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AuthenticatedLayout>
                  <AdminDashboard />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AuthenticatedLayout>
                  <UserManagement />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AuthenticatedLayout>
                  <Analytics />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AuthenticatedLayout>
                  <AdminDashboard />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />

          {/* Doctor specific routes */}
          <Route
            path="/patients"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <AuthenticatedLayout>
                  <Patients />
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} position="bottom-right" />
    </>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;