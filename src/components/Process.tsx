import { STEPS } from '../data/content';
import Reveal from './Reveal';
import BigTitle from './BigTitle';
import StepVisual from './StepVisual';

export default function Process() {
  return (
    <section id="process">
      <div className="wrap">
        <div className="sec-head">
          <BigTitle eyebrow="Як я працюю" lines={[{ text: 'Від першої', v: 'solid' }, { text: 'розмови', v: 'serif', indent: 12 }, { text: 'до запуску', v: 'outline' }]} />
          <Reveal className="head-side"><p>Створюємо проєкт поетапно: від розмови про задачу до запуску сайту й підтримки після нього.</p></Reveal>
        </div>
        <div className="steps">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={(i % 2) * 0.08} className={`step ${i === STEPS.length - 1 ? 'last' : ''}`}>
              <div className="vis"><StepVisual kind={i} /></div>
              <div className="txt">
                <span className="no">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
