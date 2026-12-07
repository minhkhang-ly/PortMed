import { createContext, useContext, useEffect, useState } from 'react';
import apiClient, { bearer } from '../services/api';

const AuthContext = createContext(null);
const tokenKey = 'portmed.session';

export const roleHome = {
  CUSTOMER: '/',
  PHARMACIST: '/pharmacist',
  MANAGER: '/manager',
  ADMIN: '/manager',
};

export function AuthSession({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(tokenKey));
  const [user, setUser] = useState(null);
  const checking = Boolean(token && !user);

  function clear() {
    sessionStorage.removeItem(tokenKey);
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    if (!checking) return;
    const controller = new AbortController();
    apiClient.get('/auth/me', { ...bearer(token), signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setUser(data.data);
      })
      .catch(() => {
        if (!controller.signal.aborted) clear();
      });
    return () => controller.abort();
  }, [checking, token]);

  async function signIn(values) {
    const { data } = await apiClient.post('/auth/login', values);
    sessionStorage.setItem(tokenKey, data.data.token);
    setToken(data.data.token);
    setUser(data.data.user);
    return data.data.user;
  }

  async function signOut() {
    try {
      await apiClient.post('/auth/logout', null, bearer(token));
    } catch (error) {
      if (error.response?.status !== 401) throw error;
    }
    clear();
  }

  return (
    <AuthContext.Provider value={{ token, user, checking, signIn, signOut, clear }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
