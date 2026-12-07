import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useBranch } from '../../context/BranchContext';
import Button from '../common/Button';

export default function Topbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { selectedBranch } = useBranch();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Mở thanh điều hướng"
        >
          ☰
        </button>
        <div>
          <p className="text-xs text-slate-500">Chi nhánh đang trực</p>
          <p className="text-sm font-semibold text-slate-800">
            {selectedBranch?.name || 'PortMed'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="hidden text-xs font-medium text-teal-700 hover:underline sm:inline"
        >
          Về trang khách hàng
        </Link>
        <span className="hidden text-xs text-slate-600 sm:inline">
          {user?.name || 'Nhân viên'}
        </span>
        <Button variant="secondary" size="sm" onClick={handleLogout}>
          Đăng xuất
        </Button>
      </div>
    </header>
  );
}
