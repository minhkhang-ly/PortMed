import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import HomePage from './pages/HomePage';
import ReservationPage from './pages/ReservationPage';
import PharmacistDashboardPage from './pages/PharmacistDashboardPage';
import ManagerDashboardPage from './pages/ManagerDashboardPage';
import AccountPage from './pages/AccountPage';
import MedicinePage from './pages/MedicinePage';
import { AuthSession } from './auth/AuthSession';
import RequireRole from './auth/RequireRole';

export default function App() {
  return (
    <BrowserRouter>
      <AuthSession>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/medicines/:id" element={<MedicinePage />} />
            {['login', 'register', 'forgot-password', 'reset-password'].map((mode) =>
              <Route key={mode} path={`/${mode}`} element={<AccountPage key={mode} mode={mode} />} />
            )}
            <Route element={<RequireRole />}>
              <Route path="/change-password" element={<AccountPage mode="change-password" />} />
            </Route>
            <Route element={<RequireRole roles={['CUSTOMER']} />}>
              <Route path="/reservation" element={<ReservationPage />} />
            </Route>
          </Route>

          <Route element={<RequireRole roles={['PHARMACIST']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/pharmacist" element={<PharmacistDashboardPage />} />
            </Route>
          </Route>
          <Route element={<RequireRole roles={['MANAGER', 'ADMIN']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/manager" element={<ManagerDashboardPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthSession>
    </BrowserRouter>
  );
}
