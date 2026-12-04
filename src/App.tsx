import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Nav from './components/Nav';
import ScrollProgress from './components/ScrollProgress';
import Contact from './components/Contact';
import Home from './pages/Home';
import Case from './pages/Case';
import NotFound from './pages/NotFound';

/** Скрол до якоря (#works) або вгору при зміні сторінки */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const first = useRef(true);
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    // при оновленні сторінки завжди починаємо з початку, а не з якоря в адресі
    if (first.current) {
      first.current = false;
      if (hash) {
        navigate({ pathname, hash: '' }, { replace: true });
        window.scrollTo(0, 0);
        return;
      }
    }
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth' }));
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, navigate]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const isCase = pathname.startsWith('/case');
  return (
    <>
      <ScrollProgress />
      <ScrollManager />
      <Nav solid={isCase} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/case/:slug" element={<Case />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Contact compact={isCase} />
    </>
  );
}
