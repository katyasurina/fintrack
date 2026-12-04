import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from './Button';
import { CONTACT_HREF } from '../data/site';

export default function Nav({ solid }: { solid: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      setHidden(y > last.current && y > 400);
      last.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cls = ['nav', scrolled || solid ? 'scrolled' : '', hidden && !open ? 'hide' : '', open ? 'open' : ''].join(' ');
  const close = () => setOpen(false);

  return (
    <header className={cls}>
      <div className="wrap">
        {solid ? (
          <Link to="/#works" className="logo" onClick={close}>
            <span>← Усі роботи</span>
          </Link>
        ) : (
          <span className="logo-sp" aria-hidden="true" />
        )}
        <ul>
          {[
            ['/#works', 'Роботи'],
            ['/#services', 'Послуги'],
            ['/#about', 'Про мене'],
            ['/#faq', 'FAQ'],
          ].map(([to, label]) => (
            <li key={to}>
              <Link to={to} onClick={close}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <Button className="write" href={CONTACT_HREF.startsWith('#') ? '/#contact' : CONTACT_HREF}>
          Написати
        </Button>
        <button className="burger" aria-label="Меню" onClick={() => setOpen((o) => !o)}>
          <span />
        </button>
      </div>
    </header>
  );
}
