import { motion } from 'framer-motion';

/** Горизонтальний прогрес. tone: brand | warn | over | done */
export function ProgressBar({ pct, tone = 'brand', delay = 0 }) {
  const fills = {
    brand: 'bg-brand',
    warn: 'bg-gradient-to-r from-amber-400 to-orange-500',
    over: 'bg-gradient-to-r from-red-400 to-red-600',
    done: 'bg-gradient-to-r from-emerald-400 to-emerald-500',
  };
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-soft-gray" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <motion.div
        className={`bar-shine h-full rounded-full ${fills[tone]}`}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

/** Кругове кільце прогресу (для цілей). */
export function ProgressRing({ pct, size = 84, stroke = 9, done = false }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ring-glow -rotate-90">
        <defs>
          <linearGradient id="ring-brand" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f97316" />
            <stop offset="1" stopColor="#dc2626" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--c-line)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={done ? '#10b981' : 'url(#ring-brand)'}
          strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct / 100) }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-extrabold tabular">{pct}%</span>
    </div>
  );
}
