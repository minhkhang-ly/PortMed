import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const role = user?.role || 'pharmacist';

  const pharmacistItems = [
    { to: '/pharmacist', label: 'Duyệt đơn đặt giữ' },
    { to: '/consultation', label: 'Tư vấn trực tuyến' },
  ];

  const managerItems = [
    { to: '/manager', label: 'Báo cáo & Tồn kho' },
    { to: '/pharmacist', label: 'Theo dõi đơn đặt giữ' },
  ];

  const menuItems = role === 'manager' ? managerItems : pharmacistItems;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-xs font-bold text-white">
            PM
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900">PortMed Nội bộ</p>
            <p className="text-[11px] text-teal-700">
              {role === 'manager' ? 'Quản lý chi nhánh' : 'Dược sĩ GPP'}
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-1 p-3">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-50 text-teal-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
