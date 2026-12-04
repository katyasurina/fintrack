import { motion, useReducedMotion } from 'framer-motion';
import { SITE } from '../data/site';
import meUrl from '../assets/me.png';
import FitText from './FitText';
import SplitChars from './SplitChars';
import Ticker from './Ticker';

const vh = (k: number) => () => window.innerHeight * k;

export default function Hero() {
  const [first, ...rest] = SITE.name.split(' ');
  const last = rest.join(' ');
  const reduce = useReducedMotion();
  const fillLast = typeof window !== 'undefined' && window.innerWidth < 720 ? 0.94 : 0.74;

  return (
    <>
      <section className="hero" id="top">
        <div className="wrap hero-top">
          <span className="status fade"><i />Відкрита до проєктів</span>
          <span className="pill fade" style={{ animationDelay: '.15s' }}><code>&lt;/&gt;</code>{SITE.role}</span>
          <span className="status r" aria-hidden="true" />
        </div>

        <div className="wrap hero-stage">
          <div className="h-name behind">
            <FitText max={vh(0.34)}>
              <SplitChars text={first.toUpperCase()} delay={0.15} step={0.07} />
            </FitText>
          </div>

          {last && (
            <div className="h-name front">
              <FitText fill={fillLast} max={vh(0.42)}>
                <SplitChars text={last.toUpperCase()} delay={0.15 + first.length * 0.07 + 0.1} step={0.07} />
              </FitText>
            </div>
          )}

          <motion.img
            className="h-photo"
            src={meUrl}
            alt={SITE.name}
            initial={reduce ? false : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />


          <div className="h-left fade" style={{ animationDelay: '1.4s' }}>
            <span className="h-note">
              привіт, це я
              <svg viewBox="0 0 80 60" width="60" height="45" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M4 8 C 30 0, 62 14, 66 46" /><path d="M54 38 L66 48 L72 32" />
              </svg>
            </span>
            <p>Роблю сайти й веб-застосунки, які виглядають чітко, працюють швидко й не губляться на телефоні.</p>
          </div>

        </div>
      </section>
      <Ticker dark items={['Дизайн', 'Код', 'Анімації', 'React', 'Next.js', 'TypeScript', 'Full-stack']} />
    </>
  );
}
