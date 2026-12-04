import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { parseCsv, parseStatement, parseDate, parseAmount, suggestCategory, MAX_ROWS } = require('../csv');

describe('parseDate', () => {
  it('розуміє формат ДД.ММ.РРРР з часом', () => {
    expect(parseDate('21.11.2026 14:05:00')).toBe('2026-11-21');
  });

  it('розуміє ISO та формат із косою рискою', () => {
    expect(parseDate('2026-11-21')).toBe('2026-11-21');
    expect(parseDate('5/3/2026')).toBe('2026-03-05');
  });

  it('відхиляє неіснуючі дати', () => {
    expect(parseDate('31.02.2026')).toBeNull();
    expect(parseDate('2026-13-01')).toBeNull();
  });

  it('відхиляє сміття та порожнє значення', () => {
    expect(parseDate('вчора')).toBeNull();
    expect(parseDate('')).toBeNull();
    expect(parseDate(undefined)).toBeNull();
  });
});

describe('parseAmount', () => {
  it.each([
    ['1200', 1200],
    ['-1 200,50', -1200.5],
    ['−350,25', -350.25],
    ['(1,200.50)', -1200.5],
    ['1.200,50', 1200.5],
    ['1,200.50', 1200.5],
    ['-1200.5 UAH', -1200.5],
    ['1,5', 1.5],
    ['1,500', 1500],
  ])('«%s» → %s', (input, expected) => {
    expect(parseAmount(input)).toBeCloseTo(expected, 5);
  });

  it('повертає NaN для порожнього і некоректного значення', () => {
    expect(parseAmount('')).toBeNaN();
    expect(parseAmount('abc')).toBeNaN();
    expect(parseAmount('12-34')).toBeNaN();
  });
});

describe('parseCsv', () => {
  it('автоматично визначає роздільник «;»', () => {
    expect(parseCsv('a;b;c\n1;2;3')).toEqual([['a', 'b', 'c'], ['1', '2', '3']]);
  });

  it('підтримує лапки, коми та переноси рядків усередині поля', () => {
    const rows = parseCsv('name,note\n"Іваненко, Іван","рядок1\nрядок2"');
    expect(rows[1]).toEqual(['Іваненко, Іван', 'рядок1\nрядок2']);
  });

  it('розуміє подвоєні лапки', () => {
    expect(parseCsv('a,b\n"he said ""hi""",2')[1][0]).toBe('he said "hi"');
  });

  it('пропускає порожні рядки та BOM', () => {
    expect(parseCsv('﻿a,b\n\n1,2\n')).toEqual([['a', 'b'], ['1', '2']]);
  });
});

describe('parseStatement', () => {
  it('розбирає виписку з одним стовпцем суми', () => {
    const csv = 'Дата і час операції;Деталі операції;Сума в валюті картки\n'
      + '21.11.2026 14:05:00;Сільпо;-250,40\n'
      + '22.11.2026 09:00:00;Зарплата;30000,00';
    const res = parseStatement(csv);
    expect(res.error).toBeUndefined();
    expect(res.rows).toHaveLength(2);
    expect(res.rows[0]).toMatchObject({ date: '2026-11-21', description: 'Сільпо', amount: 250.4, type: 'EXPENSE' });
    expect(res.rows[1]).toMatchObject({ date: '2026-11-22', amount: 30000, type: 'INCOME' });
  });

  it('розбирає виписку з окремими стовпцями дебету й кредиту', () => {
    const csv = 'Дата;Опис;Дебет;Кредит\n01.12.2026;Кава;80;\n02.12.2026;Повернення;;120';
    const res = parseStatement(csv);
    expect(res.rows.map((r) => [r.type, r.amount])).toEqual([['EXPENSE', 80], ['INCOME', 120]]);
  });

  it('пропускає некоректні рядки і пояснює причину', () => {
    const csv = 'Дата,Опис,Сума\n32.01.2026,Помилка,100\n05.01.2026,Нульова,0\n06.01.2026,Нормальна,-10';
    const res = parseStatement(csv);
    expect(res.rows).toHaveLength(1);
    expect(res.skipped.map((s) => s.reason)).toEqual(['Некоректна дата', 'Некоректна або нульова сума']);
  });

  it('повертає помилку, якщо немає потрібних стовпців', () => {
    expect(parseStatement('Ім\'я,Вік\nОля,18').error).toMatch(/Дата/);
  });

  it('повертає помилку для порожнього файлу', () => {
    expect(parseStatement('Дата,Сума').error).toMatch(/порожній/);
  });

  it(`обмежує імпорт до ${MAX_ROWS} рядків`, () => {
    const lines = ['Дата,Сума'];
    for (let i = 0; i < MAX_ROWS + 5; i += 1) lines.push('01.01.2026,-1');
    const res = parseStatement(lines.join('\n'));
    expect(res.rows).toHaveLength(MAX_ROWS);
    expect(res.skipped.at(-1).reason).toMatch(/Забагато/);
  });
});

describe('suggestCategory', () => {
  const categories = [
    { category_id: 1, name: 'Продукти', type: 'EXPENSE' },
    { category_id: 2, name: 'Кафе', type: 'EXPENSE' },
    { category_id: 3, name: 'Зарплата', type: 'INCOME' },
  ];
  const rules = [
    { keyword: 'сільпо', category_id: 1 },
    { keyword: 'кава', category_id: 2 },
    { keyword: 'сільпо кава', category_id: 2 },
  ];

  it('спершу бере категорію зі стовпця файлу', () => {
    const row = { type: 'EXPENSE', description: 'щось', rawCategory: 'кафе' };
    expect(suggestCategory(row, categories, rules)).toBe(2);
  });

  it('підбирає категорію за ключовим словом в описі', () => {
    const row = { type: 'EXPENSE', description: 'СІЛЬПО №12', rawCategory: '' };
    expect(suggestCategory(row, categories, rules)).toBe(1);
  });

  it('віддає перевагу довшому ключовому слову', () => {
    const row = { type: 'EXPENSE', description: 'Сільпо кава з собою', rawCategory: '' };
    expect(suggestCategory(row, categories, rules)).toBe(2);
  });

  it('не підставляє категорію іншого типу (дохід/витрата)', () => {
    const row = { type: 'INCOME', description: 'Сільпо', rawCategory: '' };
    expect(suggestCategory(row, categories, rules)).toBeNull();
  });

  it('повертає null, якщо збігів немає', () => {
    const row = { type: 'EXPENSE', description: 'невідомо', rawCategory: '' };
    expect(suggestCategory(row, categories, rules)).toBeNull();
  });
});
