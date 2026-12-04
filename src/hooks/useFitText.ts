import { useLayoutEffect, useRef } from 'react';

interface Opts {
  /** частка ширини контейнера, яку займає текст */
  fill?: number;
  /** верхня межа розміру шрифту в px (напр. від висоти екрана) */
  max?: () => number;
}

const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;

/** Відступи від краю рамки до самого малюнка першої/останньої літери (при розмірі 100px) */
function bearings(el: HTMLElement) {
  const ctx = canvas?.getContext('2d');
  const text = (el.textContent ?? '').trim();
  if (!ctx || !text) return { l: 0, r: 0 };
  const cs = getComputedStyle(el);
  const upper = cs.textTransform === 'uppercase';
  const t = upper ? text.toUpperCase() : text;
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`;
  const first = ctx.measureText(t[0]);
  const last = ctx.measureText(t[t.length - 1]);
  return {
    l: Math.max(0, -first.actualBoundingBoxLeft),
    r: Math.max(0, last.width - last.actualBoundingBoxRight),
  };
}

/**
 * Підганяє font-size так, щоб ВИДИМИЙ текст (без порожніх полів шрифту) рівно займав ширину
 * контейнера. Працює з будь-яким шрифтом: перераховує після завантаження шрифтів і при ресайзі.
 */
export function useFitText<T extends HTMLElement>({ fill = 1, max }: Opts = {}) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    let lastW = -1;
    const fit = () => {
      lastW = parent.clientWidth;
      el.style.fontSize = '100px';
      el.style.marginLeft = '0';
      el.style.marginRight = '0';
      const w = el.offsetWidth;
      if (w <= 0) return;
      const { l, r } = bearings(el);
      const ink = Math.max(1, w - l - r);
      let size = ((parent.clientWidth * fill) / ink) * 100;
      if (max) size = Math.min(size, max());
      el.style.fontSize = `${size}px`;
      el.style.marginLeft = `${-l * (size / 100)}px`;
      el.style.marginRight = `${-r * (size / 100)}px`;
    };
    fit();
    const ro = new ResizeObserver(() => {
      if (parent.clientWidth !== lastW) fit();
    });
    ro.observe(parent);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [fill, max]);
  return ref;
}
