import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { addMonths, nextDate, occurrences, monthlyCost, lastDayOfMonth } = require('../recurring');

describe('addMonths', () => {
  it('додає місяць у звичайному випадку', () => {
    expect(addMonths('2026-03-15', 1)).toBe('2026-04-15');
  });

  it('31 січня + 1 міс = 28 лютого (не високосний рік)', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
  });

  it('31 січня + 1 міс = 29 лютого (високосний рік)', () => {
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
  });

  it('переходить через кінець року', () => {
    expect(addMonths('2026-12-10', 2)).toBe('2027-02-10');
  });
});

describe('nextDate', () => {
  it('WEEKLY додає 7 днів', () => {
    expect(nextDate('2026-12-28', 'WEEKLY')).toBe('2027-01-04');
  });

  it('MONTHLY додає місяць', () => {
    expect(nextDate('2026-05-20', 'MONTHLY')).toBe('2026-06-20');
  });

  it('YEARLY додає 12 місяців, а 29 лютого стає 28-м', () => {
    expect(nextDate('2028-02-29', 'YEARLY')).toBe('2029-02-28');
  });
});

describe('occurrences', () => {
  const base = { is_active: true, next_date: '2026-01-10', frequency: 'MONTHLY', end_date: null };

  it('повертає дати в межах проміжку включно', () => {
    expect(occurrences(base, '2026-02-01', '2026-04-30')).toEqual(['2026-02-10', '2026-03-10', '2026-04-10']);
  });

  it('неактивний платіж не дає жодних дат', () => {
    expect(occurrences({ ...base, is_active: false }, '2026-01-01', '2026-12-31')).toEqual([]);
  });

  it('зупиняється на end_date', () => {
    const p = { ...base, end_date: '2026-03-10' };
    expect(occurrences(p, '2026-01-01', '2026-12-31')).toEqual(['2026-01-10', '2026-02-10', '2026-03-10']);
  });

  it('тижневий платіж рахується кожні 7 днів', () => {
    const p = { ...base, frequency: 'WEEKLY', next_date: '2026-06-01' };
    expect(occurrences(p, '2026-06-01', '2026-06-22')).toEqual(['2026-06-01', '2026-06-08', '2026-06-15', '2026-06-22']);
  });
});

describe('monthlyCost', () => {
  it('місячний платіж лишається як є', () => {
    expect(monthlyCost({ amount: 300, frequency: 'MONTHLY' })).toBe(300);
  });

  it('річний ділиться на 12', () => {
    expect(monthlyCost({ amount: 1200, frequency: 'YEARLY' })).toBe(100);
  });

  it('тижневий множиться на 52 і ділиться на 12', () => {
    expect(monthlyCost({ amount: 120, frequency: 'WEEKLY' })).toBeCloseTo(520, 5);
  });

  it('некоректна сума дає 0', () => {
    expect(monthlyCost({ amount: 'abc', frequency: 'MONTHLY' })).toBe(0);
  });
});

describe('lastDayOfMonth', () => {
  it('повертає останній день місяця', () => {
    expect(lastDayOfMonth('2026-02-10')).toBe('2026-02-28');
    expect(lastDayOfMonth('2026-12-01')).toBe('2026-12-31');
  });
});
