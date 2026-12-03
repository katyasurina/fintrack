import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../lib/theme';

/** Перемикач світлої/темної теми у вигляді «таблетки» з рухомим бігунком. */
export default function ThemeToggle({ className = '' }) {
  const [theme, toggle] = useTheme();
  const dark = theme === 'dark';
  return (
    <button type="button" onClick={toggle} role="switch" aria-checked={dark} data-dark={dark}
      aria-label={dark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}
      className={`theme-switch ${className}`}>
      <Sun size={15} className="ts-icon ts-sun" aria-hidden />
      <Moon size={15} className="ts-icon ts-moon" aria-hidden />
      <span className="ts-knob" aria-hidden>{dark ? <Moon size={14} /> : <Sun size={14} />}</span>
    </button>
  );
}
