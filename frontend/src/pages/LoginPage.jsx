import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button, Card, Input } from '../components/common';

export default function LoginPage() {
  const [role, setRole] = useState('customer');
  const [email, setEmail] = useState('khachhang@portmed.vn');
  const { loginMock } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    const user = loginMock(role);
    showToast({
      type: 'success',
      title: 'Đăng nhập thành công',
      message: `Xin chào ${user.name}`,
    });

    const from = location.state?.from?.pathname;
    if (from) {
      navigate(from, { replace: true });
      return;
    }

    if (role === 'pharmacist') navigate('/pharmacist');
    else if (role === 'manager') navigate('/manager');
    else navigate('/');
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <Card
        title="Đăng nhập PortMed"
        subtitle="Chọn vai trò để kiểm thử luồng giao diện (Mock Auth Tuần 2)"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Vai trò truy cập
            </label>
            <select
              value={role}
              onChange={(e) => {
                const nextRole = e.target.value;
                setRole(nextRole);
                setEmail(`${nextRole}@portmed.vn`);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-200"
            >
              <option value="customer">Khách hàng</option>
              <option value="pharmacist">Dược sĩ (Dashboard)</option>
              <option value="manager">Quản lý (Dashboard)</option>
            </select>
          </div>

          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button type="submit" className="w-full">
            Đăng nhập
          </Button>
        </form>
      </Card>
    </div>
  );
}
