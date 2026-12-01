import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY_USER = 'portmed_user';
const STORAGE_KEY_TOKEN = 'portmed_token';

const MOCK_ROLE_USERS = {
  customer: {
    id: 1,
    name: 'Nguyễn Minh Tâm',
    email: 'khachhang@portmed.vn',
    role: 'customer',
    branchId: null,
  },
  pharmacist: {
    id: 2,
    name: 'DS. Trần Thu Hà',
    email: 'duocsi@portmed.vn',
    role: 'pharmacist',
    branchId: 1,
  },
  manager: {
    id: 3,
    name: 'QL. Lê Hoàng Nam',
    email: 'quanly@portmed.vn',
    role: 'manager',
    branchId: 1,
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_USER);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const loginMock = (role = 'customer', customName) => {
    const template = MOCK_ROLE_USERS[role] || MOCK_ROLE_USERS.customer;
    const nextUser = customName ? { ...template, name: customName } : template;
    setUser(nextUser);
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(nextUser));
    localStorage.setItem(STORAGE_KEY_TOKEN, `mock-token-${nextUser.role}`);
    return nextUser;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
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
