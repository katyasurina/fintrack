import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

interface Props {
  text: string;
  /** затримка перед першою літерою */
  delay?: number;
  /** крок між літерами (зліва направо) */
  step?: number;
  /** запускати при появі у viewport, а не одразу */
  inView?: boolean;
  className?: string;
}

/** Текст, у якого літери по черзі виїжджають знизу зліва направо */
export default function SplitChars({ text, delay = 0, step = 0.06, inView = false, className }: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  // спостерігаємо за нерухомою обгорткою, а не за літерами, що самі виїжджають
  const seen = useInView(ref, { once: true, margin: '0px 0px -8% 0px' });
  const show = inView ? seen : true;
  return (
    <span ref={ref} className={`chars ${className ?? ''}`} aria-label={text}>
      {Array.from(text).map((c, i) => (
        <span className="ch-mask" key={i} aria-hidden="true">
          <motion.span
            className="ch"
            initial={reduce ? false : { y: '115%', rotate: 9, opacity: 0 }}
            animate={show ? { y: '0%', rotate: 0, opacity: 1 } : undefined}
            transition={{ duration: 0.95, delay: delay + i * step, ease: [0.22, 1, 0.36, 1] }}
          >
            {c === ' ' ? ' ' : c}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
