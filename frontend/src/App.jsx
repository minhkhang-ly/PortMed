import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import HomePage from './pages/HomePage';
import MedicineDetailPage from './pages/MedicineDetailPage';
import ReservationPage from './pages/ReservationPage';
import ConsultationPage from './pages/ConsultationPage';
import LoginPage from './pages/LoginPage';
import PharmacistDashboardPage from './pages/PharmacistDashboardPage';
import ManagerDashboardPage from './pages/ManagerDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/medicines/:id" element={<MedicineDetailPage />} />
          <Route path="/reservation" element={<ReservationPage />} />
          <Route path="/consultation" element={<ConsultationPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute allowedRoles={['pharmacist', 'manager', 'admin']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/pharmacist" element={<PharmacistDashboardPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute allowedRoles={['manager', 'admin']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/manager" element={<ManagerDashboardPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
