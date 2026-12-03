import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Target, Plus, Trash2, Check } from 'lucide-react';
import { api } from '../api';
import AddGoalModal from '../components/AddGoalModal';
import ContributeGoalModal from '../components/ContributeGoalModal';
import { ProgressRing } from '../ui/Progress';
import { EmptyState, PageHeader, Skeleton } from '../ui/Common';
import { formatMoney, fullDate } from '../lib/format';

const PRIORITY = {
  1: { label: 'Високий пріоритет', cls: 'bg-soft-red text-red-600' },
  2: { label: 'Середній пріоритет', cls: 'bg-soft-amber text-amberink' },
  3: { label: 'Низький пріоритет', cls: 'bg-soft-gray text-mute' },
};

export default function Goals() {
  const [goals, setGoals] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [contributeGoal, setContributeGoal] = useState(null);

  const loadData = () => { api('/goals').then(setGoals).catch(console.error); };
  useEffect(() => { loadData(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Ви впевнені, що хочете видалити цю ціль?')) return;
    try {
      await api(`/goals/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Цілі" subtitle="Відкладайте на важливе — ми покажемо шлях">
        <button onClick={() => setIsAddModalOpen(true)} className="btn-primary"><Plus size={16} /> Нова ціль</button>
      </PageHeader>

      {goals === null ? (
        <div className="grid gap-6 md:grid-cols-2"><Skeleton className="h-52" /><Skeleton className="h-52" /></div>
      ) : goals.length === 0 ? (
        <EmptyState icon={Target} title="Цілей ще немає" text="Ноутбук, відпустка чи фінансова подушка — почніть з першої цілі."
          action={<button onClick={() => setIsAddModalOpen(true)} className="btn-primary"><Plus size={16} /> Нова ціль</button>} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {goals.map((g, i) => {
            const done = g.goal_status === 'COMPLETED';
            const pct = Math.min(100, Math.round((g.current_amount / g.target_amount) * 100));
            const prio = PRIORITY[g.priority] ?? PRIORITY[2];
            return (
              <motion.article key={g.goal_id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="card card-hover group relative flex flex-col gap-5 p-6">
                <button onClick={() => handleDelete(g.goal_id)} title="Видалити ціль" aria-label={`Видалити ціль ${g.title}`}
                  className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-faint transition-all hover:bg-soft-red hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100">
                  <Trash2 size={16} />
                </button>

                <div className="flex items-center gap-5">
                  <ProgressRing pct={pct} done={done} />
                  <div className="min-w-0 pr-8">
                    <h3 className="truncate text-lg font-extrabold tracking-tight">{g.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {done ? (
                        <span className="chip bg-soft-green text-gainink"><Check size={12} /> Виконано</span>
                      ) : (
                        <span className={`chip ${prio.cls}`}>{prio.label}</span>
                      )}
                      {g.deadline && !done && <span className="chip bg-canvas font-mono text-mute">до {fullDate(g.deadline)}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-2xl font-extrabold tabular tracking-tight">{formatMoney(g.current_amount, 'UAH', 0)}</span>
                  <span className="text-sm font-semibold text-mute">з {formatMoney(g.target_amount, 'UAH', 0)}</span>
                </div>

                {!done && <button onClick={() => setContributeGoal(g)} className="btn-soft w-full"><Plus size={16} /> Поповнити</button>}
              </motion.article>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {isAddModalOpen && <AddGoalModal onClose={() => setIsAddModalOpen(false)} onSuccess={loadData} />}
        {contributeGoal && <ContributeGoalModal goal={contributeGoal} onClose={() => setContributeGoal(null)} onSuccess={loadData} />}
      </AnimatePresence>
    </div>
  );
}
