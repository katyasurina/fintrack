import { useEffect } from 'react';
import Hero from '../components/Hero';
import Works from '../components/Works';
import Services from '../components/Services';
import Process from '../components/Process';
import About from '../components/About';
import Faq from '../components/Faq';
import ScrollMarquee from '../components/ScrollMarquee';
import { SITE } from '../data/site';

export default function Home() {
  useEffect(() => {
    document.title = `${SITE.name} — ${SITE.role}`;
  }, []);
  return (
    <main>
      <Hero />
      <Works />
      <Services />
      <Process />
      <ScrollMarquee a="ДИЗАЙН" b="Код і анімації" />
      <About />
      <Faq />
    </main>
  );
}
