import { describe, it, expect } from 'vitest';
import { formatMoney, initials, firstName, shortDate } from './format.js';

// Intl використовує нерозривні пробіли, тому перед порівнянням замінюємо їх на звичайні
const plain = (s) => s.replace(/[  ]/g, ' ');

describe('formatMoney', () => {
  it('форматує суму в гривнях з двома знаками після коми', () => {
    const out = plain(formatMoney(1234.5));
    expect(out).toContain('1 234,50');
    expect(out).toContain('₴');
  });

  it('значення null або undefined показує як нуль', () => {
    expect(plain(formatMoney(null))).toContain('0,00');
    expect(plain(formatMoney(undefined))).toContain('0,00');
  });

  it('вміє працювати з іншою валютою та кількістю знаків', () => {
    const out = plain(formatMoney(10, 'USD', 0));
    expect(out).toContain('10');
    expect(out).toMatch(/USD|\$/);
  });
});

describe('initials', () => {
  it('бере перші літери двох перших слів', () => {
    expect(initials('Катерина Суріна')).toBe('КС');
  });

  it('ігнорує зайві пробіли та третє слово', () => {
    expect(initials('  ольга   іванівна  петренко ')).toBe('ОІ');
  });

  it('порожнє імʼя дає порожній рядок', () => {
    expect(initials()).toBe('');
  });
});

describe('firstName', () => {
  it('повертає перше слово', () => {
    expect(firstName('Катерина Суріна')).toBe('Катерина');
  });

  it('порожнє імʼя дає порожній рядок', () => {
    expect(firstName('')).toBe('');
  });
});

describe('shortDate', () => {
  it('показує день і скорочений місяць', () => {
    expect(shortDate('2026-11-21T10:00:00Z')).toMatch(/21/);
  });
});
