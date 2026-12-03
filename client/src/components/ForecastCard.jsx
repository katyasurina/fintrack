import { Gauge } from 'lucide-react';
import Money from '../ui/Money';
import { ProgressBar } from '../ui/Progress';
import { Skeleton } from '../ui/Common';
import { formatMoney } from '../lib/format';

const LEVEL = {
  good: { chip: 'bg-soft-green text-gainink', dot: 'bg-emerald-500', line: 'from-emerald-400 to-emerald-600' },
  warn: { chip: 'bg-soft-amber text-amberink', dot: 'bg-amber-500', line: 'from-amber-400 to-orange-500' },
  danger: { chip: 'bg-soft-red text-red-500', dot: 'bg-red-500', line: 'from-red-400 to-red-600' },
};

function Stat({ label, children, note, tone = '' }) {
  return (
    <div className={`rounded-2xl bg-canvas p-4 ${tone}`}>
      <div className="text-xs font-semibold text-mute">{label}</div>
      <div className="mt-1.5">{children}</div>
      {note && <div className="mt-1 text-xs font-medium text-mute">{note}</div>}
    </div>
  );
}

/** «Прогноз місяця»: скільки можна витратити сьогодні та куди йдуть витрати до кінця місяця. */
export default function ForecastCard({ data }) {
  if (!data) return <Skeleton className="h-72" />;
  const cur = data.currency;
  const lv = LEVEL[data.level] ?? LEVEL.good;
  const hasLimit = data.safe_daily !== null;
  const over = hasLimit && data.left_today < 0;
  const usedPct = !hasLimit ? 0 : data.safe_daily > 0 ? Math.min(100, Math.round((data.spent_today / data.safe_daily) * 100)) : (data.spent_today > 0 ? 100 : 0);
  const tone = over ? 'over' : usedPct > 80 ? 'warn' : 'brand';
  const pace = data.pace_pct;

  return (
    <section className="card relative overflow-hidden p-5 sm:p-7">
      <div aria-hidden className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${lv.line}`} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight"><Gauge size={20} className="text-brandink" /> Прогноз місяця</h2>
        <span className={`chip ${lv.chip}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${lv.dot} animate-pulse-soft`} />{data.headline}
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-[1.1fr_1.5fr]">
        <div className="flex flex-col justify-between rounded-3xl bg-soft p-5">
          <div>
            <div className="text-sm font-semibold text-mute">Можна витратити сьогодні</div>
            {hasLimit ? (
              <Money value={Math.max(data.left_today, 0)} currency={cur} digits={0} animated
                className={`mt-1 block text-4xl font-extrabold sm:text-[2.6rem] ${over ? 'text-red-500' : ''}`} />
            ) : (
              <div className="mt-1 text-4xl font-extrabold text-faint">—</div>
            )}
            <p className={`mt-1 text-sm font-semibold ${over ? 'text-red-500' : 'text-mute'}`}>
              {!hasLimit
                ? 'Додайте бюджети або доходи, щоб побачити денний ліміт'
                : over
                  ? `Ліміт на день перевищено на ${formatMoney(-data.left_today, cur, 0)}`
                  : `з денного ліміту ${formatMoney(data.safe_daily, cur, 0)}`}
            </p>
          </div>
          {hasLimit && (
            <div className="mt-5">
              <ProgressBar pct={usedPct} tone={tone} />
              <div className="mt-2 flex justify-between text-xs font-medium text-mute">
                <span>Сьогодні витрачено {formatMoney(data.spent_today, cur, 0)}</span>
                <span>{data.days_left} дн. до кінця місяця</span>
              </div>
              <p className="mt-2 text-xs text-faint">
                {data.safe_source === 'budgets' ? 'Рахуємо із залишку ваших бюджетів' : 'Рахуємо із доступних коштів за вирахуванням платежів'}
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Stat label="Прогноз витрат за місяць"
            note={pace === null ? 'Немає даних про минулий місяць' : `${pace > 0 ? '+' : ''}${pace}% до минулого місяця`}
            tone={pace !== null && pace > 10 ? 'ring-1 ring-amber-400/40' : ''}>
            <Money value={data.projected_expense} currency={cur} digits={0} animated className="text-xl font-extrabold" />
          </Stat>
          <Stat label="Баланс на кінець місяця" note="Без урахування нових доходів">
            <Money value={data.projected_balance} currency={cur} digits={0} animated className={`text-xl font-extrabold ${data.projected_balance < 0 ? 'text-red-500' : ''}`} />
          </Stat>
          <Stat label="Заплановані платежі" note={data.upcoming_income > 0 ? `Очікуються надходження +${formatMoney(data.upcoming_income, cur, 0)}` : 'До кінця місяця'}>
            <Money value={data.upcoming_expense} currency={cur} digits={0} animated className="text-xl font-extrabold" />
          </Stat>
          <Stat label="Середні витрати на день" note={`Витрачено за місяць ${formatMoney(data.expense_to_date, cur, 0)}`}>
            <Money value={data.avg_daily} currency={cur} digits={0} animated className="text-xl font-extrabold" />
          </Stat>
        </div>
      </div>
    </section>
  );
}
