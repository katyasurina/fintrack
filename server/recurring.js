'use strict';
/** Допоміжні функції для регулярних платежів (дати рахуємо в UTC, як рядки YYYY-MM-DD). */

const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const toISO = (d) => d.toISOString().slice(0, 10);

/** Додає місяці так само, як PostgreSQL: 31 січня + 1 міс = 28/29 лютого. */
function addMonths(iso, n) {
  const d = toDate(iso);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return toISO(d);
}

function nextDate(iso, frequency) {
  if (frequency === 'WEEKLY') { const d = toDate(iso); d.setUTCDate(d.getUTCDate() + 7); return toISO(d); }
  if (frequency === 'YEARLY') return addMonths(iso, 12);
  return addMonths(iso, 1);
}

/** Дати майбутніх списань платежу у проміжку [from, to] (включно). */
function occurrences(payment, from, to) {
  if (!payment.is_active) return [];
  const out = [];
  let d = String(payment.next_date).slice(0, 10);
  const end = payment.end_date ? String(payment.end_date).slice(0, 10) : null;
  for (let guard = 0; guard < 400 && d <= to; guard += 1) {
    if (end && d > end) break;
    if (d >= from) out.push(d);
    d = nextDate(d, payment.frequency);
  }
  return out;
}

/** Скільки платіж коштує в середньому за місяць. */
function monthlyCost(payment) {
  const a = Number(payment.amount) || 0;
  if (payment.frequency === 'WEEKLY') return (a * 52) / 12;
  if (payment.frequency === 'YEARLY') return a / 12;
  return a;
}

const lastDayOfMonth = (iso) => {
  const d = toDate(iso);
  return toISO(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)));
};

module.exports = { addMonths, nextDate, occurrences, monthlyCost, lastDayOfMonth, toDate, toISO };
