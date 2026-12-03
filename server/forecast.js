'use strict';
/**
 * Прогноз місяця та «скільки можна витратити сьогодні».
 * Чиста функція: усі дані приходять параметрами, тому розрахунок легко перевірити.
 */
const round = (n) => Math.round((Number(n) || 0) * 100) / 100;

function buildForecast(i) {
  const day = i.day;
  const dim = i.daysInMonth;
  const daysAfterToday = Math.max(dim - day, 0);
  const daysLeft = daysAfterToday + 1; // включно із сьогоднішнім днем

  // Звичайні (непланові) витрати: без регулярних платежів, які вже списані цього місяця
  const variableToDate = Math.max(i.expenseToDate - i.recurringExpenseToDate, 0);
  const avgDaily = day > 0 ? variableToDate / day : 0;

  const projectedExpense = i.expenseToDate + avgDaily * daysAfterToday + i.upcomingExpense;
  const projectedBalance = i.available - avgDaily * daysAfterToday - i.upcomingExpense + i.upcomingIncome;

  // «Можна витратити сьогодні»: за бюджетами, якщо вони є, інакше з доступних коштів
  let safeDaily = null;
  let source = null;
  if (i.budgetRemaining !== null && i.budgetRemaining !== undefined) {
    safeDaily = i.budgetRemaining / daysLeft;
    source = 'budgets';
  } else if (i.available > 0 || i.upcomingExpense > 0) {
    safeDaily = Math.max(i.available - i.upcomingExpense, 0) / daysLeft;
    source = 'balance';
  }
  const leftToday = safeDaily === null ? null : safeDaily - i.spentToday;

  let level = 'good';
  let headline = 'Темп витрат у нормі';
  if (projectedBalance < 0) { level = 'danger'; headline = 'Коштів може не вистачити до кінця місяця'; }
  else if (leftToday !== null && leftToday < 0) { level = 'danger'; headline = 'Сьогодні вже перевищено денний ліміт'; }
  else if (i.prevExpense > 0 && projectedExpense > i.prevExpense * 1.1) { level = 'warn'; headline = 'Витрати йдуть швидше, ніж минулого місяця'; }
  else if (day < 3) { headline = 'Місяць тільки починається'; }

  return {
    day,
    days_in_month: dim,
    days_left: daysLeft,
    income_to_date: round(i.incomeToDate),
    expense_to_date: round(i.expenseToDate),
    avg_daily: round(avgDaily),
    upcoming_expense: round(i.upcomingExpense),
    upcoming_income: round(i.upcomingIncome),
    projected_expense: round(projectedExpense),
    projected_balance: round(projectedBalance),
    prev_expense: round(i.prevExpense),
    pace_pct: i.prevExpense > 0 ? Math.round(((projectedExpense - i.prevExpense) / i.prevExpense) * 100) : null,
    safe_daily: safeDaily === null ? null : round(safeDaily),
    safe_source: source,
    spent_today: round(i.spentToday),
    left_today: leftToday === null ? null : round(leftToday),
    available: round(i.available),
    level,
    headline,
  };
}

module.exports = { buildForecast };
