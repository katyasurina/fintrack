import SplitChars from '../components/SplitChars';
import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { PROJECTS } from '../data/projects';
import type { Project } from '../data/projects';
import { SITE } from '../data/site';
import Reveal from '../components/Reveal';

function Shot({ src, p, caption }: { src: string; p: Project; caption?: string }) {
  return (
    <figure className="shot">
      {src ? (
        <>
          <div className="bar"><i /><i /><i /></div>
          <img src={src} alt={p.title} />
        </>
      ) : (
        <div className="empty">{p.wip ? 'Скріншоти зʼявляться після запуску' : 'Додай скріншот у public/assets/'}</div>
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export default function Case() {
  const { slug } = useParams();
  const i = PROJECTS.findIndex((x) => x.slug === slug);
  const p = PROJECTS[i];

  useEffect(() => {
    if (p) document.title = `${p.title} — ${SITE.name}`;
  }, [p]);

  if (!p) return <Navigate to="/" replace />;
  const next = PROJECTS[(i + 1) % PROJECTS.length];

  return (
    <main>
      <section className="case-hero">
        <div className="wrap">
          <span className="eyebrow">{p.n} · {p.kind}</span>
          <h1 className="fade"><SplitChars text={p.title.toUpperCase()} step={0.05} /></h1>
          <p className="sub fade" style={{ animationDelay: '.15s' }}>{p.short}</p>
          <div className="facts fade" style={{ animationDelay: '.3s' }}>
            <div><span>Рік</span><b>{p.year}</b></div>
            <div><span>Роль</span><b>Дизайн і розробка</b></div>
            <div><span>Стек</span><b>{p.tags.slice(0, 3).join(' · ')}</b></div>
            <div>
              <span>Посилання</span>
              <b>
                {p.live && <a href={p.live} target="_blank" rel="noopener">Сайт ↗</a>}{' '}
                {p.repo && <a href={p.repo} target="_blank" rel="noopener">GitHub ↗</a>}
                {!p.live && !p.repo && 'Скоро'}
              </b>
            </div>
          </div>
        </div>
      </section>

      <Reveal className="wrap case-shot">
        {p.image || !p.cover ? (
          <Shot src={p.image} p={p} />
        ) : (
          <figure className="shot mockshot" style={{ background: p.bg }}>
            <img src={p.cover} alt={p.title} />
          </figure>
        )}
      </Reveal>

      <div className="wrap case-body">
        <Reveal><span className="eyebrow">Огляд</span></Reveal>
        <div>
          <Reveal className="blk"><h2>Задача</h2><p>{p.task}</p></Reveal>
          <Reveal className="blk"><h2>Що зроблено</h2><ul>{p.solution.map((s) => <li key={s}>{s}</li>)}</ul></Reveal>
          {p.gallery.map((g, k) => <Reveal key={g} className="blk case-shot"><Shot src={g} p={p} caption={p.captions?.[k]} /></Reveal>)}
          <Reveal className="blk"><h2>Стек</h2><ul className="stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul></Reveal>
          <Reveal className="blk"><h2>Що дав проєкт</h2><p>{p.learned}</p></Reveal>
        </div>
      </div>

      <Link className="next" to={`/case/${next.slug}`}>
        <div className="wrap">
          <div><span className="eyebrow">Наступний проєкт</span><b>{next.title}</b></div>
          <span className="btn solid">Дивитись ↗</span>
        </div>
      </Link>
    </main>
  );
}
