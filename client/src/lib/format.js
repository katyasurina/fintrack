export const formatMoney = (value, currency = 'UAH', digits = 2) =>
  new Intl.NumberFormat('uk-UA', { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value ?? 0);

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase();

export const firstName = (name = '') => name.split(' ')[0] || '';

export const monthLabel = (ym, opts = { month: 'short' }) =>
  new Date(`${ym}-01T00:00:00`).toLocaleString('uk-UA', opts);

export const shortDate = (iso) =>
  new Date(`${String(iso).slice(0, 10)}T00:00:00`).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' });

export const fullDate = (iso) =>
  new Date(iso).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
