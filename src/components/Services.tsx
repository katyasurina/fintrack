import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion, type MotionValue } from 'framer-motion';
import { SERVICES } from '../data/content';
import { CONTACT_HREF } from '../data/site';
import Button from './Button';
import Reveal from './Reveal';
import BigTitle from './BigTitle';
import { ICONS } from './Icons';

type Service = (typeof SERVICES)[number];

function StackCard({ s, i, n, progress }: { s: Service; i: number; n: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const target = 1 - (n - 1 - i) * 0.045;
  const scale = useTransform(progress, [i / n, 1], [1, target]);
  const dim = useTransform(progress, [i / n, 1], [0, i === n - 1 ? 0 : 0.35]);
  return (
    <div className="svc-sticky" style={{ top: `calc(92px + ${i * 24}px)` }}>
      <motion.div className={`svc ${s.theme}`} style={{ scale: reduce ? 1 : scale }}>
        <div className="svc-main">
          <div className="ico">{ICONS[i % ICONS.length]}</div>
          <h3>{s.title}</h3>
          <p>{s.desc}</p>
        </div>
        <ul className="svc-items">{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
        <span className="no">{s.n}</span>
        <div className="foot">
          <div><small>Вартість</small><b>{s.price}</b></div>
          <div><small>Термін</small><b>{s.term}</b></div>
        </div>
        <motion.span className="svc-dim" style={{ opacity: reduce ? 0 : dim }} />
      </motion.div>
    </div>
  );
}

export default function Services() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section id="services">
      <div className="wrap">
        <div className="sec-head">
          <BigTitle eyebrow="Чим можу допомогти" count="05" lines={[{ text: 'Послуги', v: 'solid' }, { text: 'під ключ', v: 'serif', indent: 14 }]} />
          <Reveal className="head-side">
            <p>Від ідеї до готового результату. Допоможу визначити, який сайт вам потрібен, створю дизайн і розроблю його так, щоб він працював на вас.</p>
            <Button solid href={CONTACT_HREF.startsWith('#') ? '/#contact' : CONTACT_HREF}>Обговорити задачу</Button>
          </Reveal>
        </div>
        <div className="svc-list" ref={ref}>
          {SERVICES.map((s, i) => (
            <StackCard key={s.n} s={s} i={i} n={SERVICES.length} progress={scrollYProgress} />
          ))}
        </div>
        <Reveal><p className="note">* Ціни орієнтовні й залежать від обсягу. Точну вартість і терміни називаю після короткого обговорення задачі.</p></Reveal>
      </div>
    </section>
  );
}
