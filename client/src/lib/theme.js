import { useSyncExternalStore } from 'react';

/** Одна тема на весь сайт: лендінг, вхід і застосунок. Вибір зберігається в браузері. */
const KEY = 'ft-landing-theme';
const listeners = new Set();

function read() {
  try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}

let current = typeof window === 'undefined' ? 'light' : read();

function apply(theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d0705' : '#ea580c');
}
apply(current);

export function setTheme(theme) {
  current = theme === 'dark' ? 'dark' : 'light';
  try { localStorage.setItem(KEY, current); } catch { /* приватний режим */ }
  apply(current);
  listeners.forEach((l) => l());
}

const subscribe = (cb) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => current, () => 'light');
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')];
}
