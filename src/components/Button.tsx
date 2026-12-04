import { useRef } from 'react';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  solid?: boolean;
  children: ReactNode;
  arrow?: string;
}

/** Кнопка, що злегка «тягнеться» до курсора */
export default function Button({ href, solid, children, arrow = '↗', className = '', ...rest }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (e: React.MouseEvent) => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.15}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
  };
  const leave = () => ref.current && (ref.current.style.transform = '');
  const cls = `btn ${solid ? 'solid' : ''} ${className}`;
  const inner = (
    <>
      {children} <span className="arr">{arrow}</span>
    </>
  );
  const external = /^(https?:|mailto:)/.test(href);
  if (external)
    return (
      <a ref={ref} className={cls} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener" onMouseMove={move} onMouseLeave={leave} {...rest}>
        {inner}
      </a>
    );
  return (
    <Link ref={ref} className={cls} to={href} onMouseMove={move} onMouseLeave={leave}>
      {inner}
    </Link>
  );
}
