'use strict';
/**
 * Розбір виписок CSV (Monobank, ПриватБанк, довільні файли).
 * Чисті функції без доступу до БД — їх легко перевіряти окремо.
 */

const MAX_ROWS = 2000;

function detectDelimiter(text) {
  const firstLine = text.split(/\r?\n/).find((l) => l.trim()) || '';
  let best = ',';
  let bestCount = -1;
  for (const d of [';', ',', '\t']) {
    let count = 0;
    let inQuotes = false;
    for (const ch of firstLine) {
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === d && !inQuotes) count += 1;
    }
    if (count > bestCount) { best = d; bestCount = count; }
  }
  return best;
}

/** CSV → масив рядків-масивів. Підтримує лапки, подвоєні лапки та переноси рядків у полях. */
function parseCsv(input) {
  const text = String(input ?? '').replace(/^﻿/, '');
  const delim = detectDelimiter(text);
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i += 1; } else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell); cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell); cell = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

const norm = (s) => String(s ?? '').toLowerCase().replace(/[ "'’]/g, ' ').replace(/\s+/g, ' ').trim();

const SYNONYMS = {
  date: ['дата і час операції', 'дата i час операції', 'дата операції', 'дата транзакції', 'дата проведення', 'дата та час', 'дата', 'date'],
  desc: ['деталі операції', 'опис операції', 'призначення платежу', 'призначення', 'description', 'details', 'merchant', 'опис', 'назва', 'коментар'],
  amount: ['сума в валюті картки', 'сума у валюті картки', 'сума в валюті рахунку', 'сума операції', 'amount', 'сума', 'sum'],
  debit: ['дебет', 'списання', 'витрати', 'витрата', 'debit'],
  credit: ['кредит', 'надходження', 'зарахування', 'доходи', 'дохід', 'credit'],
  category: ['категорія', 'category'],
};

function findColumns(header) {
  const h = header.map(norm);
  const cols = {};
  for (const [field, syns] of Object.entries(SYNONYMS)) {
    for (const syn of syns) {
      const idx = h.findIndex((x, i) => !Object.values(cols).includes(i) && (x === syn || (syn.length >= 10 && x.startsWith(syn))));
      if (idx !== -1) { cols[field] = idx; break; }
    }
  }
  return cols;
}

const isRealDate = (y, m, d) => {
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};

/** 21.11.2026 14:05:00, 21/11/2026, 2026-11-21 → 2026-11-21 (або null) */
function parseDate(value) {
  const s = String(value ?? '').trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  let y; let mo; let d;
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; } else {
    m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})/);
    if (!m) return null;
    d = +m[1]; mo = +m[2]; y = +m[3];
  }
  if (!isRealDate(y, mo, d)) return null;
  return `${String(y).padStart(4, '0')}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** "−1 200,50" / "(1,200.50)" / "-1200.5 UAH" → число зі знаком (або NaN) */
function parseAmount(value) {
  let s = String(value ?? '').trim();
  if (!s) return NaN;
  let negative = false;
  if (/^\(.*\)$/.test(s)) { negative = true; s = s.slice(1, -1); }
  s = s.replace(/[−–—]/g, '-').replace(/[\s ]/g, '').replace(/[^\d.,-]/g, '');
  if (s.startsWith('-')) { negative = !negative; s = s.slice(1); }
  if (!s || s.includes('-')) return NaN;
  const lastDot = s.lastIndexOf('.');
  const lastComma = s.lastIndexOf(',');
  if (lastDot !== -1 && lastComma !== -1) {
    const dec = lastDot > lastComma ? '.' : ',';
    s = s.split(dec === '.' ? ',' : '.').join('');
    if (dec === ',') s = s.replace(',', '.');
  } else if (lastComma !== -1) {
    s = /,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  }
  const n = Number(s);
  if (!Number.isFinite(n)) return NaN;
  return negative ? -n : n;
}

/**
 * Розпізнає виписку. Повертає { rows, skipped, columns } або { error }.
 * row: { line, date, description, amount (>0), type ('INCOME'|'EXPENSE'), rawCategory }
 */
function parseStatement(text) {
  const table = parseCsv(text);
  if (table.length < 2) return { error: 'Файл порожній або містить лише заголовок' };

  let headerIdx = -1;
  let cols = {};
  for (let i = 0; i < Math.min(table.length, 12); i += 1) {
    const c = findColumns(table[i]);
    if (c.date !== undefined && (c.amount !== undefined || c.debit !== undefined || c.credit !== undefined)) {
      headerIdx = i; cols = c; break;
    }
  }
  if (headerIdx === -1) {
    return { error: 'Не вдалося знайти стовпці «Дата» та «Сума». Перевірте заголовки першого рядка (наприклад: Дата, Опис, Сума)' };
  }

  const rows = [];
  const skipped = [];
  for (let i = headerIdx + 1; i < table.length; i += 1) {
    const line = i + 1;
    const r = table[i];
    if (rows.length >= MAX_ROWS) { skipped.push({ line, reason: `Забагато рядків (максимум ${MAX_ROWS})` }); break; }
    const date = parseDate(r[cols.date]);
    if (!date) { skipped.push({ line, reason: 'Некоректна дата' }); continue; }

    let signed = NaN;
    if (cols.amount !== undefined) signed = parseAmount(r[cols.amount]);
    if (!Number.isFinite(signed) || signed === 0) {
      const debit = cols.debit !== undefined ? Math.abs(parseAmount(r[cols.debit])) : 0;
      const credit = cols.credit !== undefined ? Math.abs(parseAmount(r[cols.credit])) : 0;
      if (debit > 0) signed = -debit; else if (credit > 0) signed = credit;
    }
    if (!Number.isFinite(signed) || signed === 0) { skipped.push({ line, reason: 'Некоректна або нульова сума' }); continue; }

    rows.push({
      line,
      date,
      description: String(cols.desc !== undefined ? r[cols.desc] ?? '' : '').replace(/\s+/g, ' ').trim().slice(0, 255),
      amount: Math.round(Math.abs(signed) * 100) / 100,
      type: signed < 0 ? 'EXPENSE' : 'INCOME',
      rawCategory: cols.category !== undefined ? String(r[cols.category] ?? '').trim() : '',
    });
  }
  if (!rows.length) return { error: 'У файлі немає жодної придатної операції', skipped };
  return { rows, skipped, columns: cols };
}

/**
 * Підбирає категорію: спершу за стовпцем «Категорія» з файлу, потім за ключовими словами в описі.
 * categories: [{category_id,name,type}], rules: [{keyword, category_id}]
 */
function suggestCategory(row, categories, rules) {
  const byId = new Map(categories.map((c) => [c.category_id, c]));
  if (row.rawCategory) {
    const wanted = norm(row.rawCategory);
    const hit = categories.find((c) => norm(c.name) === wanted && c.type === row.type);
    if (hit) return hit.category_id;
  }
  const text = norm(row.description);
  let best = null;
  for (const rule of rules) {
    const kw = norm(rule.keyword);
    if (!kw || !text.includes(kw)) continue;
    const cat = byId.get(rule.category_id);
    if (!cat || cat.type !== row.type) continue;
    if (!best || kw.length > best.len) best = { len: kw.length, id: cat.category_id };
  }
  return best ? best.id : null;
}

module.exports = { parseCsv, parseStatement, parseDate, parseAmount, suggestCategory, MAX_ROWS };
