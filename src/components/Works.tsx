import { PROJECTS } from '../data/projects';
import ProjectCard from './ProjectCard';
import BigTitle from './BigTitle';

export default function Works() {
  return (
    <section id="works">
      <div className="wrap">
        <div className="sec-head">
          <BigTitle eyebrow="Роботи" count="04" lines={[{ text: 'Вибрані', v: 'solid' }, { text: 'роботи', v: 'serif', indent: 18 }]} />
        </div>
        <div className="works">
          {PROJECTS.map((p, i) => <ProjectCard key={p.slug} p={p} index={i} />)}
        </div>
      </div>
    </section>
  );
}
