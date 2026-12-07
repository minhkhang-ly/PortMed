import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBranch } from '../../context/BranchContext';
import Button from '../common/Button';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { branches, selectedBranchId, selectBranch } = useBranch();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Tra cứu thuốc' },
    { to: '/reservation', label: 'Đặt giữ đơn thuốc' },
    { to: '/consultation', label: 'Tư vấn dược sĩ' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-sm font-bold text-white">
            PM
          </span>
          <div className="leading-tight">
            <span className="block text-base font-bold text-slate-900">PortMed</span>
            <span className="block text-[11px] text-teal-700">Chuỗi Nhà Thuốc GPP</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'text-teal-700' : 'text-slate-600 hover:text-teal-600'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <select
            aria-label="Chọn chi nhánh"
            value={selectedBranchId}
            onChange={(e) => selectBranch(e.target.value)}
            className="max-w-[210px] rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-500 focus:outline-none"
          >
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.code} — {branch.name.replace('PortMed ', '')}
              </option>
            ))}
          </select>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              {(user.role === 'pharmacist' || user.role === 'manager') && (
                <Link
                  to={user.role === 'manager' ? '/manager' : '/pharmacist'}
                  className="rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100"
                >
                  Bảng điều khiển
                </Link>
              )}
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Đăng xuất ({user.name})
              </Button>
            </div>
          ) : (
            <Link to="/login">
              <Button size="sm">Đăng nhập</Button>
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Mở menu"
        >
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
              >
                {item.label}
              </NavLink>
            ))}
            <select
              value={selectedBranchId}
              onChange={(e) => selectBranch(e.target.value)}
              className="mt-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-700"
            >
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
            {isAuthenticated ? (
              <Button variant="secondary" size="sm" onClick={handleLogout} className="mt-2">
                Đăng xuất ({user.name})
              </Button>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="mt-2">
                <Button size="sm" className="w-full">
                  Đăng nhập
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
