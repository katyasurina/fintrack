import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Calendar, Plus, ArrowRightLeft, Trash2, Wallet } from 'lucide-react';
import { api } from '../api';
import AddAccountModal from '../components/AddAccountModal';
import TransferModal from '../components/TransferModal';
import Money from '../ui/Money';
import { EmptyState, IconTile, PageHeader, Skeleton } from '../ui/Common';

const TYPES = {
  STANDARD: { label: 'Звичайний', bg: 'bg-ember' },
  SAVINGS: { label: 'Ощадний', bg: 'bg-gradient-to-br from-amber-400 via-orange-500 to-orange-600' },
  CREDIT: { label: 'Кредитний', bg: 'bg-gradient-to-br from-gray-700 via-ember-900 to-ember-950' },
};

export default function Accounts() {
  const [accounts, setAccounts] = useState(null);
  const [stats, setStats] = useState({ total_income: 0, total_expense: 0, months: 0 });
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  const loadData = () => {
    api('/accounts').then(setAccounts).catch(console.error);
    api('/summary').then((d) => d?.all_time && setStats(d.all_time)).catch(console.error);
  };

  useEffect(() => { loadData(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Ви впевнені, що хочете видалити цей рахунок? Усі операції на ньому також зникнуть.')) return;
    try {
      await api(`/accounts/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) { alert(err.message); }
  };

  const list = accounts ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Рахунки" subtitle="Картки, готівка та накопичення в одному місці">
        <button onClick={() => setIsTransferOpen(true)} disabled={list.length < 2} className="btn-ghost"><ArrowRightLeft size={16} /> Переказ</button>
        <button onClick={() => setIsAddOpen(true)} className="btn-primary"><Plus size={16} /> Новий рахунок</button>
      </PageHeader>

      <div className="card grid gap-6 p-6 sm:grid-cols-3">
        <div className="flex items-center gap-4">
          <IconTile icon={TrendingUp} tone="green" size={22} />
          <div>
            <div className="text-sm font-semibold text-mute">Всього доходів</div>
            <Money value={stats.total_income} digits={0} animated className="text-xl font-extrabold text-gain" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <IconTile icon={TrendingDown} tone="red" size={22} />
          <div>
            <div className="text-sm font-semibold text-mute">Всього витрат</div>
            <Money value={stats.total_expense} digits={0} animated className="text-xl font-extrabold text-loss" />
          </div>
        </div>
        <div className="flex items-center gap-4">
          <IconTile icon={Calendar} size={22} />
          <div>
            <div className="text-sm font-semibold text-mute">Накопичено за {stats.months} міс.</div>
            <Money value={stats.total_income - stats.total_expense} digits={0} animated className="text-xl font-extrabold" />
          </div>
        </div>
      </div>

      {accounts === null ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-48" /><Skeleton className="h-48" /><Skeleton className="h-48" /></div>
      ) : list.length === 0 ? (
        <EmptyState icon={Wallet} title="Рахунків ще немає" text="Додайте картку або готівку — і всі операції матимуть, до чого прив’язатись."
          action={<button onClick={() => setIsAddOpen(true)} className="btn-primary"><Plus size={16} /> Новий рахунок</button>} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((acc, i) => {
            const type = TYPES[acc.account_type] ?? TYPES.STANDARD;
            return (
              <motion.article key={acc.account_id}
                initial={{ opacity: 0, y: 24, rotate: -1.5 }} animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ delay: i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] }} whileHover={{ y: -6, scale: 1.015 }}
                className={`grain group relative flex min-h-48 flex-col justify-between overflow-hidden rounded-[1.75rem] p-6 text-white shadow-lift ${type.bg}`}>
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-lg font-bold">{acc.account_name}</div>
                    <div className="mt-0.5 font-mono text-xs text-white/70">•••• {String(acc.account_id).padStart(4, '0')}</div>
                  </div>
                  <span className="glass rounded-full px-3 py-1 text-xs font-semibold">{type.label}</span>
                </div>
                <div className="relative z-10 mt-8">
                  <Money value={acc.balance} currency={acc.currency} className="block text-3xl font-semibold" />
                  <div className="mt-1 text-xs font-semibold text-white/70">{acc.currency}</div>
                </div>
                <button onClick={() => handleDelete(acc.account_id)} title="Видалити рахунок" aria-label={`Видалити рахунок ${acc.account_name}`}
                  className="glass absolute bottom-5 right-5 z-10 grid h-9 w-9 place-items-center rounded-full text-white transition-all hover:bg-red-500/80 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100">
                  <Trash2 size={16} />
                </button>
              </motion.article>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {isAddOpen && <AddAccountModal onClose={() => setIsAddOpen(false)} onSuccess={loadData} />}
        {isTransferOpen && <TransferModal accounts={list} onClose={() => setIsTransferOpen(false)} onSuccess={loadData} />}
      </AnimatePresence>
    </div>
  );
}
