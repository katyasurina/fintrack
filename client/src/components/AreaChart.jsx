import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { formatMoney, monthLabel } from '../lib/format';

/* «Світлова ріка»: згладжена area-діаграма доходів і витрат зі світінням, мітка йде за курсором. */

const MAX_W = 720;

function niceStep(raw) {
  const pow = 10 ** Math.floor(Math.log10(raw || 1));
  const n = raw / pow;
  const k = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return k * pow;
}

/** Монотонна кубічна інтерполяція: крива не «провалюється» нижче нуля між точками. */
function smoothPath(pts) {
  const n = pts.length;
  if (n === 0) return '';
  if (n === 1) return `M${pts[0].x} ${pts[0].y}`;
  const dx = [];
  const ms = [];
  for (let i = 0; i < n - 1; i += 1) {
    dx[i] = pts[i + 1].x - pts[i].x;
    ms[i] = (pts[i + 1].y - pts[i].y) / dx[i];
  }
  const t = new Array(n);
  t[0] = ms[0];
  t[n - 1] = ms[n - 2];
  for (let i = 1; i < n - 1; i += 1) t[i] = ms[i - 1] * ms[i] <= 0 ? 0 : (ms[i - 1] + ms[i]) / 2;
  for (let i = 0; i < n - 1; i += 1) {
    if (ms[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / ms[i];
    const b = t[i + 1] / ms[i];
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      t[i] = tau * a * ms[i];
      t[i + 1] = tau * b * ms[i];
    }
  }
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const h = dx[i] / 3;
    d += ` C${(pts[i].x + h).toFixed(1)} ${(pts[i].y + t[i] * h).toFixed(1)} ${(pts[i + 1].x - h).toFixed(1)} ${(pts[i + 1].y - t[i + 1] * h).toFixed(1)} ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
  }
  return d;
}

export default function AreaChart({ data, currency = 'UAH' }) {
  const uid = useId().replace(/:/g, '');
  const wrap = useRef(null);
  const [range, setRange] = useState(6);
  const [show, setShow] = useState({ income: true, expense: true });
  const [hover, setHover] = useState(null);
  const [width, setWidth] = useState(MAX_W);

  // Малюємо в реальних пікселях контейнера, щоб на телефоні підписи не стискались
  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const measure = () => setWidth(Math.round(Math.min(MAX_W, Math.max(280, el.clientWidth || MAX_W))));
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const W = width;
  const compact = W < 520;
  const H = compact ? 230 : 250;
  const PAD = compact ? { l: 38, r: 12, t: 22, b: 32 } : { l: 52, r: 18, t: 26, b: 36 };

  const rows = useMemo(
    () => data.slice(-range).map((s) => ({ ym: s.ym, income: Number(s.income), expense: Number(s.expense) })),
    [data, range],
  );

  const visible = rows.flatMap((r) => [show.income ? r.income : 0, show.expense ? r.expense : 0]);
  const max = Math.max(1, ...visible);
  const step = niceStep(max / 4);
  const top = step * 4;
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const base = PAD.t + ih;
  const n = rows.length;
  const x = (i) => PAD.l + (n > 1 ? (iw * i) / (n - 1) : iw / 2);
  const y = (v) => base - (v / top) * ih;
  const tick = (v) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v));

  const incPts = rows.map((r, i) => ({ x: x(i), y: y(r.income) }));
  const expPts = rows.map((r, i) => ({ x: x(i), y: y(r.expense) }));
  const incLine = smoothPath(incPts);
  const expLine = smoothPath(expPts);
  const area = (line, pts) => (pts.length > 1 ? `${line} L${pts[pts.length - 1].x} ${base} L${pts[0].x} ${base} Z` : '');

  const active = hover ?? Math.max(0, n - 1);
  const row = rows[active];
  const lead = show.expense ? expPts[active] : incPts[active];
  // підказку ставимо над найвищою видимою точкою, щоб вона не закривала лінії
  const tipY = Math.min(...[show.income && incPts[active]?.y, show.expense && expPts[active]?.y].filter((v) => typeof v === 'number'));

  const onMove = (e) => {
    const box = wrap.current?.getBoundingClientRect();
    if (!box || n === 0) return;
    const px = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    for (let i = 1; i < n; i += 1) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    setHover(best);
  };

  const toggle = (key) => setShow((s) => {
    const next = { ...s, [key]: !s[key] };
    return next.income || next.expense ? next : s; // хоча б одна лінія лишається
  });

  const keyAnim = `${range}-${show.income}-${show.expense}`;

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs font-semibold text-mute">
          <button type="button" className="legend-btn" aria-pressed={show.income} onClick={() => toggle('income')}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: 'var(--c-inc)', boxShadow: '0 0 8px var(--c-inc)' }} /> Доходи
          </button>
          <button type="button" className="legend-btn" aria-pressed={show.expense} onClick={() => toggle('expense')}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: 'var(--c-exp)', boxShadow: '0 0 8px var(--c-exp)' }} /> Витрати
          </button>
        </div>
        <div className="pill-group" role="group" aria-label="Період">
          {[3, 6].map((r) => (
            <button key={r} type="button" className="pill" aria-pressed={range === r} onClick={() => { setRange(r); setHover(null); }}>
              {r} міс.
            </button>
          ))}
        </div>
      </div>

      <div ref={wrap} className="relative touch-pan-y" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block h-auto w-full overflow-visible" role="img" aria-label="Доходи та витрати за останні місяці">
          <defs>
            <linearGradient id={`${uid}-exp`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--c-exp)', stopOpacity: 0.55 }} />
              <stop offset="0.7" style={{ stopColor: 'var(--c-exp)', stopOpacity: 0.08 }} />
              <stop offset="1" style={{ stopColor: 'var(--c-exp)', stopOpacity: 0 }} />
            </linearGradient>
            <linearGradient id={`${uid}-inc`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: 'var(--c-inc)', stopOpacity: 0.28 }} />
              <stop offset="1" style={{ stopColor: 'var(--c-inc)', stopOpacity: 0 }} />
            </linearGradient>
            <linearGradient id={`${uid}-guide`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f97316" stopOpacity="0" />
              <stop offset="0.6" stopColor="#f97316" stopOpacity="0.55" />
              <stop offset="1" stopColor="#f97316" stopOpacity="0.1" />
            </linearGradient>
            <filter id={`${uid}-blur`} x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="7" /></filter>
          </defs>

          {[0, 1, 2, 3, 4].map((i) => {
            const v = i * step;
            return (
              <g key={i}>
                <line className="ac-grid" x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} strokeDasharray={i === 0 ? '0' : '3 6'} />
                <text className="ac-tick" x={PAD.l - (compact ? 8 : 12)} y={y(v) + 4} textAnchor="end">{tick(v)}</text>
              </g>
            );
          })}

          <g key={keyAnim}>
            {show.income && n > 1 && (
              <g>
                <path className="ac-fade" d={area(incLine, incPts)} fill={`url(#${uid}-inc)`} />
                <path className="ac-line ac-draw ac-glow" pathLength="1" d={incLine} stroke="var(--c-inc)" strokeWidth="5" filter={`url(#${uid}-blur)`} />
                <path className="ac-line ac-draw" pathLength="1" d={incLine} stroke="var(--c-inc)" strokeWidth="2.2" />
              </g>
            )}
            {show.expense && n > 1 && (
              <g>
                <path className="ac-fade" d={area(expLine, expPts)} fill={`url(#${uid}-exp)`} />
                <path className="ac-line ac-draw ac-glow" pathLength="1" d={expLine} stroke="var(--c-exp)" strokeWidth="7" filter={`url(#${uid}-blur)`} />
                <path className="ac-line ac-draw" pathLength="1" d={expLine} stroke="var(--c-exp)" strokeWidth="2.8" />
              </g>
            )}
          </g>

          {rows.map((r, i) => (
            <text key={r.ym} className="ac-month" data-on={i === active} x={x(i)} y={H - 10} textAnchor="middle">{monthLabel(r.ym)}</text>
          ))}

          {row && lead && (
            <g className="ac-marker" style={{ transform: `translateX(${x(active)}px)` }}>
              <line x1="0" x2="0" y1={PAD.t - 6} y2={base} stroke={`url(#${uid}-guide)`} strokeWidth="1.5" strokeDasharray="4 5" />
              {show.income && (
                <circle cx="0" cy={incPts[active].y} r="4.5" fill="var(--c-card)" stroke="var(--c-inc)" strokeWidth="2.2" style={{ transition: 'cy .45s' }} />
              )}
              <g style={{ transform: `translateY(${lead.y}px)`, transition: 'transform .45s cubic-bezier(.22,1,.36,1)' }}>
                <circle className="ac-pulse" cx="0" cy="0" r="7" fill="var(--c-exp)" />
                <circle cx="0" cy="0" r="9" fill="var(--c-exp)" opacity="0.28" />
                <circle cx="0" cy="0" r="5.5" fill="#fff" stroke="var(--c-exp)" strokeWidth="2.6" />
              </g>
            </g>
          )}
        </svg>

        {row && lead && (
          <div
            className="ac-tip pointer-events-none absolute z-10 w-max -translate-x-1/2 -translate-y-full rounded-2xl bg-ink px-4 py-3 text-canvas shadow-pop"
            style={{ left: `${Math.min(compact ? 72 : 84, Math.max(compact ? 28 : 16, (x(active) / W) * 100))}%`, top: `${(Math.max(tipY - 16, 74) / H) * 100}%` }}
          >
            <div className="mb-1.5 text-xs font-semibold opacity-60">{monthLabel(row.ym, { month: 'long', year: 'numeric' })}</div>
            {show.income && (
              <div className="flex items-center justify-between gap-6 text-sm font-bold tabular">
                <span className="flex items-center gap-1.5 font-semibold opacity-80"><span className="h-2 w-2 rounded-full" style={{ background: 'var(--c-inc)' }} /> Дохід</span>
                {formatMoney(row.income, currency, 0)}
              </div>
            )}
            {show.expense && (
              <div className="mt-1 flex items-center justify-between gap-6 text-sm font-bold tabular">
                <span className="flex items-center gap-1.5 font-semibold opacity-80"><span className="h-2 w-2 rounded-full" style={{ background: 'var(--c-exp)' }} /> Витрати</span>
                {formatMoney(row.expense, currency, 0)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
