import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import type { Project } from '../data/projects';
import Reveal from './Reveal';

export default function ProjectCard({ p, index }: { p: Project; index: number }) {
  const [hover, setHover] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 28, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 28, mass: 0.6 });
  const track = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
    if (!hover) { x.jump(e.clientX - r.left); y.jump(e.clientY - r.top); }
  };
  return (
    <Reveal delay={(index % 2) * 0.08} className={`card-wrap ${p.wide ? 'wide' : ''}`}>
      <Link className="card" to={`/case/${p.slug}`}>
        <div
          className="panel"
          style={{ background: p.bg }}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onMouseMove={track}
        >
          <motion.span
            className="view"
            aria-hidden="true"
            style={{ x, y }}
            animate={{ scale: hover ? 1 : 0, opacity: hover ? 1 : 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            Дивитись
          </motion.span>
          <div className="meta"><span>{p.n}</span><span>{p.year}</span></div>
          {p.cover ? (
            <img className="cover" src={p.cover} alt={p.title} loading="lazy" />
          ) : p.image ? (
            <div className="mock">
              <div className="bar"><i /><i /><i /></div>
              <img src={p.image} alt={p.title} loading="lazy" />
            </div>
          ) : (
            <div className="mock empty"><b>{p.wip ? 'Скоро тут буде скріншот' : 'Додай скріншот'}</b></div>
          )}
        </div>
        <div className="info">
          <div>
            <h3>
              {p.title}
              {p.wip && <span className="wipb">у розробці</span>}
            </h3>
            <p>{p.short}</p>
            <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <span className="go" aria-hidden="true">↗</span>
        </div>
      </Link>
    </Reveal>
  );
}
