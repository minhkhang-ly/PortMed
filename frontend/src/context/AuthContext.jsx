import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

const STORAGE_KEY_USER = 'portmed_user';
const STORAGE_KEY_TOKEN = 'portmed_token';

const MOCK_ROLE_USERS = {
  customer: {
    id: 1,
    name: 'Nguyễn Minh Tâm',
    fullName: 'Nguyễn Minh Tâm',
    phone: '0909000001',
    email: 'khachhang@portmed.vn',
    role: 'customer',
    branchId: null,
  },
  pharmacist: {
    id: 2,
    name: 'DS. Trần Thu Hà',
    fullName: 'DS. Trần Thu Hà',
    phone: '0909000002',
    email: 'duocsi@portmed.vn',
    role: 'pharmacist',
    branchId: 1,
  },
  manager: {
    id: 3,
    name: 'QL. Lê Hoàng Nam',
    fullName: 'QL. Lê Hoàng Nam',
    phone: '0909000003',
    email: 'quanly@portmed.vn',
    role: 'manager',
    branchId: 1,
  },
};

function normalizeUser(raw) {
  if (!raw) return null;
  return {
    ...raw,
    name: raw.fullName || raw.name || 'Người dùng PortMed',
    fullName: raw.fullName || raw.name || 'Người dùng PortMed',
    role: String(raw.role || 'customer').toLowerCase(),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_USER);
      return raw ? normalizeUser(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEY_TOKEN);
    if (!token || token.startsWith('mock-token-')) return;

    let cancelled = false;
    authApi
      .getProfile()
      .then((res) => {
        if (cancelled) return;
        const normalized = normalizeUser(res.data?.data || res.data);
        if (normalized) {
          setUser(normalized);
          localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(normalized));
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.response?.status === 401) {
          setUser(null);
          localStorage.removeItem(STORAGE_KEY_USER);
          localStorage.removeItem(STORAGE_KEY_TOKEN);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async ({ phone, password }) => {
    setAuthLoading(true);
    try {
      const res = await authApi.login({ phone, password });
      const payload = res.data?.data || res.data;
      const token = payload?.token;
      const nextUser = normalizeUser(payload?.user || payload);
      if (!token || !nextUser) {
        throw new Error('Phản hồi đăng nhập từ máy chủ không hợp lệ.');
      }
      setUser(nextUser);
      localStorage.setItem(STORAGE_KEY_TOKEN, token);
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(nextUser));
      return nextUser;
    } finally {
      setAuthLoading(false);
    }
  };

  const register = async ({ fullName, phone, email, password }) => {
    setAuthLoading(true);
    try {
      const res = await authApi.register({ fullName, phone, email, password });
      return normalizeUser(res.data?.data || res.data);
    } finally {
      setAuthLoading(false);
    }
  };

  const loginMock = (role = 'customer', customName) => {
    const template = MOCK_ROLE_USERS[role] || MOCK_ROLE_USERS.customer;
    const nextUser = normalizeUser(
      customName ? { ...template, name: customName, fullName: customName } : template
    );
    setUser(nextUser);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(nextUser));
    localStorage.setItem(STORAGE_KEY_TOKEN, `mock-token-${nextUser.role}`);
    return nextUser;
  };

  const logout = async () => {
    const token = localStorage.getItem(STORAGE_KEY_TOKEN);
    if (token && !token.startsWith('mock-token-')) {
      try {
        await authApi.logout();
      } catch {
        // Bỏ qua lỗi mạng khi đăng xuất local
      }
    }
    setUser(null);
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        loginMock,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth phải được dùng bên trong AuthProvider');
  }
  return ctx;
}
