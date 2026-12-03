import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { formatMoney } from '../lib/format';

/** Порівняння витрат за категоріями: цей місяць проти минулого. */
export default function CompareCard({ current = [], previous = [], currency = 'UAH' }) {
  const map = new Map();
  current.forEach((c) => map.set(c.category, { category: c.category, now: Number(c.total), prev: 0 }));
  previous.forEach((c) => {
    const row = map.get(c.category) ?? { category: c.category, now: 0, prev: 0 };
    row.prev = Number(c.total);
    map.set(c.category, row);
  });
  const rows = [...map.values()].sort((a, b) => Math.max(b.now, b.prev) - Math.max(a.now, a.prev)).slice(0, 6);
  const top = Math.max(1, ...rows.flatMap((r) => [r.now, r.prev]));

  return (
    <section className="card p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold tracking-tight">Порівняння з минулим місяцем</h2>
        <div className="flex items-center gap-4 text-xs font-semibold text-mute">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> Цей місяць</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-faint/60" /> Минулий</span>
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-mute">Поки немає витрат для порівняння</p>
      ) : (
        <div className="space-y-5">
          {rows.map((r, i) => {
            const delta = r.prev > 0 ? Math.round(((r.now - r.prev) / r.prev) * 100) : null;
            const up = r.now >= r.prev;
            return (
              <div key={r.category}>
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="font-bold">{r.category}</span>
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-xs text-mute">{formatMoney(r.now, currency, 0)}</span>
                    {delta === null ? (
                      <span className="chip bg-soft text-brandink">нове</span>
                    ) : (
                      <span className={`chip ${up ? 'bg-soft-red text-red-500' : 'bg-soft-green text-gainink'}`}>
                        {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{Math.abs(delta)}%
                      </span>
                    )}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-soft-gray">
                    <motion.div className="bar-shine h-full rounded-full bg-brand" initial={{ width: 0 }} animate={{ width: `${(r.now / top) * 100}%` }}
                      transition={{ duration: 0.9, delay: 0.15 + i * 0.07, ease: [0.22, 1, 0.36, 1] }} />
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-soft-gray">
                    <motion.div className="h-full rounded-full bg-faint/50" initial={{ width: 0 }} animate={{ width: `${(r.prev / top) * 100}%` }}
                      transition={{ duration: 0.9, delay: 0.25 + i * 0.07, ease: [0.22, 1, 0.36, 1] }} />
                  </div>
                </div>
                <div className="mt-1 text-right font-mono text-[11px] text-faint">минулого: {formatMoney(r.prev, currency, 0)}</div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
