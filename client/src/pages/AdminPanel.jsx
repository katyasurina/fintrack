import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ban, Check, Edit2, Plus, Search, Shield, Tag, Trash2, TrendingUp, Users, Wallet, List, X } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import Money from '../ui/Money';
import { EmptyState, IconTile, PageHeader, Skeleton } from '../ui/Common';
import { FormError } from '../ui/Modal';
import { fullDate, initials, monthLabel } from '../lib/format';

const TABS = [
  { id: 'users', label: 'Користувачі', icon: Users },
  { id: 'stats', label: 'Статистика', icon: TrendingUp },
  { id: 'categories', label: 'Категорії', icon: Tag },
];

/* Дрібні компоненти винесено на рівень модуля, щоб не перестворювались при кожному рендері */
function Status({ u }) {
  return u.is_blocked
    ? <span className="chip bg-soft-red text-loss">Заблоковано</span>
    : <span className="chip bg-soft-green text-gainink">Активний</span>;
}
function Role({ u }) {
  return u.role === 'admin'
    ? <span className="chip bg-soft text-brandink"><Shield size={12} /> Адмін</span>
    : <span className="chip bg-canvas text-mute">Користувач</span>;
}
function BlockAction({ u, canBlock, pending, onToggle }) {
  if (!canBlock) return <span className="px-4 text-sm text-faint">—</span>;
  return (
    <button onClick={() => onToggle(u)} disabled={pending === u.user_id} className={u.is_blocked ? 'btn-soft !px-4 !py-2' : 'btn-danger !px-4 !py-2'}>
      {u.is_blocked ? <Check size={15} /> : <Ban size={15} />}
      {u.is_blocked ? 'Розблокувати' : 'Заблокувати'}
    </button>
  );
}

/* ── Користувачі ── */
function UsersTab() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [pending, setPending] = useState(null);

  useEffect(() => {
    api('/admin/users').then(setUsers).catch((e) => setError(e.message));
  }, []);

  const toggleBlock = async (u) => {
    const block = !u.is_blocked;
    if (!confirm(block ? `Заблокувати користувача ${u.full_name}?` : `Розблокувати користувача ${u.full_name}?`)) return;
    setPending(u.user_id);
    setError('');
    try {
      await api(`/admin/users/${u.user_id}/block`, { method: 'PATCH', body: JSON.stringify({ blocked: block }) });
      setUsers((list) => list.map((x) => (x.user_id === u.user_id ? { ...x, is_blocked: block } : x)));
    } catch (e) {
      setError(e.message);
    } finally {
      setPending(null);
    }
  };

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (users ?? []).filter((u) => !s || u.full_name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
  }, [users, q]);

  if (!users) return error ? <FormError message={error} /> : <Skeleton className="h-96" />;
  const canBlock = (u) => u.role !== 'admin' && u.user_id !== me.user_id;

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" size={18} />
        <input className="input !bg-card !pl-11 shadow-card" placeholder="Пошук за ім’ям або email" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <FormError message={error} />

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="Нікого не знайдено" text="Спробуйте змінити запит." />
      ) : (
        <>
          <div className="card hidden overflow-hidden md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-canvas text-xs font-semibold text-mute">
                <tr>
                  <th className="px-6 py-4">Користувач</th><th className="px-4 py-4">Роль</th>
                  <th className="px-4 py-4 text-right">Рахунки</th><th className="px-4 py-4 text-right">Операції</th>
                  <th className="px-4 py-4">Реєстрація</th><th className="px-4 py-4">Статус</th><th className="px-6 py-4 text-right">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((u, i) => (
                  <motion.tr key={u.user_id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.03 }}
                    className={`transition-colors hover:bg-soft/60 ${u.is_blocked ? 'bg-soft-red/40' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-sm font-extrabold text-white">{initials(u.full_name)}</span>
                        <div className="min-w-0">
                          <div className="truncate font-bold">{u.full_name}</div>
                          <div className="truncate text-xs text-mute">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4"><Role u={u} /></td>
                    <td className="px-4 py-4 text-right font-mono">{u.accounts}</td>
                    <td className="px-4 py-4 text-right font-mono">{u.transactions}</td>
                    <td className="px-4 py-4 text-mute">{fullDate(u.created_at)}</td>
                    <td className="px-4 py-4"><Status u={u} /></td>
                    <td className="px-6 py-4 text-right"><BlockAction u={u} canBlock={canBlock(u)} pending={pending} onToggle={toggleBlock} /></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {filtered.map((u) => (
              <div key={u.user_id} className="card space-y-4 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-sm font-extrabold text-white">{initials(u.full_name)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold">{u.full_name}</div>
                    <div className="truncate text-xs text-mute">{u.email}</div>
                  </div>
                  <Status u={u} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-mute">
                  <Role u={u} />
                  <span className="font-mono">{u.accounts} рах. · {u.transactions} опер.</span>
                </div>
                <div className="flex justify-end"><BlockAction u={u} canBlock={canBlock(u)} pending={pending} onToggle={toggleBlock} /></div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ── Статистика ── */
function MiniBars({ rows, title }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className="card p-5 sm:p-7">
      <h3 className="mb-6 text-lg font-extrabold tracking-tight">{title}</h3>
      <div className="flex h-44 items-end gap-3">
        {rows.map((r, i) => (
          <div key={r.ym} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="font-mono text-xs font-semibold text-mute">{r.n}</span>
            <motion.div className="w-full max-w-10 rounded-t-xl bg-gradient-to-t from-orange-600 to-amber-400"
              initial={{ height: 0 }} animate={{ height: `${Math.max(4, (r.n / max) * 100)}%` }}
              transition={{ delay: 0.1 + i * 0.07, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
            <span className="text-xs font-medium text-mute">{monthLabel(r.ym)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatsTab() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/stats').then(setStats).catch((e) => setError(e.message));
  }, []);

  if (!stats) return error ? <FormError message={error} /> : <Skeleton className="h-96" />;
  const t = stats.totals;
  const maxCat = Math.max(1, ...stats.top_categories.map((c) => c.n));

  const cards = [
    { label: 'Користувачів', value: t.users, icon: Users, tone: 'orange', sub: `${t.blocked} заблоковано` },
    { label: 'Операцій', value: t.transactions, icon: List, tone: 'orange', sub: 'за весь час' },
    { label: 'Рахунків', value: t.accounts, icon: Wallet, tone: 'green', sub: `${t.budgets} бюджетів` },
    { label: 'Цілей', value: t.goals, icon: TrendingUp, tone: 'green', sub: 'накопичень' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, duration: 0.45 }}
            className="card flex flex-col gap-5 p-5 sm:p-6">
            <IconTile icon={c.icon} tone={c.tone} />
            <div>
              <Money value={c.value} digits={0} animated className="text-3xl font-extrabold" />
              <div className="mt-1 text-sm font-semibold">{c.label}</div>
              <div className="text-xs text-mute">{c.sub}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MiniBars rows={stats.signups} title="Нові користувачі" />
        <MiniBars rows={stats.transactions_by_month} title="Операції за місяцями" />
      </div>

      <section className="card p-5 sm:p-7">
        <h3 className="mb-6 text-lg font-extrabold tracking-tight">Найпопулярніші категорії</h3>
        <div className="space-y-4">
          {stats.top_categories.map((c, i) => (
            <div key={c.name}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-bold">
                  {c.name}
                  <span className={`chip ${c.type === 'INCOME' ? 'bg-soft-green text-gainink' : 'bg-soft text-brandink'}`}>{c.type === 'INCOME' ? 'дохід' : 'витрата'}</span>
                </span>
                <span className="font-mono text-xs text-mute">{c.n} опер.</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-soft-gray">
                <motion.div className={`h-full rounded-full ${c.type === 'INCOME' ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' : 'bg-brand'}`}
                  initial={{ width: 0 }} animate={{ width: `${(c.n / maxCat) * 100}%` }}
                  transition={{ delay: 0.1 + i * 0.06, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ── Категорії ── */
function CategoriesTab() {
  const [cats, setCats] = useState(null);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [editing, setEditing] = useState(null);

  const load = () => api('/admin/categories').then(setCats).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api('/categories', { method: 'POST', body: JSON.stringify({ name, type }) });
      setName('');
      load();
    } catch (err) { setError(err.message); }
  };

  const saveRename = async () => {
    setError('');
    try {
      await api(`/admin/categories/${editing.id}`, { method: 'PUT', body: JSON.stringify({ name: editing.name }) });
      setEditing(null);
      load();
    } catch (err) { setError(err.message); }
  };

  const remove = async (c) => {
    if (!confirm(`Видалити категорію «${c.name}»?`)) return;
    setError('');
    try {
      await api(`/admin/categories/${c.category_id}`, { method: 'DELETE' });
      load();
    } catch (err) { setError(err.message); }
  };

  if (!cats) return error ? <FormError message={error} /> : <Skeleton className="h-96" />;

  const groups = [
    { id: 'EXPENSE', title: 'Витрати', chip: 'bg-soft text-brandink' },
    { id: 'INCOME', title: 'Доходи', chip: 'bg-soft-green text-gainink' },
  ];

  return (
    <div className="space-y-6">
      <form onSubmit={add} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <input required className="input flex-1" placeholder="Назва нової категорії" value={name} onChange={(e) => setName(e.target.value)} />
        <select className="input sm:max-w-44" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="EXPENSE">Витрата</option>
          <option value="INCOME">Дохід</option>
        </select>
        <button type="submit" className="btn-primary"><Plus size={16} /> Додати</button>
      </form>
      <FormError message={error} />

      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map((g) => (
          <section key={g.id} className="card p-5 sm:p-6">
            <h3 className="mb-4 text-lg font-extrabold tracking-tight">{g.title}</h3>
            <ul className="space-y-1">
              {cats.filter((c) => c.type === g.id).map((c) => (
                <li key={c.category_id} className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-canvas">
                  {editing?.id === c.category_id ? (
                    <>
                      <input autoFocus className="input !py-2" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                        onKeyDown={(e) => { if (e.key === 'Enter') saveRename(); if (e.key === 'Escape') setEditing(null); }} />
                      <button onClick={saveRename} aria-label="Зберегти" className="grid h-9 w-9 place-items-center rounded-full bg-soft-green text-gainink"><Check size={16} /></button>
                      <button onClick={() => setEditing(null)} aria-label="Скасувати" className="grid h-9 w-9 place-items-center rounded-full bg-canvas text-mute"><X size={16} /></button>
                    </>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1 truncate text-sm font-bold">{c.name}</span>
                      <span className={`chip ${g.chip}`}>{c.usage} опер.</span>
                      <button onClick={() => setEditing({ id: c.category_id, name: c.name })} aria-label={`Перейменувати ${c.name}`}
                        className="grid h-9 w-9 place-items-center rounded-full text-faint hover:bg-soft hover:text-brandink"><Edit2 size={15} /></button>
                      <button onClick={() => remove(c)} disabled={c.usage > 0} title={c.usage > 0 ? 'Категорія використовується — видалити не можна' : 'Видалити'} aria-label={`Видалити ${c.name}`}
                        className="grid h-9 w-9 place-items-center rounded-full text-faint hover:bg-soft-red hover:text-red-500 disabled:pointer-events-none disabled:opacity-30"><Trash2 size={15} /></button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ── Сторінка ── */
export default function AdminPanel() {
  const [tab, setTab] = useState('users');

  return (
    <div className="space-y-6">
      <PageHeader title="Адмін-панель" subtitle="Керування користувачами, статистика та довідники" />

      <div role="tablist" className="scroll-thin inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-card p-1.5 shadow-card">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`relative flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${tab === t.id ? 'text-white' : 'text-mute hover:text-ink'}`}>
            {tab === t.id && (
              <motion.span layoutId="admin-tab" className="absolute inset-0 rounded-full bg-brand shadow-[0_8px_20px_rgba(234,88,12,0.3)]"
                transition={{ type: 'spring', damping: 30, stiffness: 380 }} />
            )}
            <t.icon size={16} className="relative z-10" />
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
          {tab === 'users' && <UsersTab />}
          {tab === 'stats' && <StatsTab />}
          {tab === 'categories' && <CategoriesTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
