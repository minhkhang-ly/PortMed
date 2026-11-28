import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import HomePage from './pages/HomePage';
import ReservationPage from './pages/ReservationPage';
import PharmacistDashboardPage from './pages/PharmacistDashboardPage';
import ManagerDashboardPage from './pages/ManagerDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/reservation" element={<ReservationPage />} />
        </Route>

        <Route element={<DashboardLayout />}>
          <Route path="/pharmacist" element={<PharmacistDashboardPage />} />
          <Route path="/manager" element={<ManagerDashboardPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
