import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { buildForecast } = require('../forecast');

const input = (over = {}) => ({
  day: 10,
  daysInMonth: 30,
  incomeToDate: 0,
  expenseToDate: 1000,
  recurringExpenseToDate: 0,
  upcomingExpense: 0,
  upcomingIncome: 0,
  prevExpense: 0,
  spentToday: 0,
  available: 10000,
  budgetRemaining: null,
  ...over,
});

describe('buildForecast', () => {
  it('рахує середньодобові витрати без регулярних платежів', () => {
    const f = buildForecast(input({ expenseToDate: 1500, recurringExpenseToDate: 500 }));
    expect(f.avg_daily).toBe(100); // (1500 - 500) / 10 днів
  });

  it('прогнозує витрати та баланс до кінця місяця', () => {
    const f = buildForecast(input({ upcomingExpense: 200, upcomingIncome: 500 }));
    // avgDaily = 100, лишилось 20 днів
    expect(f.projected_expense).toBe(1000 + 100 * 20 + 200);
    expect(f.projected_balance).toBe(10000 - 100 * 20 - 200 + 500);
  });

  it('рахує денний ліміт за бюджетами, якщо вони є', () => {
    const f = buildForecast(input({ budgetRemaining: 2100, spentToday: 20 }));
    expect(f.days_left).toBe(21); // включно із сьогоднішнім днем
    expect(f.safe_source).toBe('budgets');
    expect(f.safe_daily).toBe(100);
    expect(f.left_today).toBe(80);
  });

  it('без бюджетів бере доступні кошти за мінусом майбутніх витрат', () => {
    const f = buildForecast(input({ available: 2200, upcomingExpense: 100 }));
    expect(f.safe_source).toBe('balance');
    expect(f.safe_daily).toBe(100);
  });

  it('без бюджетів і коштів ліміт не визначений', () => {
    const f = buildForecast(input({ available: 0 }));
    expect(f.safe_daily).toBeNull();
    expect(f.left_today).toBeNull();
  });

  it('рівень danger, якщо коштів може не вистачити', () => {
    const f = buildForecast(input({ available: 500, expenseToDate: 3000 }));
    expect(f.level).toBe('danger');
    expect(f.headline).toMatch(/не вистачити/);
  });

  it('рівень danger, якщо сьогодні перевищено денний ліміт', () => {
    const f = buildForecast(input({ budgetRemaining: 2100, spentToday: 150 }));
    expect(f.level).toBe('danger');
    expect(f.headline).toMatch(/денний ліміт/);
  });

  it('рівень warn, якщо витрати швидші за минулий місяць більш ніж на 10%', () => {
    const f = buildForecast(input({ prevExpense: 2000, available: 100000 }));
    expect(f.level).toBe('warn');
    expect(f.pace_pct).toBe(50); // прогноз 3000 проти 2000
  });

  it('рівень good, коли темп у нормі', () => {
    const f = buildForecast(input({ prevExpense: 5000, available: 100000 }));
    expect(f.level).toBe('good');
  });

  it('на останній день місяця немає днів після сьогодні', () => {
    const f = buildForecast(input({ day: 30 }));
    expect(f.days_left).toBe(1);
    expect(f.projected_expense).toBe(1000);
  });
});
