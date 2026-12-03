import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, Pause, Play, Plus, Repeat, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import { api } from '../api';
import AddRecurringModal from '../components/AddRecurringModal';
import Money from '../ui/Money';
import { EmptyState, IconTile, PageHeader, Skeleton } from '../ui/Common';
import { formatMoney, fullDate, shortDate } from '../lib/format';

const FREQ = { WEEKLY: 'Щотижня', MONTHLY: 'Щомісяця', YEARLY: 'Щороку' };

const startOfDay = (iso) => new Date(`${String(iso).slice(0, 10)}T00:00:00`);
function inDays(iso) {
  const t = new Date();
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.round((startOfDay(iso) - today) / 86400000);
}
const when = (iso) => {
  const n = inDays(iso);
  if (n <= 0) return 'сьогодні';
  if (n === 1) return 'завтра';
  return `через ${n} дн.`;
};

export default function Recurring() {
  const [data, setData] = useState(null);
  const [upcoming, setUpcoming] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const load = () => {
    api('/recurring').then(setData).catch(console.error);
    api('/recurring/upcoming?days=30').then(setUpcoming).catch(console.error);
  };
  useEffect(() => { load(); }, []);

  const toggle = async (p) => {
    try { await api(`/recurring/${p.recurring_id}`, { method: 'PUT', body: JSON.stringify({ is_active: !p.is_active }) }); load(); } catch (e) { alert(e.message); }
  };
  const remove = async (p) => {
    if (!confirm(`Видалити платіж «${p.title}»? Уже створені операції залишаться.`)) return;
    try { await api(`/recurring/${p.recurring_id}`, { method: 'DELETE' }); load(); } catch (e) { alert(e.message); }
  };

  const items = data?.items ?? [];
  const next = upcoming?.[0];

  return (
    <div className="space-y-6">
      <PageHeader title="Регулярні платежі" subtitle="Підписки, оренда, зарплата: створюються самі за розкладом">
        <button onClick={() => setIsAddOpen(true)} className="btn-primary"><Plus size={16} /> Новий платіж</button>
      </PageHeader>

      {data === null ? (
        <Skeleton className="h-96" />
      ) : items.length === 0 ? (
        <EmptyState icon={Repeat} title="Регулярних платежів ще немає"
          text="Додайте підписку, оренду чи зарплату, і FinTrack сам створюватиме операції й врахує їх у прогнозі."
          action={<button onClick={() => setIsAddOpen(true)} className="btn-primary"><Plus size={16} /> Новий платіж</button>} />
      ) : (
        <>
          <div className="card grid gap-6 p-6 sm:grid-cols-3">
            <div className="flex items-center gap-4">
              <IconTile icon={TrendingDown} tone="red" size={22} />
              <div>
                <div className="text-sm font-semibold text-mute">Витрачається щомісяця</div>
                <Money value={data.monthly_expense} digits={0} animated className="text-xl font-extrabold" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <IconTile icon={TrendingUp} tone="green" size={22} />
              <div>
                <div className="text-sm font-semibold text-mute">Надходить щомісяця</div>
                <Money value={data.monthly_income} digits={0} animated className="text-xl font-extrabold text-gain" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <IconTile icon={CalendarClock} size={22} />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-mute">Найближчий платіж</div>
                <div className="truncate text-xl font-extrabold">{next ? when(next.date) : 'Немає'}</div>
                {next && <div className="truncate text-xs font-semibold text-mute">{next.title}</div>}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
            <section className="card p-5 sm:p-7">
              <h2 className="mb-5 text-lg font-extrabold tracking-tight">Найближчі 30 днів</h2>
              {!upcoming ? <Skeleton className="h-48" /> : upcoming.length === 0 ? (
                <p className="text-sm text-mute">У найближчі 30 днів списань не заплановано</p>
              ) : (
                <ol className="relative space-y-1 before:absolute before:bottom-3 before:left-[1.05rem] before:top-3 before:w-px before:bg-line">
                  {upcoming.map((u, i) => (
                    <motion.li key={`${u.recurring_id}-${u.date}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 10) * 0.04 }}
                      className="row-slide relative flex items-center gap-4 rounded-2xl py-2.5 pl-1 pr-3 hover:bg-canvas">
                      <span className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ring-4 ring-[var(--c-card)] ${u.type === 'INCOME' ? 'bg-soft-green text-gainink' : 'bg-soft text-brandink'}`}>
                        <span className="h-2 w-2 rounded-full bg-current" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold">{u.title}</div>
                        <div className="text-xs text-mute">{shortDate(u.date)} · {when(u.date)}</div>
                      </div>
                      <div className={`text-sm font-extrabold tabular ${u.type === 'INCOME' ? 'text-gain' : ''}`}>
                        {u.type === 'INCOME' ? '+' : '−'}{formatMoney(u.amount, u.currency, 0)}
                      </div>
                    </motion.li>
                  ))}
                </ol>
              )}
            </section>

            <section className="space-y-3">
              {items.map((p, i) => (
                <motion.article key={p.recurring_id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.4 }}
                  className={`card card-hover group flex items-center gap-4 p-4 sm:p-5 ${p.is_active ? '' : 'opacity-60'}`}>
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-base font-extrabold ${p.type === 'INCOME' ? 'bg-soft-green text-gainink' : 'bg-soft text-brandink'}`}>
                    {p.title?.[0]?.toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold">{p.title}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mute">
                      <span className="chip bg-canvas">{FREQ[p.frequency]}</span>
                      <span>{p.category}</span>
                      <span className="hidden sm:inline">· {p.account_name}</span>
                    </div>
                    <div className="mt-1 text-xs font-medium text-mute">
                      {p.is_active ? `Наступне: ${fullDate(p.next_date)}` : 'Призупинено або завершено'}
                      {p.end_date && ` · до ${shortDate(p.end_date)}`}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-extrabold tabular ${p.type === 'INCOME' ? 'text-gain' : ''}`}>
                      {p.type === 'INCOME' ? '+' : '−'}{formatMoney(p.amount, p.currency, 0)}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 sm:flex-row">
                    <button onClick={() => toggle(p)} title={p.is_active ? 'Призупинити' : 'Відновити'} aria-label={p.is_active ? 'Призупинити платіж' : 'Відновити платіж'}
                      className="grid h-9 w-9 place-items-center rounded-full text-faint transition-colors hover:bg-soft hover:text-brandink">
                      {p.is_active ? <Pause size={16} /> : <Play size={16} />}
                    </button>
                    <button onClick={() => remove(p)} title="Видалити" aria-label={`Видалити платіж ${p.title}`}
                      className="grid h-9 w-9 place-items-center rounded-full text-faint transition-colors hover:bg-soft-red hover:text-red-500">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.article>
              ))}
            </section>
          </div>
        </>
      )}

      <AnimatePresence>
        {isAddOpen && <AddRecurringModal onClose={() => setIsAddOpen(false)} onSuccess={load} />}
      </AnimatePresence>
    </div>
  );
}
