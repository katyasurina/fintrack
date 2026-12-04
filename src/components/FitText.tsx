import type { ReactNode } from 'react';
import { useFitText } from '../hooks/useFitText';

interface Props { children: ReactNode; className?: string; fill?: number; max?: () => number }

/** Блок, чий текст завжди розтягується на всю ширину контейнера */
export default function FitText({ children, className, fill, max }: Props) {
  const ref = useFitText<HTMLSpanElement>({ fill, max });
  return <span ref={ref} className={`fit ${className ?? ''}`}>{children}</span>;
}
