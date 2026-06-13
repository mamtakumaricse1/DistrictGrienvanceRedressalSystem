import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './theme/theme';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import SubmitGrievancePage from './pages/grievance/SubmitGrievancePage';
import TrackGrievancePage from './pages/grievance/TrackGrievancePage';
import MyGrievancesPage from './pages/grievance/MyGrievancesPage';
import GrievanceDetailPage from './pages/grievance/GrievanceDetailPage';
import UserManagementPage from './pages/admin/UserManagementPage';
import DepartmentManagementPage from './pages/admin/DepartmentManagementPage';
import SettingsPage from './pages/admin/SettingsPage';
import ReportsPage from './pages/ReportsPage';
import { UserRole } from './types';
import { useAppSelector } from './hooks/useAppDispatch';

function AppRoutes() {
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/my-grievances" element={<MyGrievancesPage />} />
          <Route path="/track-grievance" element={<TrackGrievancePage />} />
          <Route path="/grievances" element={<MyGrievancesPage />} />
          <Route path="/grievances/:id" element={<GrievanceDetailPage />} />

          <Route element={<ProtectedRoute allowedRoles={[UserRole.CITIZEN]} />}>
            <Route path="/submit-grievance" element={<SubmitGrievancePage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={[UserRole.DEPARTMENT_OFFICER, UserRole.NODAL_OFFICER, UserRole.DISTRICT_ADMIN]} />}>
            <Route path="/reports" element={<ReportsPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={[UserRole.DISTRICT_ADMIN]} />}>
            <Route path="/users" element={<UserManagementPage />} />
            <Route path="/departments" element={<DepartmentManagementPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}
