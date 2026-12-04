import { useEffect, useState } from 'react';
import { SITE, SOCIALS } from '../data/site';
import { SOCIAL_ICONS } from './Icons';
import FitText from './FitText';
import SplitChars from './SplitChars';

function useClock() {
  const [t, setT] = useState('');
  useEffect(() => {
    const tick = () => {
      try {
        setT(new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit', timeZone: SITE.timezone }));
      } catch {
        setT('');
      }
    };
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export default function Contact({ compact }: { compact?: boolean }) {
  const time = useClock();
  const [first, ...rest] = SITE.name.split(' ');
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <div className="c-top">
          <h2>{compact ? 'Є ідея для проєкту? Напишіть мені' : 'Давайте створимо сайт для вашого бізнесу разом'}</h2>
          <div className="links">
            {SOCIALS.map((s) => (
              <a key={s.label} aria-label={s.label} title={s.label} href={s.href} target={s.href.startsWith('http') ? '_blank' : undefined} rel="noopener">
                {SOCIAL_ICONS[s.label]}
              </a>
            ))}
          </div>
        </div>
        <div className="big-name" aria-hidden="true">
          <div className="bn-line"><FitText><SplitChars text={first.toUpperCase()} inView step={0.07} /></FitText></div>
          {rest.length > 0 && <div className="bn-line"><FitText><SplitChars text={rest.join(' ').toUpperCase()} inView step={0.07} delay={0.5} /></FitText></div>}
        </div>
        <div className="foot-bar">
          <span>© {SITE.year} {SITE.name}</span>
          <span>{SITE.city}{time && `, ${time}`}</span>
          <span>Щодня {SITE.hours}</span>
        </div>
      </div>
    </footer>
  );
}
