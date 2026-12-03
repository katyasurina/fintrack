'use strict';
const { occurrences, toISO, toDate } = require('./recurring');

const money = (n) => `${new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0))} ₴`;
const ORDER = { danger: 0, warn: 1, good: 2, info: 3 };

const prevMonth = (ym, back = 1) => {
  const d = new Date(`${ym}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - back);
  return d.toISOString().slice(0, 7);
};

/**
 * Збирає персональні підказки для користувача. query(sql, params) — виконавець запитів до БД.
 * Повертає масив { id, level: danger|warn|good|info, title, text, link }.
 */
async function buildInsights(query, uid) {
  const out = [];
  const today = (await query('SELECT CURRENT_DATE::text AS d')).rows[0].d;
  const thisMonth = today.slice(0, 7);

  const [budgets, unusual, goals, months, recurring] = await Promise.all([
    query(
      `SELECT b.budget_id, c.name AS category, b.limit_amount, b.period_end,
              COALESCE((SELECT SUM(t.amount) FROM transactions t JOIN accounts a ON a.account_id = t.account_id
                        WHERE a.user_id = b.user_id AND t.category_id = b.category_id
                          AND t.transaction_date BETWEEN b.period_start AND b.period_end), 0) AS spent
       FROM budgets b JOIN categories c ON c.category_id = b.category_id
       WHERE b.user_id = $1 AND CURRENT_DATE BETWEEN b.period_start AND b.period_end`,
      [uid]
    ),
    query(
      `WITH recent AS (
         SELECT t.transaction_id, t.amount, t.description, t.transaction_date::text AS date, t.category_id, c.name AS category
         FROM transactions t JOIN accounts a ON a.account_id = t.account_id JOIN categories c ON c.category_id = t.category_id
         WHERE a.user_id = $1 AND c.type = 'EXPENSE' AND t.recurring_id IS NULL AND c.name <> 'Заощадження'
           AND t.transaction_date >= CURRENT_DATE - 7
       ), hist AS (
         SELECT t.category_id, AVG(t.amount) AS avg_amt, COUNT(*) AS n
         FROM transactions t JOIN accounts a ON a.account_id = t.account_id JOIN categories c ON c.category_id = t.category_id
         WHERE a.user_id = $1 AND c.type = 'EXPENSE' AND t.transaction_date BETWEEN CURRENT_DATE - 150 AND CURRENT_DATE - 8
         GROUP BY t.category_id HAVING COUNT(*) >= 3
       )
       SELECT r.*, h.avg_amt FROM recent r JOIN hist h ON h.category_id = r.category_id
       WHERE r.amount >= h.avg_amt * 2.5 AND r.amount >= 300
       ORDER BY r.amount / h.avg_amt DESC LIMIT 2`,
      [uid]
    ),
    query(
      `SELECT title, target_amount, current_amount, deadline::text AS deadline
       FROM goals WHERE user_id = $1 AND goal_status = 'ACTIVE' ORDER BY priority, deadline NULLS LAST`,
      [uid]
    ),
    query(
      `SELECT ym, type, category, SUM(total) AS total FROM view_monthly_category_totals
       WHERE user_id = $1 AND ym >= $2 AND ym < $3 AND currency = 'UAH'
       GROUP BY ym, type, category`,
      [uid, prevMonth(thisMonth, 2), thisMonth]
    ),
    query(
      `SELECT r.recurring_id, r.title, r.amount, r.frequency, r.next_date::text AS next_date,
              r.end_date::text AS end_date, r.is_active, c.type
       FROM recurring_payments r JOIN categories c ON c.category_id = r.category_id
       WHERE r.user_id = $1 AND r.is_active`,
      [uid]
    ),
  ]);

  // 1. Бюджети
  for (const b of budgets.rows) {
    const pct = Math.round((b.spent / b.limit_amount) * 100);
    if (pct >= 100) {
      out.push({ id: `budget-${b.budget_id}`, level: 'danger', title: `Бюджет «${b.category}» перевищено`,
        text: `Витрачено ${money(b.spent)} з ліміту ${money(b.limit_amount)} (${pct}%). Перевищення: ${money(b.spent - b.limit_amount)}.`, link: '/app/budgets' });
    } else if (pct >= 80) {
      out.push({ id: `budget-${b.budget_id}`, level: 'warn', title: `Бюджет «${b.category}»: вже ${pct}%`,
        text: `Залишилось ${money(b.limit_amount - b.spent)} до кінця періоду.`, link: '/app/budgets' });
    }
  }

  // 2. Незвично велика витрата
  for (const u of unusual.rows) {
    out.push({ id: `unusual-${u.transaction_id}`, level: 'warn', title: `Незвична витрата: ${u.category}`,
      text: `${money(u.amount)}${u.description ? ` («${u.description}»)` : ''}, це в ${(u.amount / u.avg_amt).toFixed(1)} раза більше за ваш звичайний чек (${money(u.avg_amt)}).`, link: '/app/transactions' });
  }

  // 3. Цілі
  for (const g of goals.rows.slice(0, 4)) {
    const left = g.target_amount - g.current_amount;
    const pct = (g.current_amount / g.target_amount) * 100;
    if (left <= 0) continue;
    if (pct >= 90) {
      out.push({ id: `goal-near-${g.title}`, level: 'good', title: `Ціль «${g.title}» майже досягнута`,
        text: `Лишилось відкласти ${money(left)}: ви вже зібрали ${Math.round(pct)}%.`, link: '/app/goals' });
    } else if (g.deadline) {
      const days = Math.round((toDate(g.deadline) - toDate(today)) / 86400000);
      if (days >= 0 && days <= 60) {
        const perMonth = left / Math.max(days / 30, 1);
        out.push({ id: `goal-dl-${g.title}`, level: 'info', title: `Ціль «${g.title}»: ${days} дн. до дедлайну`,
          text: `Щоб встигнути, відкладайте приблизно ${money(perMonth)} на місяць. Ще не вистачає ${money(left)}.`, link: '/app/goals' });
      }
    }
  }

  // 4. Зміни по категоріях і норма заощаджень за два останні повні місяці
  const last = prevMonth(thisMonth, 1);
  const before = prevMonth(thisMonth, 2);
  const get = (ym, type, cat) => Number(months.rows.find((r) => r.ym === ym && r.type === type && r.category === cat)?.total || 0);
  const lastExp = months.rows.filter((r) => r.ym === last && r.type === 'EXPENSE');
  let worst = null;
  for (const r of lastExp) {
    const prev = get(before, 'EXPENSE', r.category);
    const diff = Number(r.total) - prev;
    if (prev > 0 && diff >= 500 && diff / prev >= 0.3 && (!worst || diff > worst.diff)) worst = { category: r.category, diff, pct: Math.round((diff / prev) * 100) };
  }
  if (worst) {
    out.push({ id: 'mom-category', level: 'warn', title: `Витрати на «${worst.category}» зросли на ${worst.pct}%`,
      text: `Минулого місяця на ${money(worst.diff)} більше, ніж місяцем раніше.`, link: '/app' });
  }
  const income = months.rows.filter((r) => r.ym === last && r.type === 'INCOME').reduce((s, r) => s + Number(r.total), 0);
  const expense = lastExp.reduce((s, r) => s + Number(r.total), 0);
  if (income > 0) {
    const rate = Math.round(((income - expense) / income) * 100);
    if (rate >= 20) out.push({ id: 'savings-good', level: 'good', title: `Минулого місяця ви відклали ${rate}% доходу`, text: `Це ${money(income - expense)}. Гарний темп, так тримати.`, link: '/app' });
    else if (rate < 0) out.push({ id: 'savings-bad', level: 'danger', title: 'Витрати минулого місяця перевищили доходи', text: `Мінус ${money(expense - income)}. Перегляньте бюджети та регулярні платежі.`, link: '/app/budgets' });
  }

  // 5. Платежі, які спишуться найближчим часом
  const to = toISO(new Date(toDate(today).getTime() + 7 * 86400000));
  const soon = [];
  for (const p of recurring.rows) {
    if (p.type !== 'EXPENSE') continue;
    for (const d of occurrences(p, today, to)) soon.push({ date: d, amount: Number(p.amount) });
  }
  if (soon.length) {
    out.push({ id: 'recurring-soon', level: 'info', title: `Найближчі 7 днів: ${soon.length} ${soon.length === 1 ? 'платіж' : 'платежі'}`,
      text: `Спишеться разом ${money(soon.reduce((s, x) => s + x.amount, 0))}. Переконайтеся, що коштів вистачає.`, link: '/app/recurring' });
  }

  return out.sort((a, b) => ORDER[a.level] - ORDER[b.level]).slice(0, 6);
}

module.exports = { buildInsights, money };
