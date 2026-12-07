import { startTransition, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import apiClient, { apiError, bearer } from '../services/api';
import { roleHome, useAuth } from '../auth/AuthSession';

const fields = {
  fullName: { label: 'Họ và tên', autoComplete: 'name', maxLength: 120 },
  phone: { label: 'Số điện thoại', type: 'tel', autoComplete: 'tel', pattern: '[+]?[0-9]{8,15}' },
  email: { label: 'Email', type: 'email', autoComplete: 'email', maxLength: 150 },
  password: { label: 'Mật khẩu', type: 'password', autoComplete: 'current-password' },
  currentPassword: { label: 'Mật khẩu hiện tại', type: 'password', autoComplete: 'current-password' },
  newPassword: { label: 'Mật khẩu mới', type: 'password', autoComplete: 'new-password', minLength: 8 },
  token: { label: 'Mã trong email', autoComplete: 'one-time-code', minLength: 64, maxLength: 64 },
};

const modes = {
  login: { title: 'Đăng nhập', fields: ['phone', 'password'] },
  register: { title: 'Đăng ký', fields: ['fullName', 'phone', 'email', 'password'] },
  'forgot-password': { title: 'Yêu cầu mã đặt lại mật khẩu', fields: ['email'] },
  'reset-password': { title: 'Đặt lại mật khẩu', fields: ['token', 'newPassword'] },
  'change-password': { title: 'Đổi mật khẩu', fields: ['currentPassword', 'newPassword'] },
};

const accountLink = 'font-semibold text-primary-700 underline underline-offset-2';

export default function AccountPage({ mode }) {
  const { token, signIn, clear } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const { title, fields: names } = modes[mode];

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError('');
    try {
      if (mode === 'login') {
        const user = await signIn(values);
        const { from, roles } = location.state ?? {};
        const destination = roles?.includes(user.role) && from ? from : roleHome[user.role] ?? '/';
        navigate(destination, { replace: true });
      } else {
        const { data } = await apiClient.post(`/auth/${mode}`, values, mode === 'change-password' ? bearer(token) : undefined);
        const forgot = mode === 'forgot-password';
        const message = mode === 'register' ? 'Đã tạo tài khoản. Bạn có thể đăng nhập.'
          : forgot ? data.message : 'Đã cập nhật mật khẩu. Vui lòng đăng nhập lại.';
        const { from, roles } = location.state ?? {};
        startTransition(() => {
          if (mode === 'change-password') clear();
          navigate(forgot ? '/reset-password' : '/login', { replace: true, state: { message, from, roles } });
        });
      }
    } catch (failure) {
      setError(apiError(failure, 'Không kết nối được máy chủ. Vui lòng thử lại.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      {(error || location.state?.message) && (
        <p role={error ? 'alert' : 'status'} className={error ? 'text-sm text-red-700' : 'text-sm text-emerald-700'}>
          {error || location.state.message}
        </p>
      )}
      <form onSubmit={submit} className="space-y-4">
        {names.map((name) => {
          const { label, ...input } = fields[name];
          if (name === 'password' && mode === 'register') {
            input.autoComplete = 'new-password';
            input.minLength = 8;
          }
          return (
            <label className="block space-y-1 text-sm font-medium text-slate-700" key={name}>
              <span>{label}</span>
              <input name={name} {...input} required
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-primary-600" />
            </label>
          );
        })}
        <button disabled={pending} className="w-full rounded-lg bg-primary-700 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60">
          {pending ? 'Đang xử lý…' : title}
        </button>
      </form>
      <div className="flex flex-wrap justify-between gap-3 text-sm">
        {mode === 'login' ? <>
          <Link className={accountLink} to="/register" state={location.state}>Tạo tài khoản</Link>
          <Link className={accountLink} to="/forgot-password">Quên mật khẩu?</Link>
        </> : mode !== 'change-password' && <Link className={accountLink} to="/login" state={location.state}>Về đăng nhập</Link>}
      </div>
    </section>
  );
}
