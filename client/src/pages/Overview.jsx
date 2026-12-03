import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Wallet, ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, PiggyBank, CalendarCheck } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import AreaChart from '../components/AreaChart';
import ForecastCard from '../components/ForecastCard';
import InsightsCard from '../components/InsightsCard';
import CompareCard from '../components/CompareCard';
import DonutChart from '../components/DonutChart';
import AddTransactionModal from '../components/AddTransactionModal';
import Money from '../ui/Money';
import { ProgressBar } from '../ui/Progress';
import { Skeleton } from '../ui/Common';
import { firstName, formatMoney, monthLabel, shortDate } from '../lib/format';

const EASE = [0.22, 1, 0.36, 1];
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.12 } } };
const rise = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };

const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return 'Доброї ночі';
  if (h < 12) return 'Доброго ранку';
  if (h < 18) return 'Доброго дня';
  return 'Доброго вечора';
};

const upFirst = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
const pctChange = (now, prev) => (prev > 0 ? Math.round(((now - prev) / prev) * 100) : null);

function Delta({ pct, goodWhenUp = true }) {
  if (pct === null) return <span className="text-xs text-mute">Немає даних для порівняння</span>;
  const up = pct >= 0;
  const good = up === goodWhenUp;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold ${good ? 'text-gain' : 'text-loss'}`}>
      <Icon size={14} />
      {Math.abs(pct)}% <span className="font-medium text-mute">до минулого міс.</span>
    </span>
  );
}

function Kpi({ label, icon: Icon, tone, value, currency, footer }) {
  const tones = { green: 'bg-soft-green text-gainink', red: 'bg-soft-red text-red-500', orange: 'bg-soft text-brandink' };
  return (
    <motion.div variants={rise} className="card card-hover group flex min-w-0 flex-col justify-between gap-4 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="min-w-0 text-sm font-semibold leading-snug text-mute">{label}</span>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${tones[tone]}`}><Icon size={18} /></span>
      </div>
      <div>
        <Money value={value} currency={currency} digits={0} animated className="text-2xl font-extrabold sm:text-[1.7rem]" />
        <div className="mt-1.5">{footer}</div>
      </div>
    </motion.div>
  );
}

export default function Overview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [forecast, setForecast] = useState(null);
  const [insights, setInsights] = useState(null);

  const loadData = () => {
    api(`/summary?month=${month}`)
      .then((d) => { setData(d); setError(''); })
      .catch((e) => setError(e.message));
    // прогноз і підказки не блокують основну сторінку
    api('/forecast').then(setForecast).catch(() => setForecast(null));
    api('/insights').then(setInsights).catch(() => setInsights([]));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  if (!data) {
    return error ? (
      <div className="card p-10 text-center">
        <p className="font-semibold text-loss">{error}</p>
        <button onClick={loadData} className="btn-primary mt-5">Спробувати знову</button>
      </div>
    ) : (
      <div className="space-y-6">
        <Skeleton className="h-72" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  const cur = data.currency;
  const monthName = new Date(`${data.month}-01T00:00:00`).toLocaleString('uk-UA', { month: 'long', year: 'numeric' });
  const incomeDiff = pctChange(data.income, data.prev_income);
  const expenseDiff = pctChange(data.expense, data.prev_expense);
  const saved = data.income - data.expense;
  const savingsPct = data.income > 0 ? Math.round((saved / data.income) * 100) : 0;
  const accountsCount = data.currencies?.find((c) => c.currency === cur)?.n ?? 0;
  const periodNet = data.series.reduce((s, r) => s + Number(r.income) - Number(r.expense), 0);

  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
      {/* Герой */}
      <motion.section variants={rise} className="grain bg-ember relative overflow-hidden rounded-[2rem] px-6 py-8 text-white md:px-10 md:py-9">
        <span aria-hidden className="hero-glow -right-10 top-4 h-72 w-72 bg-orange-300/50" />
        <span aria-hidden className="hero-glow -left-16 bottom-0 h-64 w-64 bg-red-500/35 [animation-delay:-4s]" />
        <div className="relative z-10 flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-white/75 md:text-base">Ось ваші фінанси за {monthName}</p>
            <h1 className="mt-2 text-3xl font-semibold leading-[1.1] tracking-tight md:text-4xl">
              {greeting()},<br />{firstName(user?.full_name)}!
            </h1>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => setIsModalOpen(true)} className="btn-white"><Plus size={16} /> Нова операція</button>
              <button onClick={() => navigate('/app/accounts')} className="btn-white"><Wallet size={16} /> Рахунки</button>
              <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} aria-label="Місяць"
                className="glass rounded-full px-4 py-2.5 text-sm font-semibold text-white outline-none [color-scheme:dark] focus:ring-2 focus:ring-white/60" />
            </div>
          </div>

          <div className="relative w-full max-w-sm lg:mr-2 lg:w-[22rem]">
            <motion.div
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.8, ease: EASE }}
              className="glass relative rounded-[1.6rem] p-5 shadow-[0_20px_50px_rgba(42,6,3,0.35)]"
            >
              <div className="flex items-center justify-between font-mono text-xs text-white/80">
                <span>•••• {String(user?.user_id ?? 0).padStart(4, '0')}</span>
                <span className="font-sans text-sm font-extrabold tracking-tight">FinTrack</span>
              </div>
              <div className="mt-5 text-sm font-medium text-white/75">Загальний баланс</div>
              <Money value={data.balance} currency={cur} animated className="block text-3xl font-semibold md:text-4xl" />
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                  {data.income > 0 ? `${savingsPct}% заощаджено` : 'Немає доходів'}
                </span>
                <span className="text-xs font-medium text-white/75">{accountsCount} рах.</span>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* Графік і KPI — окремі блоки під героєм */}
      <div className="space-y-6">
        <motion.section variants={rise} className="card chart-card p-5 sm:p-7">
          <div className="relative mb-5">
            <h2 className="text-sm font-semibold text-mute">Динаміка за 6 місяців</h2>
            <Money value={periodNet} currency={cur} digits={0} animated className="text-3xl font-extrabold sm:text-4xl" />
          </div>
          <AreaChart data={data.series} currency={cur} />
        </motion.section>

        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-6 xl:grid-cols-4">
          <Kpi label="Доходи" icon={TrendingUp} tone="green" value={data.income} currency={cur} footer={<Delta pct={incomeDiff} goodWhenUp />} />
          <Kpi label="Витрати" icon={TrendingDown} tone="red" value={data.expense} currency={cur} footer={<Delta pct={expenseDiff} goodWhenUp={false} />} />
          <Kpi label="Заощадження" icon={PiggyBank} tone="orange" value={saved} currency={cur}
            footer={<span className="text-xs font-medium text-mute">{data.income > 0 ? `${savingsPct}% від доходів` : 'Немає доходів'}</span>} />
          <Kpi label="Мін. витрати за весь час" icon={CalendarCheck} tone="orange" value={data.min_month ? Number(data.min_month.total) : 0} currency={cur}
            footer={<span className="text-xs font-medium text-mute">{data.min_month ? upFirst(monthLabel(data.min_month.ym, { month: 'long', year: 'numeric' })) : 'Немає даних'}</span>} />
        </div>
      </div>

      <div className="grid gap-6 px-1 sm:px-3 xl:grid-cols-[1.6fr_1fr]">
        <motion.div variants={rise}><ForecastCard data={forecast} /></motion.div>
        <motion.div variants={rise}><InsightsCard items={insights} /></motion.div>
      </div>

      <div className="grid gap-6 px-1 sm:px-3 lg:grid-cols-2">
        <motion.section variants={rise} className="card p-5 sm:p-7">
          <h2 className="mb-6 text-lg font-extrabold tracking-tight">Витрати за категоріями</h2>
          <DonutChart data={data.by_category} currency={cur} />
        </motion.section>

        <motion.section variants={rise} className="card p-5 sm:p-7">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-extrabold tracking-tight">Бюджети місяця</h2>
            <Link to="/app/budgets" className="text-sm font-semibold text-brandink hover:underline">Усі</Link>
          </div>
          <div className="space-y-5">
            {data.budgets && data.budgets.length > 0 ? (
              data.budgets.map((b, i) => {
                const pct = Math.min(100, Math.round((b.spent / b.limit_amount) * 100));
                const over = b.spent > b.limit_amount;
                return (
                  <div key={b.budget_id}>
                    <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-bold">{b.category}</span>
                      <span className={`font-mono text-xs ${over ? 'font-semibold text-loss' : 'text-mute'}`}>
                        {formatMoney(b.spent, cur, 0)} / {formatMoney(b.limit_amount, cur, 0)}
                      </span>
                    </div>
                    <ProgressBar pct={pct} tone={over ? 'over' : pct > 80 ? 'warn' : 'brand'} delay={0.2 + i * 0.08} />
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-mute">Немає активних бюджетів</p>
            )}
          </div>
        </motion.section>
      </div>

      <motion.div variants={rise} className="px-1 sm:px-3">
        <CompareCard current={data.by_category} previous={data.by_category_prev ?? []} currency={cur} />
      </motion.div>

      <motion.section variants={rise} className="card mx-1 p-5 sm:mx-3 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold tracking-tight">Найбільші витрати</h2>
          <Link to="/app/transactions" className="text-sm font-semibold text-brandink hover:underline">Усі операції</Link>
        </div>
        <div className="space-y-3">
          {data.top_expenses.map((tx) => (
            <div key={tx.id} className="row-slide flex items-center gap-4 rounded-2xl bg-canvas p-3 pr-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-card text-sm font-extrabold text-brandink shadow-card">{tx.category?.[0]}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{tx.description || tx.category}</div>
                <div className="text-xs text-mute">{tx.category} · {shortDate(tx.date)}</div>
              </div>
              <div className="text-sm font-extrabold tabular">−{formatMoney(tx.amount, cur, 0)}</div>
            </div>
          ))}
          {data.top_expenses.length === 0 && <p className="text-sm text-mute">Немає даних за цей місяць</p>}
        </div>
      </motion.section>

      <AnimatePresence>
        {isModalOpen && <AddTransactionModal onClose={() => setIsModalOpen(false)} onSuccess={loadData} />}
      </AnimatePresence>
    </motion.div>
  );
}
