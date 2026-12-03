import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

/** Спільний каркас для входу та реєстрації: біла картка по центру на світло-сірому тлі. */
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-canvas">
      <div aria-hidden className="pointer-events-none absolute -top-48 left-1/2 h-[28rem] w-[60rem] -translate-x-1/2 rounded-full bg-gradient-to-b from-orange-300/50 via-orange-200/30 to-transparent blur-3xl dark:opacity-40" />
      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-mute hover:text-brandink">
            <ArrowLeft size={16} /> На головну
          </Link>
          <ThemeToggle />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', damping: 26, stiffness: 220 }}
          className="card p-7 shadow-[0_18px_60px_rgba(234,88,12,0.12)] sm:p-9"
        >
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-mute">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </motion.div>
        <p className="mt-6 text-center text-sm text-mute">{footer}</p>
      </div>
    </div>
  );
}
