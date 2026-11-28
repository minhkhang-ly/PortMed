import { Link, NavLink } from 'react-router-dom';
import { Pill, FileUp, Stethoscope, BarChart3 } from 'lucide-react';

const navItemClass = ({ isActive }) =>
  `flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-primary-50 text-primary-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm">
            <Pill className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">PortMed</span>
            <p className="text-[11px] leading-none text-slate-500">Chuỗi Nhà Thuốc GPP</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navItemClass}>
            <Pill className="h-4 w-4" />
            Tra cứu thuốc
          </NavLink>
          <NavLink to="/reservation" className={navItemClass}>
            <FileUp className="h-4 w-4" />
            Đặt giữ theo đơn
          </NavLink>
          <NavLink to="/pharmacist" className={navItemClass}>
            <Stethoscope className="h-4 w-4" />
            Dược sĩ
          </NavLink>
          <NavLink to="/manager" className={navItemClass}>
            <BarChart3 className="h-4 w-4" />
            Quản lý
          </NavLink>
        </nav>

        <Link
          to="/reservation"
          className="rounded-lg bg-primary-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-primary-700"
        >
          Gửi đơn thuốc
        </Link>
      </div>
    </header>
  );
}
