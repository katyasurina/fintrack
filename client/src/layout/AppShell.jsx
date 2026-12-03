import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, List, Wallet, PieChart, Target, Shield, LogOut, Menu, X, Repeat } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { Logo } from '../ui/Logo';
import ThemeToggle from '../ui/ThemeToggle';
import { initials } from '../lib/format';

const NAV = [
  { to: '/app', end: true, label: 'Огляд', icon: Home },
  { to: '/app/transactions', label: 'Операції', icon: List },
  { to: '/app/recurring', label: 'Регулярні', icon: Repeat },
  { to: '/app/accounts', label: 'Рахунки', icon: Wallet },
  { to: '/app/budgets', label: 'Бюджети', icon: PieChart },
  { to: '/app/goals', label: 'Цілі', icon: Target },
];
const ADMIN_ITEM = { to: '/admin', label: 'Адмін-панель', icon: Shield };

function Avatar({ name, size = 'h-10 w-10 text-sm' }) {
  return (
    <span className={`grid ${size} shrink-0 place-items-center rounded-full bg-brand font-extrabold text-white`}>
      {initials(name) || '?'}
    </span>
  );
}

function SidebarContent({ idPrefix, onNavigate }) {
  const { user, logout, isAdmin } = useAuth();
  const items = isAdmin ? [...NAV, ADMIN_ITEM] : NAV;

  return (
    <div className="flex h-full flex-col p-5">
      <Link to="/" className="px-2 pt-1" aria-label="На головну"><Logo /></Link>

      <nav className="mt-9 flex-1 space-y-1" aria-label="Основне меню">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} onClick={onNavigate} className="block rounded-2xl">
            {({ isActive }) => (
              <span className={`relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${
                isActive ? 'text-brandink' : 'text-mute hover:bg-canvas hover:text-ink'
              }`}>
                {isActive && (
                  <motion.span
                    layoutId={`nav-active-${idPrefix}`}
                    className="nav-active absolute inset-0 rounded-2xl bg-soft ring-1 ring-soft-2"
                    transition={{ type: 'spring', damping: 30, stiffness: 380 }}
                  />
                )}
                <item.icon size={20} className="relative z-10" />
                <span className="relative z-10">{item.label}</span>
                {isActive && <span className="relative z-10 ml-auto h-1.5 w-1.5 rounded-full bg-orange-500" />}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6 flex items-center justify-between px-2 text-xs font-semibold text-mute">
        <span>Тема</span>
        <ThemeToggle />
      </div>

      <div className="mt-3 flex items-center gap-3 rounded-3xl bg-canvas p-3">
        <Avatar name={user?.full_name} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold">{user?.full_name}</div>
          <div className="text-xs text-mute">{isAdmin ? 'Адміністратор' : 'Користувач'}</div>
        </div>
        <button type="button" onClick={logout} title="Вийти" aria-label="Вийти з акаунта"
          className="grid h-9 w-9 place-items-center rounded-full text-mute transition-colors hover:bg-card hover:text-red-500">
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
}

export default function AppShell() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    setDrawer(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!drawer) return undefined;
    const onKey = (e) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);

  return (
    <div className="relative min-h-dvh bg-canvas">
      <div className="app-bg" aria-hidden><i /><i /><i /></div>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-line bg-card/90 backdrop-blur-xl lg:block">
        <SidebarContent idPrefix="desktop" />
      </aside>

      <div className="relative z-10 lg:pl-72">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-card/85 px-4 py-3 backdrop-blur-md lg:hidden">
          <button type="button" onClick={() => setDrawer(true)} aria-label="Відкрити меню"
            className="grid h-10 w-10 place-items-center rounded-full bg-canvas text-ink">
            <Menu size={20} />
          </button>
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Avatar name={user?.full_name} />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-9">
          <motion.div key={pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
            <Outlet />
          </motion.div>
        </main>
      </div>

      <AnimatePresence>
        {drawer && (
          <motion.div key="backdrop" className="fixed inset-0 z-40 bg-ember-950/45 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
        )}
        {drawer && (
          <motion.aside key="drawer" className="fixed inset-y-0 left-0 z-50 w-[84%] max-w-xs bg-card shadow-pop lg:hidden"
            initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}>
            <button type="button" onClick={() => setDrawer(false)} aria-label="Закрити меню"
              className="absolute right-4 top-5 grid h-9 w-9 place-items-center rounded-full bg-canvas text-mute">
              <X size={18} />
            </button>
            <SidebarContent idPrefix="drawer" onNavigate={() => setDrawer(false)} />
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
