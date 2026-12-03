import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Trash2, Edit2, PieChart } from 'lucide-react';
import { api } from '../api';
import AddBudgetModal from '../components/AddBudgetModal';
import EditBudgetModal from '../components/EditBudgetModal';
import { ProgressBar } from '../ui/Progress';
import { EmptyState, PageHeader, Skeleton } from '../ui/Common';
import { formatMoney, shortDate } from '../lib/format';

export default function Budgets() {
  const [budgets, setBudgets] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editBudget, setEditBudget] = useState(null);

  const loadData = () => { api('/budgets').then(setBudgets).catch(console.error); };
  useEffect(() => { loadData(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Видалити цей бюджет?')) return;
    try {
      await api(`/budgets/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Бюджети" subtitle="Ліміти витрат за категоріями та періодами">
        <button onClick={() => setIsAddOpen(true)} className="btn-primary"><Plus size={16} /> Новий бюджет</button>
      </PageHeader>

      {budgets === null ? (
        <div className="grid gap-6 md:grid-cols-2"><Skeleton className="h-44" /><Skeleton className="h-44" /></div>
      ) : budgets.length === 0 ? (
        <EmptyState icon={PieChart} title="Бюджетів поки немає" text="Встановіть ліміт для категорії, і ми покажемо, скільки ще можна витратити."
          action={<button onClick={() => setIsAddOpen(true)} className="btn-primary"><Plus size={16} /> Новий бюджет</button>} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {budgets.map((b, i) => {
            const pct = Math.min(100, Math.round((b.spent / b.limit_amount) * 100));
            const over = b.spent > b.limit_amount;
            const left = b.limit_amount - b.spent;
            const tone = over ? 'over' : pct > 80 ? 'warn' : 'brand';
            return (
              <motion.article key={b.budget_id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="card card-hover group relative p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold tracking-tight">{b.category}</h3>
                    <p className="mt-0.5 font-mono text-xs text-mute">{shortDate(b.period_start)} — {shortDate(b.period_end)}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setEditBudget(b)} title="Редагувати ліміт" aria-label="Редагувати ліміт"
                      className="grid h-9 w-9 place-items-center rounded-full text-faint transition-colors hover:bg-soft hover:text-brandink"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(b.budget_id)} title="Видалити" aria-label="Видалити бюджет"
                      className="grid h-9 w-9 place-items-center rounded-full text-faint transition-colors hover:bg-soft-red hover:text-red-500"><Trash2 size={16} /></button>
                  </div>
                </div>

                <div className="mb-3 mt-6 flex items-end justify-between gap-3">
                  <div className="text-3xl font-extrabold tabular tracking-tight">
                    {formatMoney(b.spent, 'UAH', 0)}
                    <span className="ml-1.5 text-sm font-semibold text-mute">з {formatMoney(b.limit_amount, 'UAH', 0)}</span>
                  </div>
                  <span className={`chip ${over ? 'bg-soft-red text-loss' : pct > 80 ? 'bg-soft-amber text-amberink' : 'bg-soft text-brandink'}`}>{pct}%</span>
                </div>

                <ProgressBar pct={pct} tone={tone} delay={0.15 + i * 0.06} />
                <p className={`mt-3 text-sm font-semibold ${over ? 'text-loss' : 'text-mute'}`}>
                  {over ? `Перевищено на ${formatMoney(-left, 'UAH', 0)}` : `Залишилось ${formatMoney(left, 'UAH', 0)}`}
                </p>
              </motion.article>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {isAddOpen && <AddBudgetModal onClose={() => setIsAddOpen(false)} onSuccess={loadData} />}
        {editBudget && <EditBudgetModal budget={editBudget} onClose={() => setEditBudget(null)} onSuccess={loadData} />}
      </AnimatePresence>
    </div>
  );
}
