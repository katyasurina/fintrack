/* ✏️ ТУТ ТИ МІНЯЄШ СВОЇ ДАНІ. Порожній рядок "" = посилання ховається. */
export interface SiteConfig {
  name: string;
  role: string;
  email: string;
  telegram: string;
  instagram: string;
  github: string;
  linkedin: string;
  dribbble: string;
  behance: string;
  city: string;
  timezone: string;
  hours: string;
  year: number;
}

export const SITE: SiteConfig = {
  name: 'Катерина Суріна', // ← перевір, як писати ім'я
  role: 'Front-end розробниця',
  email: 'surinakatya4@gmail.com',
  telegram: '', // напр. https://t.me/твій_нік
  instagram: '',
  github: 'https://github.com/katyasurina',
  linkedin: '',
  dribbble: '',
  behance: '',
  city: 'Київ',
  timezone: 'Europe/Kyiv',
  hours: '9:00 — 20:00',
  year: 2026,
};

export const SOCIALS: { label: string; href: string }[] = [
  { label: 'Telegram', href: SITE.telegram },
  { label: 'Email', href: SITE.email ? `mailto:${SITE.email}` : '' },
  { label: 'GitHub', href: SITE.github },
  { label: 'LinkedIn', href: SITE.linkedin },
  { label: 'Dribbble', href: SITE.dribbble },
  { label: 'Behance', href: SITE.behance },
  { label: 'Instagram', href: SITE.instagram },
].filter((s) => s.href);

/** Головне посилання для кнопок «Написати» */
export const CONTACT_HREF = SITE.telegram || (SITE.email ? `mailto:${SITE.email}` : '#contact');
