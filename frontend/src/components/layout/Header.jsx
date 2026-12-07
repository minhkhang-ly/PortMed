import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Pill, FileUp, Stethoscope, BarChart3 } from 'lucide-react';
import { useAuth } from '../../auth/AuthSession';
import { apiError } from '../../services/api';

const navItemClass = ({ isActive }) =>
  `flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-primary-50 text-primary-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Header() {
  const { user, checking, signOut } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [leaving, setLeaving] = useState(false);

  async function logout() {
    setLeaving(true);
    setError('');
    try {
      await signOut();
      navigate('/', { replace: true });
    } catch (failure) {
      setError(apiError(failure, 'Chưa đăng xuất được. Vui lòng thử lại.'));
    } finally {
      setLeaving(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
            <Pill className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">PortMed</span>
            <p className="text-[11px] leading-none text-slate-500">Chuỗi Nhà Thuốc GPP</p>
          </div>
        </Link>

        <nav aria-label="Điều hướng chính" className="order-last flex w-full flex-wrap items-center gap-1 md:order-none md:w-auto">
          <NavLink to="/" end className={navItemClass}>
            <Pill className="h-4 w-4" />
            Tra cứu thuốc
          </NavLink>
          {(!user || user.role === 'CUSTOMER') && <NavLink to="/reservation" className={navItemClass}>
            <FileUp className="h-4 w-4" /> Đặt giữ theo đơn
          </NavLink>}
          {user?.role === 'PHARMACIST' && <NavLink to="/pharmacist" className={navItemClass}>
            <Stethoscope className="h-4 w-4" /> Dược sĩ
          </NavLink>}
          {['MANAGER', 'ADMIN'].includes(user?.role) && <NavLink to="/manager" className={navItemClass}>
            <BarChart3 className="h-4 w-4" /> Quản lý
          </NavLink>}
        </nav>

        {user ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="max-w-36 truncate font-semibold text-slate-800" title={user.fullName}>{user.fullName}</span>
            <Link to="/change-password" className="text-primary-700 underline">Đổi mật khẩu</Link>
            <button type="button" onClick={logout} disabled={leaving}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 disabled:opacity-60">
              Đăng xuất
            </button>
            {error && <p role="alert" className="w-full text-red-700">{error}</p>}
          </div>
        ) : !checking && (
          <Link to="/login" className="rounded-lg bg-primary-700 px-3.5 py-2 text-sm font-semibold text-white hover:bg-primary-600">
            Đăng nhập
          </Link>
        )}
      </div>
    </header>
  );
}
