import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CircleCheck, Info, Lightbulb, TriangleAlert } from 'lucide-react';
import { Skeleton } from '../ui/Common';

const STYLE = {
  danger: { icon: TriangleAlert, tile: 'bg-soft-red text-red-500' },
  warn: { icon: TriangleAlert, tile: 'bg-soft-amber text-amberink' },
  good: { icon: CircleCheck, tile: 'bg-soft-green text-gainink' },
  info: { icon: Info, tile: 'bg-soft text-brandink' },
};

/** Розумні підказки: що варто помітити саме зараз. */
export default function InsightsCard({ items }) {
  if (!items) return <Skeleton className="h-72" />;
  return (
    <section className="card p-5 sm:p-7">
      <h2 className="mb-5 flex items-center gap-2 text-lg font-extrabold tracking-tight">
        <Lightbulb size={20} className="text-brandink" /> Підказки
      </h2>
      {items.length === 0 ? (
        <div className="grid place-items-center rounded-2xl bg-canvas px-4 py-10 text-center">
          <CircleCheck size={28} className="mb-2 text-gainink" />
          <p className="text-sm font-semibold">Усе спокійно</p>
          <p className="mt-1 text-xs text-mute">Коли з’явиться, на що звернути увагу, ми підкажемо тут.</p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {items.map((it, i) => {
            const s = STYLE[it.level] ?? STYLE.info;
            const Icon = s.icon;
            return (
              <motion.li key={it.id} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.07, duration: 0.4 }}>
                <Link to={it.link || '/app'} className="row-slide flex items-start gap-3 rounded-2xl bg-canvas p-3.5 hover:bg-soft">
                  <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl ${s.tile}`}><Icon size={18} /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-snug">{it.title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-mute">{it.text}</span>
                  </span>
                </Link>
              </motion.li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
