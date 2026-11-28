import { Link, NavLink } from 'react-router-dom';
import {
  Pill,
  Stethoscope,
  BarChart3,
  ArrowLeft,
  ClipboardList,
  Package,
} from 'lucide-react';

const sidebarLinkClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-primary-600 text-white shadow-sm'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;

export default function Sidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2.5 border-b border-slate-200 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
          <Pill className="h-5 w-5" />
        </div>
        <div>
          <p className="font-bold text-slate-900">PortMed Portal</p>
          <p className="text-xs text-slate-500">Quản trị & Dược sĩ</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Nghiệp vụ
        </p>
        <NavLink to="/pharmacist" className={sidebarLinkClass}>
          <Stethoscope className="h-4 w-4" />
          Dược sĩ duyệt đơn
        </NavLink>
        <NavLink to="/manager" className={sidebarLinkClass}>
          <BarChart3 className="h-4 w-4" />
          Quản lý tồn kho & BC
        </NavLink>

        <p className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Lối tắt khách hàng
        </p>
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          <Package className="h-4 w-4" />
          Tra cứu thuốc
        </Link>
        <Link
          to="/reservation"
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          <ClipboardList className="h-4 w-4" />
          Đặt giữ theo đơn
        </Link>
      </nav>

      <div className="border-t border-slate-200 p-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Về trang khách hàng
        </Link>
      </div>
    </aside>
  );
}
