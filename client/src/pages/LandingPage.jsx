import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowRightLeft, Check, Download, Mail, Menu, Moon, PieChart,
  ShoppingCart, Sun, Tag, Target, Wallet, X,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { LogoMark } from '../ui/Logo';
import { useTheme } from '../lib/theme';
import './landing.css';

const LINKS = [
  { href: '#top', label: 'Головна' },
  { href: '#features', label: 'Можливості' },
  { href: '#pricing', label: 'Тарифи' },
];

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* Лічильник: рахує від нуля, коли з’являється у viewport (delay — пауза в секундах) */
function CountUp({ to, decimals = 0, prefix = '', suffix = '', delay = 0, duration = 1600, small = false }) {
  const ref = useRef(null);
  const [v, setV] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) { setV(to); return undefined; }
    let raf = 0;
    let timer = 0;
    const run = () => {
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / duration);
        setV(to * (1 - (1 - p) ** 4));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timer = setTimeout(run, delay * 1000);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [to, delay, duration]);

  const [int, dec] = v.toFixed(decimals).split('.');
  const head = Number(int).toLocaleString('uk-UA');
  return (
    <span ref={ref} className="num">
      {prefix}{head}
      {small ? <small>{dec ? `,${dec}` : ''}{suffix}</small> : `${dec ? `,${dec}` : ''}${suffix}`}
    </span>
  );
}

function ThemeToggle({ theme, onToggle }) {
  const dark = theme === 'dark';
  return (
    <button type="button" className="lp-icon-btn" onClick={onToggle} aria-pressed={dark}
      aria-label={dark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему'}>
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

function Brand() {
  return (
    <span className="lp-logo">
      <LogoMark size={34} />
      <span className="lp-logo__word">FinTrack</span>
    </span>
  );
}

function Header({ theme, onToggle }) {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const home = isAdmin ? '/admin' : '/app';

  return (
    <header className="lp-header">
      <div className="lp-wrap lp-header__row">
        <a href="#top" aria-label="FinTrack, на початок"><Brand /></a>

        <nav className="lp-nav" aria-label="Розділи сторінки">
          {LINKS.map((l, i) => (
            <a key={l.href} href={l.href} aria-current={i === 0 ? 'true' : undefined}>{l.label}</a>
          ))}
        </nav>

        <div className="lp-actions">
          <ThemeToggle theme={theme} onToggle={onToggle} />
          {user ? (
            <>
              <button type="button" onClick={logout} className="lp-btn lp-btn--ghost">Вийти</button>
              <Link to={home} className="lp-btn lp-btn--primary">Відкрити застосунок</Link>
            </>
          ) : (
            <>
              <Link to="/login" className="lp-btn lp-btn--ghost">Увійти</Link>
              <Link to="/register" className="lp-btn lp-btn--primary">Почати</Link>
            </>
          )}
        </div>

        <div className="lp-header__mobile">
          <ThemeToggle theme={theme} onToggle={onToggle} />
          <button type="button" className="lp-icon-btn" onClick={() => setOpen(true)} aria-label="Відкрити меню">
            <Menu size={20} />
          </button>
        </div>
      </div>

      {open && (
        <div className="lp-sheet" role="dialog" aria-modal="true" aria-label="Меню">
          <div className="lp-sheet__top">
            <Brand />
            <button type="button" className="lp-icon-btn" onClick={() => setOpen(false)} aria-label="Закрити меню">
              <X size={20} />
            </button>
          </div>
          <nav aria-label="Розділи сторінки">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
            ))}
          </nav>
          <div className="lp-sheet__cta">
            {user ? (
              <>
                <Link to={home} className="lp-btn lp-btn--primary lp-btn--lg">Відкрити застосунок</Link>
                <button type="button" onClick={logout} className="lp-btn lp-btn--ghost lp-btn--lg">Вийти</button>
              </>
            ) : (
              <>
                <Link to="/register" className="lp-btn lp-btn--primary lp-btn--lg">Почати безкоштовно</Link>
                <Link to="/login" className="lp-btn lp-btn--ghost lp-btn--lg">Увійти</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

/* Фон героя: розмиті кола, що пливуть, міняють колір і мерехтять */
function Backdrop() {
  return (
    <div className="lp-backdrop" aria-hidden="true">
      <span className="lp-blob lp-blob--1" />
      <span className="lp-blob lp-blob--2" />
      <span className="lp-blob lp-blob--3" />
      <span className="lp-blob lp-blob--4" />
    </div>
  );
}

/* Деталі банківської картки */
function Chip() {
  return (
    <svg className="lp-chip" viewBox="0 0 48 36" aria-hidden="true">
      <defs>
        <linearGradient id="lp-chip-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dc9b" /><stop offset="0.55" stopColor="#d9a94f" /><stop offset="1" stopColor="#f3d489" />
        </linearGradient>
      </defs>
      <rect width="48" height="36" rx="7" fill="url(#lp-chip-g)" />
      <g fill="none" stroke="#8a6420" strokeOpacity="0.55" strokeWidth="1.2">
        <path d="M0 12h14c3 0 4 2 4 6s-1 6-4 6H0M48 12H34c-3 0-4 2-4 6s1 6 4 6h14M18 0v36M30 0v36" />
        <rect x="18" y="12" width="12" height="12" rx="3" />
      </g>
    </svg>
  );
}

function Contactless() {
  return (
    <svg className="lp-nfc" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M7 6.5a8 8 0 0 1 0 11M11 4a12 12 0 0 1 0 16M15 1.5a16 16 0 0 1 0 21" transform="translate(2 0)" />
    </svg>
  );
}

const FEED = [
  { name: 'Зарплата', meta: 'Сьогодні', amount: '+42 000 ₴', gain: true, icon: Wallet },
  { name: 'Сільпо', meta: 'Продукти', amount: '−612 ₴', icon: ShoppingCart },
  { name: 'Підписки', meta: 'Netflix, Spotify', amount: '−420 ₴', icon: Tag },
];

const AREA = 'M0 52 C14 48 20 30 36 34 S58 54 74 40 S100 12 118 22 S140 36 156 20 S178 6 200 10';

/* Композиція героя: колода карток + операція + графік витрат. Нахил слідує за курсором */
function CardStage() {
  const ref = useRef(null);

  const move = (e) => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const leave = () => {
    ref.current?.style.setProperty('--px', '0');
    ref.current?.style.setProperty('--py', '0');
  };

  return (
    <div ref={ref} className="lp-stage" onPointerMove={move} onPointerLeave={leave}
      role="img" aria-label="Картки FinTrack, остання операція та графік витрат">
      <div className="lp-slot lp-slot--back"><div className="lp-tilt">
        <div className="lp-card lp-card--back">
          <div className="lp-card__row">
            <span className="lp-card__brand"><LogoMark size={22} />Накопичувальна</span>
            <span className="lp-card__tag">UAH</span>
          </div>
        </div>
      </div></div>

      <div className="lp-slot lp-slot--mid"><div className="lp-tilt">
        <div className="lp-card lp-card--mid">
          <div className="lp-card__row">
            <span className="lp-card__brand"><LogoMark size={22} />Кредитка</span>
            <span className="lp-card__tag">Ліміт 30 000 ₴</span>
          </div>
        </div>
      </div></div>

      <div className="lp-slot lp-slot--front"><div className="lp-tilt">
        <div className="lp-card lp-card--front">
          <div className="lp-card__row">
            <div className="lp-card__pair"><Chip /><Contactless /></div>
            <span className="lp-visa">VISA</span>
          </div>
          <div>
            <div className="lp-card__label">Загальний баланс</div>
            <div className="lp-card__sum num"><CountUp to={124680.42} decimals={2} suffix=" ₴" small delay={0.9} duration={2400} /></div>
          </div>
          <div className="lp-card__pan num">4441 &nbsp;5512 &nbsp;0098 &nbsp;9286</div>
          <div className="lp-card__foot">
            <div className="lp-card__who">
              <b>OLEKSANDR KOVAL</b>
              Власник
            </div>
            <div className="lp-card__who">
              <b className="num">08/32</b>
              Діє до
            </div>
          </div>
        </div>
      </div></div>

      <div className="lp-slot lp-slot--feed"><div className="lp-tilt">
        <div className="lp-feed">
          {FEED.map((f, i) => (
            <div key={f.name} className="lp-glass lp-toast" style={{ '--fd': `${1.3 + i * 0.55}s` }}>
              <span className={`lp-toast__ico ${f.gain ? 'is-gain' : ''}`}><f.icon /></span>
              <div><b>{f.name}</b><span>{f.meta}</span></div>
              <div className={`lp-toast__amt num ${f.gain ? 'is-gain' : ''}`}>{f.amount}</div>
            </div>
          ))}
        </div>
      </div></div>

      <div className="lp-slot lp-slot--spend"><div className="lp-tilt">
        <div className="lp-glass lp-spend">
          <div className="lp-spend__head">
            <span>Витрати за місяць</span>
            <i className="lp-spend__delta num" style={{ fontStyle: 'normal' }}>−8%</i>
          </div>
          <b className="lp-spend__sum num"><CountUp to={14920} suffix=" ₴" delay={1.7} duration={2200} /></b>
          <svg viewBox="0 0 200 60" aria-hidden="true">
            <defs>
              <linearGradient id="lp-area-g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ff6a33" stopOpacity="0.5" />
                <stop offset="1" stopColor="#ff6a33" stopOpacity="0" />
              </linearGradient>
              <filter id="lp-glow" x="-10%" y="-40%" width="120%" height="180%">
                <feGaussianBlur stdDeviation="2.2" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <path className="lp-spend__area" d={`${AREA} L200 60 L0 60 Z`} fill="url(#lp-area-g)" />
            <path className="lp-spend__line" d={AREA} pathLength="1" fill="none" stroke="#ff6a33" strokeWidth="2.2"
              strokeLinecap="round" filter="url(#lp-glow)" />
          </svg>
        </div>
      </div></div>
    </div>
  );
}

function Hero() {
  const { user, isAdmin, logout } = useAuth();
  const home = isAdmin ? '/admin' : '/app';

  return (
    <section id="top" className="lp-hero">
      <Backdrop />
      <div className="lp-wrap lp-hero__grid">
        <div>
          <h1 className="lp-h1">Куди йдуть гроші — видно одразу</h1>
          <p className="lp-lead">
            Рахунки, бюджети й цілі в одному застосунку. Додайте операцію — баланс і ліміти оновляться самі.
          </p>
          <div className="lp-hero__cta">
            <Link to={user ? home : '/register'} className="lp-btn lp-btn--primary lp-btn--lg">
              {user ? 'Відкрити застосунок' : 'Почати безкоштовно'}
            </Link>
            {user
              ? <button type="button" onClick={logout} className="lp-btn lp-btn--ghost lp-btn--lg">Вийти</button>
              : <Link to="/login" className="lp-btn lp-btn--ghost lp-btn--lg">Увійти</Link>}
          </div>
          {!user && <p className="lp-hero__note">Без картки. Реєстрація займає хвилину.</p>}
        </div>
        <CardStage />
      </div>
    </section>
  );
}

function Stats() {
  const items = [
    { node: <CountUp to={2463.48} decimals={2} prefix="₴ " />, label: 'у середньому відкладає користувач за місяць' },
    { node: <CountUp to={524} suffix=" тис." />, label: 'операцій уже внесено в сервіс' },
    { node: <CountUp to={3} suffix="+" />, label: 'валюти для рахунків: UAH, USD, EUR' },
  ];
  return (
    <section className="lp-stats">
      <div className="lp-wrap lp-stats__row">
        {items.map((s) => (
          <div key={s.label} className="lp-stats__item">
            <div className="lp-stats__n">{s.node}</div>
            <p className="lp-stats__t">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: Wallet, title: 'Рахунки та баланс', text: 'Картки, готівка, накопичення й кредитки. Баланс оновлюється після кожної операції.' },
  { icon: ArrowRightLeft, title: 'Перекази між рахунками', text: 'Гроші переходять між вашими рахунками цілком або не переходять взагалі.' },
  { icon: PieChart, title: 'Бюджети з лімітами', text: 'Задайте ліміт на продукти чи розваги й бачте, скільки ще можна витратити.' },
  { icon: Target, title: 'Цілі накопичень', text: 'Відкладайте на ноутбук чи відпустку: прогрес і дедлайн завжди перед очима.' },
  { icon: Tag, title: 'Теги й категорії', text: 'Позначайте операції тегами, щоб знаходити їх за секунду.' },
  { icon: Download, title: 'Експорт у CSV', text: 'Вивантажте операції з фільтрами й відкрийте в Excel чи Google Таблицях.' },
];

function Features() {
  return (
    <section id="features" className="lp-feat">
      <div className="lp-wrap">
        <div className="lp-feat__head">
          <h2 className="lp-h2">Усе для ваших грошей</h2>
          <p className="lp-sub">Без складних таблиць: додали операцію — побачили, куди йдуть гроші.</p>
        </div>
        <div className="lp-feat__grid">
          {FEATURES.map((f) => (
            <article key={f.title} className="lp-feat__item">
              <span className="lp-feat__ico"><f.icon size={20} /></span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Showcase() {
  const rows = [
    { name: 'Продукти', spent: 7480, limit: 9000 },
    { name: 'Розваги', spent: 2910, limit: 2500 },
    { name: 'Транспорт', spent: 640, limit: 1200 },
  ];
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="lp-show">
      <div className="lp-wrap">
        <div ref={ref} className="lp-show__panel">
          <Backdrop />
          <div>
            <h2 className="lp-h2">Бюджет помічає перевитрату першим</h2>
            <p className="lp-sub">Шкала стає червоною, щойно ліміт перевищено, — ще до кінця місяця.</p>
            <Link to="/register" className="lp-btn lp-btn--invert">Спробувати</Link>
          </div>
          <div className="lp-show__rows">
            <div className={`lp-alert ${seen ? 'is-on' : ''}`} role="status">
              <span className="lp-alert__dot" />Розваги: ліміт перевищено на 410 ₴
            </div>
            {rows.map((r, i) => {
              const pct = Math.min(100, Math.round((r.spent / r.limit) * 100));
              const over = r.spent > r.limit;
              return (
                <div key={r.name}>
                  <div className="lp-bar__top">
                    {r.name}
                    <span className={`num ${over ? 'over' : ''}`}>{r.spent.toLocaleString('uk-UA')} / {r.limit.toLocaleString('uk-UA')} ₴</span>
                  </div>
                  <div className="lp-bar__track">
                    <div className={`lp-bar__fill ${over ? 'over' : ''}`}
                      style={{ width: seen ? `${pct}%` : 0, transitionDelay: `${0.15 + i * 0.12}s` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}


/* ── Аналітика: графік, по якому сам рухається маркер і показує місяці ── */
const MONTHS = [
  { m: 'Липень', s: 'Лип', v: 16200 },
  { m: 'Серпень', s: 'Сер', v: 19800 },
  { m: 'Вересень', s: 'Вер', v: 17300 },
  { m: 'Жовтень', s: 'Жов', v: 21400 },
  { m: 'Листопад', s: 'Лис', v: 18900 },
  { m: 'Грудень', s: 'Гру', v: 14920 },
];
const CW = 640;
const CH = 280;
const PAD = { x: 34, top: 36, bottom: 16 };
const CMAX = 26000;
const px = (i) => PAD.x + (i * (CW - PAD.x * 2)) / (MONTHS.length - 1);
const py = (v) => PAD.top + (1 - v / CMAX) * (CH - PAD.top - PAD.bottom);

/* Плавна крива через точки (Catmull-Rom → Безьє) */
function smoothPath(pts) {
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6} ${p2.x} ${p2.y}`;
  }
  return d;
}

function useTween(target, ms = 700) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (prefersReducedMotion()) { setV(target); from.current = target; return undefined; }
    const a = from.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      const cur = a + (target - a) * (1 - (1 - p) ** 3);
      from.current = cur;
      setV(cur);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

function Analytics() {
  const [active, setActive] = useState(MONTHS.length - 1);
  const [paused, setPaused] = useState(false);
  const [running, setRunning] = useState(false);
  const wrap = useRef(null);
  const plot = useRef(null);

  const pts = MONTHS.map((d, i) => ({ x: px(i), y: py(d.v) }));
  const line = smoothPath(pts);
  const area = `${line} L${pts[pts.length - 1].x} ${CH} L${pts[0].x} ${CH} Z`;
  const cur = MONTHS[active];
  const prev = MONTHS[active - 1];
  const delta = prev ? Math.round(((cur.v - prev.v) / prev.v) * 100) : null;
  const shown = useTween(cur.v);
  const total = MONTHS.reduce((s, d) => s + d.v, 0);
  const avg = Math.round(total / MONTHS.length);

  /* автопрогін запускається, коли блок з'явився на екрані */
  useEffect(() => {
    const el = wrap.current;
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setActive(0); setRunning(true); io.disconnect(); }
    }, { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running || paused) return undefined;
    const id = setInterval(() => setActive((i) => (i + 1) % MONTHS.length), 2400);
    return () => clearInterval(id);
  }, [running, paused]);

  const onMove = (e) => {
    const r = plot.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const x = ratio * CW;
    let best = 0;
    pts.forEach((p, i) => { if (Math.abs(p.x - x) < Math.abs(pts[best].x - x)) best = i; });
    setPaused(true);
    setActive(best);
  };

  const tx = active === 0 ? '-12%' : active === MONTHS.length - 1 ? '-88%' : '-50%';

  return (
    <section id="analytics" className="lp-an">
      <div ref={wrap} className={`lp-wrap lp-an__grid ${running ? 'is-seen' : ''}`}>
        <div>
          <h2 className="lp-h2">Півроку витрат на одному графіку</h2>
          <p className="lp-sub">Наведіть на місяць і побачите, скільки пішло. Без експорту й зайвих таблиць.</p>
          <dl className="lp-facts">
            <div><dt>Витрати за півроку</dt><dd className="num">{total.toLocaleString('uk-UA')} ₴</dd></div>
            <div><dt>У середньому за місяць</dt><dd className="num">{avg.toLocaleString('uk-UA')} ₴</dd></div>
            <div><dt>Найдорожчий місяць</dt><dd>Жовтень</dd></div>
          </dl>
        </div>

        <div className="lp-glass lp-chart">
          <div className="lp-chart__head">
            <div>
              <span className="lp-chart__label">{cur.m}</span>
              <b className="lp-chart__sum num">{Math.round(shown).toLocaleString('uk-UA')} ₴</b>
            </div>
            {delta !== null && (
              <span className={`lp-chart__delta num ${delta <= 0 ? 'is-good' : 'is-bad'}`}>
                {delta > 0 ? '+' : '−'}{Math.abs(delta)}% до {prev.m.toLowerCase()}
              </span>
            )}
          </div>

          <div ref={plot} className="lp-plot" onPointerMove={onMove} onPointerLeave={() => setPaused(false)}>
            <svg viewBox={`0 0 ${CW} ${CH}`} aria-hidden="true">
              <defs>
                <linearGradient id="lp-an-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ff6a33" stopOpacity="0.45" />
                  <stop offset="1" stopColor="#ff6a33" stopOpacity="0" />
                </linearGradient>
                <filter id="lp-an-glow" x="-10%" y="-30%" width="120%" height="160%">
                  <feGaussianBlur stdDeviation="4" result="b" />
                  <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              {[0.25, 0.5, 0.75].map((g) => (
                <line key={g} x1="0" x2={CW} y1={CH * g} y2={CH * g} stroke="currentColor" strokeOpacity="0.09" strokeDasharray="3 6" />
              ))}
              <path d={area} fill="url(#lp-an-area)" className="lp-an__area" />
              <path d={line} pathLength="1" fill="none" stroke="#ff6a33" strokeWidth="3" strokeLinecap="round" filter="url(#lp-an-glow)" className="lp-an__line" />
              {pts.map((p, i) => (
                <circle key={MONTHS[i].s} cx={p.x} cy={p.y} r={i === active ? 0 : 3.5} fill="#ff6a33" opacity="0.7" />
              ))}
            </svg>

            <span className="lp-guide" style={{ left: `${(pts[active].x / CW) * 100}%` }} />
            <span className="lp-dot" style={{ left: `${(pts[active].x / CW) * 100}%`, top: `${(pts[active].y / CH) * 100}%` }} />
            <div className="lp-tip" style={{ left: `${(pts[active].x / CW) * 100}%`, top: `${(pts[active].y / CH) * 100}%`, '--tx': tx }}>
              <b className="num">{cur.v.toLocaleString('uk-UA')} ₴</b>
              <span>{cur.m}</span>
            </div>
          </div>

          <div className="lp-months" role="group" aria-label="Місяці">
            {MONTHS.map((d, i) => (
              <button key={d.s} type="button" aria-pressed={i === active}
                onClick={() => { setPaused(true); setActive(i); }}
                onBlur={() => setPaused(false)}
                className={i === active ? 'is-on' : ''}>{d.s}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const REVIEWS = [
  { name: 'Марія К.', role: 'Дизайнерка-фрилансерка', text: 'Раніше гроші зникали десь між проєктами. Тепер бачу, скільки пішло на податки, а скільки можна відкласти.', stat: '64 000 ₴', statText: 'відкладено за 4 місяці', big: true },
  { name: 'Андрій Л.', role: 'Студент', text: 'Поставив ліміт на розваги, і застосунок сам показав, що я вже в червоному.', stat: '−22%', statText: 'витрат на розваги' },
  { name: 'Олена й Петро', role: 'Сім’я', text: 'Спільна ціль на відпустку: кожен докидає зі своєї картки, і видно, скільки лишилось.', stat: '40%', statText: 'цілі «Карпати» зібрано' },
];

function Reviews() {
  return (
    <section className="lp-rev">
      <div className="lp-wrap">
        <h2 className="lp-h2">Що кажуть ті, хто вже веде облік</h2>
        <div className="lp-rev__grid">
          {REVIEWS.map((r) => (
            <figure key={r.name} className={`lp-quote ${r.big ? 'lp-quote--big' : ''}`}>
              <blockquote>{r.text}</blockquote>
              <div className="lp-quote__stat">
                <b className="num">{r.stat}</b>
                <span>{r.statText}</span>
              </div>
              <figcaption>
                <span className="lp-avatar" aria-hidden="true">{r.name[0]}</span>
                <span><b>{r.name}</b>{r.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

const TICKS = [
  { t: 'Зарплата', a: '+42 000 ₴', g: true }, { t: 'Кава', a: '−85 ₴' }, { t: 'Метро', a: '−8 ₴' },
  { t: 'Фріланс', a: '+6 700 ₴', g: true }, { t: 'Сільпо', a: '−612 ₴' }, { t: 'Netflix', a: '−420 ₴' },
  { t: 'Аптека', a: '−1 450 ₴' }, { t: 'Подарунок', a: '+2 000 ₴', g: true },
];

function Ticker() {
  return (
    <div className="lp-ticker" aria-hidden="true">
      <div className="lp-ticker__track">
        {[...TICKS, ...TICKS].map((x, i) => (
          <span key={i} className="lp-tick">{x.t}<b className={`num ${x.g ? 'is-gain' : ''}`}>{x.a}</b></span>
        ))}
      </div>
    </div>
  );
}

const PLANS = [
  { name: 'Старт', price: 0, text: 'Для знайомства з сервісом', items: ['До 3 рахунків', 'Операції без обмежень', 'Бюджети та цілі', 'Експорт у CSV'] },
  { name: 'Pro', price: 149, hot: true, text: 'Для тих, хто веде фінанси щодня', items: ['Необмежена кількість рахунків', 'Теги та власні категорії', 'Розширена статистика', 'Пріоритетна підтримка'] },
  { name: 'Сім’я', price: 249, text: 'Спільні фінанси для всієї родини', items: ['До 5 профілів', 'Спільні бюджети й цілі', 'Усе з тарифу Pro', 'Окремі ролі доступу'] },
];

function Pricing() {
  return (
    <section id="pricing" className="lp-price">
      <div className="lp-wrap">
        <h2 className="lp-h2">Тарифи без дрібного шрифту</h2>
        <div className="lp-price__grid">
          {PLANS.map((p) => (
            <article key={p.name} className={`lp-plan ${p.hot ? 'lp-plan--hot' : ''}`}>
              <h3>{p.name}</h3>
              <p className="lp-plan__text">{p.text}</p>
              <div className="lp-plan__price num">{p.price}<small>₴{p.price ? ' / міс' : ''}</small></div>
              <ul>
                {p.items.map((it) => (
                  <li key={it}><Check size={16} strokeWidth={3} />{it}</li>
                ))}
              </ul>
              <Link to="/register" className="lp-btn lp-btn--primary">Обрати {p.name}</Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  const { user, isAdmin } = useAuth();
  const to = user ? (isAdmin ? '/admin' : '/app') : '/register';
  return (
    <section className="lp-cta">
      <div className="lp-wrap">
        <div className="lp-cta__panel">
          <Backdrop />
          <h2 className="lp-h2">Почніть з першої операції</h2>
          <p className="lp-sub">Додайте рахунок, внесіть витрату — і побачите, куди йдуть гроші.</p>
          <div className="lp-cta__btns">
            <Link to={to} className="lp-btn lp-btn--primary lp-btn--lg">{user ? 'Відкрити застосунок' : 'Створити акаунт'}</Link>
            {!user && <Link to="/login" className="lp-btn lp-btn--ghost lp-btn--lg">Я вже з вами</Link>}
          </div>
          <Ticker />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap">
        <div className="lp-footer__grid">
          <div>
            <Brand />
            <p className="lp-footer__about">Сервіс обліку особистих фінансів: рахунки, операції, бюджети та цілі.</p>
          </div>
          <div>
            <h4>Продукт</h4>
            <ul>
              <li><a href="#features">Можливості</a></li>
              <li><a href="#pricing">Тарифи</a></li>
              <li><Link to="/register">Реєстрація</Link></li>
            </ul>
          </div>
          <div>
            <h4>Акаунт</h4>
            <ul>
              <li><Link to="/login">Увійти</Link></li>
              <li><Link to="/app">Мій кабінет</Link></li>
            </ul>
          </div>
          <div>
            <h4>Контакти</h4>
            <a href="mailto:hello@fintrack.app" className="lp-footer__mail"><Mail size={16} /> hello@fintrack.app</a>
          </div>
        </div>
        <div className="lp-footer__bottom">
          <span>© {new Date().getFullYear()} FinTrack. Курсовий проєкт.</span>
          <span>React, Tailwind CSS, Express, PostgreSQL</span>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  const [theme, toggle] = useTheme();
  useEffect(() => {
    document.body.style.background = theme === 'dark' ? '#0e0806' : '#fcf7f2';
    return () => { document.body.style.background = ''; };
  }, [theme]);
  return (
    <div className="lp" data-theme={theme}>
      <Header theme={theme} onToggle={toggle} />
      <main>
        <Hero />
        <Stats />
        <Features />
        <Analytics />
        <Showcase />
        <Reviews />
        <Pricing />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}
