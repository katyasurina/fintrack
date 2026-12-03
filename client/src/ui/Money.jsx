import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

/** Плавно «докручує» число до цільового значення (з поточного, а не з нуля). */
function useTween(target, enabled) {
  const reduce = useReducedMotion();
  const live = enabled && !reduce;
  const [value, setValue] = useState(live ? 0 : target);
  const prev = useRef(live ? 0 : target);

  useEffect(() => {
    if (!live) {
      prev.current = target;
      setValue(target);
      return undefined;
    }
    const controls = animate(prev.current, target, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        prev.current = v;
        setValue(v);
      },
    });
    return () => controls.stop();
  }, [target, live]);

  return value;
}

/** Сума: цілі гривні насичені, копійки приглушені. Розмір/колір — через className. */
export default function Money({ value = 0, currency = 'UAH', digits = 2, animated = false, className = '' }) {
  const shown = useTween(Number(value) || 0, animated);
  const parts = new Intl.NumberFormat('uk-UA', {
    style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits,
  }).formatToParts(shown);

  let main = '';
  let fraction = '';
  let symbol = '';
  for (const p of parts) {
    if (p.type === 'decimal' || p.type === 'fraction') fraction += p.value;
    else if (p.type === 'currency') symbol = p.value;
    else if (p.type !== 'literal') main += p.value;
  }

  return (
    <span className={`tabular tracking-tight ${className}`}>
      {main}
      {fraction && <span className="opacity-45">{fraction}</span>}
      {symbol && <span className="ml-1 align-baseline text-[0.5em] font-semibold opacity-60">{symbol}</span>}
    </span>
  );
}
