import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, UserPlus, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button, Card, Input } from '../components/common';

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const { login, register, loginMock, authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectAfterAuth = (user) => {
    const from = location.state?.from?.pathname;
    if (from && from !== '/login') {
      navigate(from, { replace: true });
      return;
    }
    const role = String(user?.role || 'customer').toLowerCase();
    if (role === 'pharmacist') navigate('/pharmacist');
    else if (role === 'manager' || role === 'admin') navigate('/manager');
    else navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (mode === 'login') {
        const user = await login({ phone: phone.trim(), password });
        showToast({
          type: 'success',
          title: 'Đăng nhập thành công',
          message: `Xin chào ${user.name}`,
        });
        redirectAfterAuth(user);
      } else {
        await register({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          password,
        });
        showToast({
          type: 'success',
          title: 'Đăng ký thành công',
          message: 'Tài khoản khách hàng đã được tạo. Bạn có thể đăng nhập ngay.',
        });
        setMode('login');
        setPassword('');
      }
    } catch (err) {
      const apiMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (err?.code === 'ERR_NETWORK'
          ? 'Không kết nối được Backend API (localhost:5000). Bạn có thể dùng chế độ Demo bên dưới.'
          : err?.message || 'Thao tác thất bại, vui lòng kiểm tra lại thông tin.');
      setError(apiMessage);
    }
  };

  const handleQuickDemoLogin = (role) => {
    const user = loginMock(role);
    showToast({
      type: 'info',
      title: 'Đăng nhập chế độ Demo',
      message: `Đang trải nghiệm với vai trò ${user.name}`,
    });
    redirectAfterAuth(user);
  };

  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <Card
        title={mode === 'login' ? 'Đăng nhập PortMed' : 'Đăng ký tài khoản khách hàng'}
        subtitle={
          mode === 'login'
            ? 'Sử dụng số điện thoại và mật khẩu đã đăng ký trên hệ thống'
            : 'Tạo tài khoản để đặt giữ thuốc theo đơn và nhận thông báo từ nhà thuốc'
        }
      >
        <div className="mb-5 grid grid-cols-2 rounded-lg bg-slate-100 p-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 transition ${
              mode === 'login'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LogIn className="h-4 w-4" />
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 transition ${
              mode === 'register'
                ? 'bg-white text-teal-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Đăng ký
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <Input
                label="Họ và tên"
                type="text"
                placeholder="VD: Nguyễn Minh Tâm"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                placeholder="VD: tam.nguyen@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </>
          )}

          <Input
            label="Số điện thoại"
            type="tel"
            placeholder="VD: 0909123456"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <Input
            label="Mật khẩu"
            type="password"
            placeholder={mode === 'register' ? 'Ít nhất 8 ký tự' : 'Nhập mật khẩu'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={mode === 'register' ? 8 : 1}
            required
          />

          <Button type="submit" className="w-full" disabled={authLoading}>
            {authLoading
              ? 'Đang xử lý...'
              : mode === 'login'
                ? 'Đăng nhập'
                : 'Tạo tài khoản'}
          </Button>
        </form>
      </Card>

      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
        <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          Đăng nhập nhanh kiểm thử giao diện (Offline Demo)
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleQuickDemoLogin('customer')}
          >
            Khách hàng
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleQuickDemoLogin('pharmacist')}
          >
            Dược sĩ
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleQuickDemoLogin('manager')}
          >
            Quản lý
          </Button>
        </div>
      </div>
    </div>
  );
}
