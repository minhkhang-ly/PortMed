import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { roleHome, useAuth } from './AuthSession';

export default function RequireRole({ roles }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <p role="status" className="p-6 text-slate-600">Đang kiểm tra phiên đăng nhập…</p>;
  if (!user) {
    const from = location.pathname + location.search;
    return <Navigate replace to="/login" state={{ from, roles }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <section className="mx-auto max-w-lg space-y-4 p-8">
        <h1 className="text-xl font-bold">Bạn không có quyền vào trang này</h1>
        <Link to={roleHome[user.role] ?? '/'} className="font-semibold text-primary-700 underline">
          Về trang của bạn
        </Link>
      </section>
    );
  }
  return <Outlet />;
}
