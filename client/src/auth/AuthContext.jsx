import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearToken, getToken, setToken } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(() => !getToken());

  // відновлення сесії після перезавантаження сторінки
  useEffect(() => {
    if (!getToken()) return;
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => clearToken())
      .finally(() => setReady(true));
  }, []);

  // api.js повідомляє, коли токен більше не дійсний
  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('ft:unauthorized', onUnauthorized);
    return () => window.removeEventListener('ft:unauthorized', onUnauthorized);
  }, []);

  const finish = useCallback((data) => {
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const post = (path, body) => api(path, { method: 'POST', body: JSON.stringify(body) });

  /** Крок 1: пароль. Повертає { step, email, delivered }, якщо потрібен код з пошти, або { done: true }. */
  const login = useCallback(async (email, password) => {
    const data = await post('/auth/login', { email, password });
    if (data.token) { finish(data); return { done: true }; }
    return data;
  }, [finish]);

  /** Реєстрація: створює акаунт і надсилає код підтвердження пошти. */
  const register = useCallback((full_name, email, password) => post('/auth/register', { full_name, email, password }), []);

  /** Введення коду: step = 'verify' (реєстрація) або 'code' (вхід). */
  const confirmCode = useCallback(async (step, email, code) => {
    const data = await post(step === 'verify' ? '/auth/verify' : '/auth/login/verify', { email, code });
    return finish(data);
  }, [finish]);

  const resendVerify = useCallback((email) => post('/auth/resend', { email }), []);
  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, register, confirmCode, resendVerify, logout, isAdmin: user?.role === 'admin' }),
    [user, ready, login, register, confirmCode, resendVerify, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth має використовуватись всередині <AuthProvider>');
  return ctx;
};
