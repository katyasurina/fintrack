import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

/** Великі слова, які їдуть вбік разом зі скролом */
export default function ScrollMarquee({ a, b }: { a: string; b: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], ['6%', '-34%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-40%', '2%']);
  return (
    <div className="smq" ref={ref} aria-hidden="true">
      <motion.div className="smq-row" style={{ x: reduce ? 0 : x1 }}>{`${a} ✦ ${a} ✦ ${a} ✦ ${a}`}</motion.div>
      <motion.div className="smq-row outline" style={{ x: reduce ? 0 : x2 }}>{`${b} ✦ ${b} ✦ ${b} ✦ ${b}`}</motion.div>
    </div>
  );
}
