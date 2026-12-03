import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { Logo } from '../ui/Logo';

function FullScreenLoader() {
  return (
    <div className="min-h-dvh grid place-items-center bg-canvas">
      <div className="animate-pulse-soft"><Logo /></div>
    </div>
  );
}

/** Лише для авторизованих: інакше — на /login (із запам'ятовуванням, куди йшов користувач). */
export function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

/** Лише для адміністраторів: звичайних користувачів повертаємо в застосунок. */
export function RequireAdmin({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <FullScreenLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />;
  if (user.role !== 'admin') return <Navigate to="/app" replace />;
  return children;
}

/** Для сторінок входу/реєстрації: якщо вже увійшов — одразу в кабінет. */
export function GuestOnly({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <FullScreenLoader />;
  if (user) {
    const from = location.state?.from;
    const fallback = user.role === 'admin' ? '/admin' : '/app';
    return <Navigate to={typeof from === 'string' && from.startsWith('/') ? from : fallback} replace />;
  }
  return children;
}
