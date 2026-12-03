// На Vercel задайте VITE_API_URL (адреса бекенду без слеша в кінці); локально працює проксі /api
const BASE_URL = `${(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')}/api`;
const TOKEN_KEY = 'ft_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

async function readError(res) {
  const text = await res.text();
  try {
    return JSON.parse(text).error || 'Помилка запиту';
  } catch {
    return text || 'Помилка запиту';
  }
}

/** Сесія недійсна або акаунт заблоковано — повідомляємо AuthContext, щоб він вийшов. */
function notifyUnauthorized() {
  clearToken();
  window.dispatchEvent(new Event('ft:unauthorized'));
}

export const api = async (path, options = {}) => {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (res.status === 204) return null;
  if (!res.ok) {
    const message = await readError(res);
    const isAuthCall = path.startsWith('/auth/') && path !== '/auth/me';
    if (!isAuthCall && token && (res.status === 401 || /заблоковано/i.test(message))) notifyUnauthorized();
    throw new Error(message);
  }
  return res.json();
};

/** Завантаження файлу (наприклад, CSV) із JWT-заголовком. */
export const apiBlob = async (path) => {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (!res.ok) throw new Error(await readError(res));
  return res.blob();
};
