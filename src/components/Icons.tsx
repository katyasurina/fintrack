const base = { width: 28, height: 28, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const ICONS = [
  <svg key="0" {...base}><rect x="3" y="4" width="18" height="14" rx="1.5" /><path d="M3 8h18M8 21h8M12 18v3" /></svg>,
  <svg key="1" {...base}><rect x="3" y="3" width="8" height="8" /><rect x="13" y="3" width="8" height="8" /><rect x="3" y="13" width="8" height="8" /><path d="M17 13v8M13 17h8" /></svg>,
  <svg key="2" {...base}><path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16" /></svg>,
  <svg key="3" {...base}><path d="M12 3l2.4 5.2L20 9l-4 4 1 5.6L12 16l-5 2.6L8 13 4 9l5.6-.8z" /></svg>,
  <svg key="4" {...base}><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" /><path d="M18 3v4h-4M6 21v-4h4" /></svg>,
];

export const SOCIAL_ICONS: Record<string, JSX.Element> = {
  Telegram: <svg {...base}><path d="M21 4L3 11l6 2 2 6 3-4 5 3z" /></svg>,
  Email: <svg {...base}><rect x="3" y="5" width="18" height="14" rx="1.5" /><path d="M3 7l9 6 9-6" /></svg>,
  GitHub: <svg {...base}><path d="M9 19c-4 1-4-2-6-2m12 4v-3.5c0-1 .1-1.4-.5-2 2.800-.3 5.500-1.400 5.500-6a4.600 4.600 0 0 0-1.300-3.200 4.200 4.200 0 0 0-.1-3.200s-1-.3-3.400 1.300a11.700 11.700 0 0 0-6.200 0C6.600 2.800 5.600 3.100 5.600 3.100a4.200 4.200 0 0 0-.1 3.200A4.600 4.600 0 0 0 4.200 9.500c0 4.600 2.700 5.700 5.500 6-.6.600-.6 1.200-.5 2V21" /></svg>,
  LinkedIn: <svg {...base}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 11v6M8 7.500v.01M12 17v-6m0 3c0-2 4-3 4 0v3" /></svg>,
  Instagram: <svg {...base}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.500 6.500v.01" /></svg>,
  Dribbble: <svg {...base}><circle cx="12" cy="12" r="9" /><path d="M3.500 10c6 .5 11-1 14-5M8 20c1-6 5-10 12-10M9 3.500c3 4 5 9 6 16" /></svg>,
  Behance: <svg {...base}><path d="M3 6h6a3 3 0 0 1 0 6H3zM3 12h7a3 3 0 0 1 0 6H3zM14 8h7M14 14a3.500 3.500 0 0 1 7 0h-7a3.500 3.500 0 0 0 6.500 1.500" /></svg>,
};
