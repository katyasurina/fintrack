import { useState } from 'react';
import { TOOLS } from '../data/content';
import { SITE } from '../data/site';
import Reveal from './Reveal';
import BigTitle from './BigTitle';

function Photo({ src, cls }: { src: string; cls: string }) {
  const [ok, setOk] = useState(true);
  return (
    <div className={`p ${cls}`}>
      {ok && <img src={src} alt="" onError={() => setOk(false)} />}
      <span>{src.replace('/assets/', 'public/assets/')}</span>
    </div>
  );
}

export default function About() {
  const [first] = SITE.name.split(' ');
  return (
    <section id="about" className="alt">
      <div className="wrap about">
        <Reveal className="about-l">
          <BigTitle eyebrow="Хто я" lines={[{ text: 'Привіт,', v: 'solid' }, { text: `я ${first}`, v: 'serif', indent: 8 }]} />
          <div className="photos">
            <Photo src="/assets/about-1.jpg" cls="p1" />
            <Photo src="/assets/about-2.jpg" cls="p2" />
            <Photo src="/assets/about-3.jpg" cls="p3" />
          </div>
        </Reveal>
        <Reveal className="about-r">
          <p className="lead">Я front-end розробниця з full-stack навичками. Роблю інтерфейси, які приємно використовувати, і підключаю їх до справжнього бекенду.</p>
          <p>Навчаюсь, будую власні продукти й беру проєкти від лендінгів до повноцінних застосунків. Мені подобається, коли дизайн і код працюють разом: чітка типографіка, помірні анімації, швидке завантаження й жодного зайвого шуму.</p>
          <p>Працюю напряму: ви спілкуєтесь зі мною, а не з менеджером, тому всі правки й питання вирішуються швидко.</p>
          <ul className="stack">{TOOLS.map((t) => <li key={t}>{t}</li>)}</ul>
        </Reveal>
      </div>
    </section>
  );
}
