import { useState } from 'react';
import { motion } from 'framer-motion';
import { formatMoney, monthLabel } from '../lib/format';

function niceStep(raw) {
  const pow = 10 ** Math.floor(Math.log10(raw || 1));
  const n = raw / pow;
  const k = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return k * pow;
}

const W = 640, H = 260;
const PAD = { l: 46, r: 8, t: 14, b: 32 };

export default function BarChart({ data, currency = 'UAH' }) {
  const [hover, setHover] = useState(null);
  const rows = data.map((s) => ({ ym: s.ym, income: Number(s.income), expense: Number(s.expense) }));

  const max = Math.max(1, ...rows.flatMap((s) => [s.income, s.expense]));
  const step = niceStep(max / 4);
  const top = step * 4;
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const gw = iw / Math.max(rows.length, 1);
  const bw = Math.min(18, gw / 3.2);
  const base = PAD.t + ih;
  const y = (v) => base - (v / top) * ih;
  const label = (v) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : v);

  const active = hover !== null ? rows[hover] : null;
  const activeX = hover !== null ? PAD.l + gw * hover + gw / 2 : 0;
  const activeTop = active ? y(Math.max(active.income, active.expense)) : 0;

  return (
    <div className="w-full">
      <div className="mb-3 flex justify-end gap-4 text-xs font-semibold text-mute">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-gain" /> Доходи</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-gradient-to-b from-orange-400 to-red-500" /> Витрати</span>
      </div>

      <div className="relative" onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Доходи та витрати за останні місяці">
          <defs>
            <linearGradient id="bc-exp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fb923c" /><stop offset="1" stopColor="#ea580c" /></linearGradient>
            <linearGradient id="bc-inc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34d399" /><stop offset="1" stopColor="#10b981" /></linearGradient>
          </defs>

          {[0, 1, 2, 3, 4].map((i) => {
            const val = i * step;
            return (
              <g key={i}>
                <line x1={PAD.l} x2={W - PAD.r} y1={y(val)} y2={y(val)} stroke="#eef0f2" strokeWidth="1" strokeDasharray={i === 0 ? '0' : '3 5'} />
                <text x={PAD.l - 10} y={y(val) + 4} textAnchor="end" fontSize="11" fill="#9ca3af" fontFamily="JetBrains Mono, monospace">{label(val)}</text>
              </g>
            );
          })}

          {rows.map((s, i) => {
            const cx = PAD.l + gw * i + gw / 2;
            const hi = (s.income / top) * ih;
            const he = (s.expense / top) * ih;
            const on = hover === i;
            return (
              <g key={s.ym}>
                <rect x={cx - gw / 2 + 4} y={PAD.t - 4} width={gw - 8} height={ih + 8} rx="14" fill="#fff7ed" opacity={on ? 1 : 0} style={{ transition: 'opacity .15s' }} />
                <motion.rect x={cx - bw - 2} width={bw} rx={bw / 2.4} fill="url(#bc-inc)"
                  initial={{ height: 0, y: base }} animate={{ height: hi, y: base - hi }}
                  transition={{ delay: 0.1 + i * 0.07, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
                <motion.rect x={cx + 2} width={bw} rx={bw / 2.4} fill="url(#bc-exp)"
                  initial={{ height: 0, y: base }} animate={{ height: he, y: base - he }}
                  transition={{ delay: 0.18 + i * 0.07, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
                <text x={cx} y={H - 10} textAnchor="middle" fontSize="12" fontWeight={on ? 700 : 500} fill={on ? '#ea580c' : '#9ca3af'}>{monthLabel(s.ym)}</text>
                <rect x={cx - gw / 2} y={0} width={gw} height={H} fill="transparent"
                  onMouseEnter={() => setHover(i)} onMouseMove={() => setHover(i)} onTouchStart={() => setHover(i)} />
              </g>
            );
          })}
        </svg>

        {active && (
          <div
            className="pointer-events-none absolute z-10 w-max -translate-x-1/2 -translate-y-full rounded-2xl bg-ink px-4 py-3 text-white shadow-pop"
            style={{ left: `${Math.min(86, Math.max(14, (activeX / W) * 100))}%`, top: `${(Math.max(activeTop - 10, 56) / H) * 100}%` }}
          >
            <div className="mb-1.5 text-xs font-semibold text-white/60">{monthLabel(active.ym, { month: 'long', year: 'numeric' })}</div>
            <div className="flex items-center justify-between gap-6 text-sm font-bold tabular">
              <span className="flex items-center gap-1.5 font-semibold text-white/80"><span className="h-2 w-2 rounded-full bg-gain" /> Дохід</span>
              {formatMoney(active.income, currency, 0)}
            </div>
            <div className="mt-1 flex items-center justify-between gap-6 text-sm font-bold tabular">
              <span className="flex items-center gap-1.5 font-semibold text-white/80"><span className="h-2 w-2 rounded-full bg-orange-400" /> Витрати</span>
              {formatMoney(active.expense, currency, 0)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
