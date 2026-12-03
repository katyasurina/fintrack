import { useState } from 'react';
import { motion } from 'framer-motion';
import { formatMoney } from '../lib/format';

// Теплі кольори: оранжевий → жовтий → червоний → вишневий
const COLORS = ['#f97316', '#fbbf24', '#ef4444', '#b91c1c', '#fb923c', '#f59e0b', '#7c2d12'];

export default function DonutChart({ data, currency = 'UAH' }) {
  const [hover, setHover] = useState(null);
  const total = data.reduce((s, i) => s + Number(i.total), 0);
  if (!total) return <div className="p-6 text-center text-sm text-mute">Немає витрат у цьому місяці</div>;

  const R = 54;
  const C = 2 * Math.PI * R;

  const top = data.slice(0, 6).map((d) => ({ category: d.category, total: Number(d.total) }));
  const rest = data.slice(6).reduce((s, i) => s + Number(i.total), 0);
  const parts = rest ? [...top, { category: 'Інше', total: rest }] : top;

  let offset = 0;
  const segments = parts.map((item, i) => {
    const len = (item.total / total) * C;
    const seg = { ...item, i, len, offset };
    offset += len;
    return seg;
  });
  const focus = hover !== null ? parts[hover] : null;

  return (
    <div className="flex flex-col items-center gap-8 sm:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full" role="img" aria-label="Витрати за категоріями">
          <circle r={R} cx="70" cy="70" fill="none" stroke="var(--c-line)" strokeWidth="16" />
          {segments.map((s) => {
            const visible = Math.max(0, s.len - 2.5);
            return (
              <motion.circle
                key={s.category} r={R} cx="70" cy="70" fill="none"
                stroke={COLORS[s.i % COLORS.length]} strokeLinecap="round"
                strokeWidth={hover === s.i ? 19 : 16}
                strokeDashoffset={-s.offset} transform="rotate(-90 70 70)"
                initial={{ strokeDasharray: `0 ${C}` }}
                animate={{ strokeDasharray: `${visible} ${C - visible}`, opacity: hover === null || hover === s.i ? 1 : 0.3 }}
                transition={{ duration: 0.9, delay: s.i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setHover(s.i)} onMouseLeave={() => setHover(null)}
                style={{ cursor: 'pointer' }}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="line-clamp-1 text-xs font-semibold text-mute">{focus ? focus.category : 'Разом'}</span>
          <span className="text-lg font-extrabold tabular tracking-tight">
            {new Intl.NumberFormat('uk-UA', { notation: 'compact', maximumFractionDigits: 1 }).format(focus ? focus.total : total)}
          </span>
        </div>
      </div>

      <ul className="w-full flex-1 space-y-1">
        {parts.map((item, i) => (
          <li key={item.category} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
            className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${hover === i ? 'bg-soft' : ''}`}>
            <span className="flex min-w-0 items-center gap-3">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
              <span className="truncate font-medium">{item.category}</span>
            </span>
            <span className="ml-3 shrink-0 text-right">
              <span className="font-bold tabular">{Math.round((item.total / total) * 100)}%</span>
              <span className="ml-2 hidden font-mono text-xs text-mute md:inline">{formatMoney(item.total, currency, 0)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
