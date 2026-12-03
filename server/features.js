'use strict';
/**
 * Нові можливості FinTrack: регулярні платежі, прогноз місяця, підказки та імпорт виписок CSV.
 * Підключається з server/index.js: register(app, { auth, wrap, HttpError, query, withTransaction, ... }).
 */
const { parseStatement, suggestCategory } = require('./csv');
const { occurrences, monthlyCost, lastDayOfMonth, toISO, toDate } = require('./recurring');
const { buildForecast } = require('./forecast');
const { buildInsights } = require('./insights');

const FREQ = ['WEEKLY', 'MONTHLY', 'YEARLY'];

function register(app, deps) {
  const { auth, wrap, HttpError, query, withTransaction, isDate, positive, str } = deps;

  /* ---------------- Автоматичне створення платежів, строк яких настав ---------------- */
  // Раз на добу на користувача (і після змін у платежах) викликаємо функцію БД process_recurring.
  const processedOn = new Map();
  const dayKey = () => new Date().toISOString().slice(0, 10);
  const runDue = wrap(async (req, _res, next) => {
    if (processedOn.get(req.uid) !== dayKey()) {
      await query('SELECT process_recurring($1, CURRENT_DATE)', [req.uid]);
      processedOn.set(req.uid, dayKey());
    }
    next();
  });
  // Спрацьовує перед основними маршрутами й передає керування далі (next('route'))
  app.get(['/api/summary', '/api/accounts', '/api/transactions', '/api/forecast', '/api/insights', '/api/budgets'],
    auth, runDue, (_req, _res, next) => next('route'));

  /* ---------------------------------- Регулярні платежі ---------------------------------- */
  const REC_SELECT = `
    SELECT r.recurring_id, r.title, r.amount, r.frequency, r.next_date, r.end_date, r.is_active,
           r.account_id, a.account_name, a.currency, r.category_id, c.name AS category, c.type
    FROM recurring_payments r
    JOIN accounts a   ON a.account_id  = r.account_id
    JOIN categories c ON c.category_id = r.category_id
    WHERE r.user_id = $1`;

  app.get('/api/recurring', auth, wrap(async (req, res) => {
    const { rows } = await query(`${REC_SELECT} ORDER BY r.is_active DESC, r.next_date, r.recurring_id`, [req.uid]);
    const active = rows.filter((r) => r.is_active);
    const sum = (type) => active.filter((r) => r.type === type).reduce((s, r) => s + monthlyCost(r), 0);
    res.json({
      items: rows,
      monthly_expense: Math.round(sum('EXPENSE') * 100) / 100,
      monthly_income: Math.round(sum('INCOME') * 100) / 100,
    });
  }));

  app.get('/api/recurring/upcoming', auth, wrap(async (req, res) => {
    const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 120);
    const today = (await query('SELECT CURRENT_DATE::text AS d')).rows[0].d;
    const to = toISO(new Date(toDate(today).getTime() + days * 86400000));
    const { rows } = await query(`${REC_SELECT} AND r.is_active`, [req.uid]);
    const items = [];
    for (const r of rows) {
      for (const date of occurrences(r, today, to)) {
        items.push({ recurring_id: r.recurring_id, date, title: r.title, amount: r.amount, type: r.type, category: r.category, currency: r.currency });
      }
    }
    items.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
    res.json(items.slice(0, 60));
  }));

  async function validatePayment(body, uid, { partial = false } = {}) {
    const out = {};
    if (!partial || body.title !== undefined) {
      out.title = str(body.title, 100);
      if (!out.title) throw new HttpError(400, 'Вкажіть назву платежу');
    }
    if (!partial || body.amount !== undefined) {
      if (!positive(body.amount)) throw new HttpError(400, 'Сума має бути додатною');
      out.amount = Math.round(Number(body.amount) * 100) / 100;
    }
    if (!partial || body.frequency !== undefined) {
      if (!FREQ.includes(body.frequency)) throw new HttpError(400, 'Оберіть періодичність');
      out.frequency = body.frequency;
    }
    if (!partial || body.next_date !== undefined) {
      if (!isDate(body.next_date)) throw new HttpError(400, 'Вкажіть дату першого списання');
      const today = (await query('SELECT CURRENT_DATE::text AS d')).rows[0].d;
      const oldest = toISO(new Date(toDate(today).getTime() - 366 * 86400000));
      if (body.next_date < oldest) throw new HttpError(400, 'Дата не може бути давнішою за рік');
      out.next_date = body.next_date;
    }
    if (body.end_date !== undefined) {
      if (body.end_date === null || body.end_date === '') out.end_date = null;
      else if (!isDate(body.end_date)) throw new HttpError(400, 'Некоректна дата завершення');
      else out.end_date = body.end_date;
    }
    if (!partial || body.account_id !== undefined) {
      const acc = await query('SELECT 1 FROM accounts WHERE account_id = $1 AND user_id = $2', [body.account_id, uid]);
      if (!acc.rows.length) throw new HttpError(404, 'Рахунок не знайдено');
      out.account_id = Number(body.account_id);
    }
    if (!partial || body.category_id !== undefined) {
      const cat = await query('SELECT 1 FROM categories WHERE category_id = $1', [body.category_id]);
      if (!cat.rows.length) throw new HttpError(404, 'Категорію не знайдено');
      out.category_id = Number(body.category_id);
    }
    return out;
  }

  app.post('/api/recurring', auth, wrap(async (req, res) => {
    const v = await validatePayment(req.body, req.uid);
    if (v.end_date && v.end_date < v.next_date) throw new HttpError(400, 'Дата завершення раніше за першу дату');
    const { rows } = await query(
      `INSERT INTO recurring_payments (user_id, account_id, category_id, title, amount, frequency, next_date, end_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING recurring_id`,
      [req.uid, v.account_id, v.category_id, v.title, v.amount, v.frequency, v.next_date, v.end_date ?? null]
    );
    const created = (await query('SELECT process_recurring($1, CURRENT_DATE) AS n', [req.uid])).rows[0].n;
    processedOn.set(req.uid, dayKey());
    res.status(201).json({ id: rows[0].recurring_id, created });
  }));

  app.put('/api/recurring/:id', auth, wrap(async (req, res) => {
    const b = req.body;
    const sets = [];
    const params = [];
    const put = (col, val) => { params.push(val); sets.push(`${col} = $${params.length}`); };
    if (typeof b.is_active === 'boolean') put('is_active', b.is_active);
    const v = await validatePayment(b, req.uid, { partial: true });
    for (const [k, val] of Object.entries(v)) put(k, val);
    if (!sets.length) throw new HttpError(400, 'Немає що змінювати');
    params.push(req.params.id, req.uid);
    const { rowCount } = await query(
      `UPDATE recurring_payments SET ${sets.join(', ')}
       WHERE recurring_id = $${params.length - 1} AND user_id = $${params.length}`,
      params
    );
    if (!rowCount) throw new HttpError(404, 'Платіж не знайдено');
    const created = (await query('SELECT process_recurring($1, CURRENT_DATE) AS n', [req.uid])).rows[0].n;
    processedOn.set(req.uid, dayKey());
    res.json({ ok: true, created });
  }));

  app.delete('/api/recurring/:id', auth, wrap(async (req, res) => {
    const { rowCount } = await query('DELETE FROM recurring_payments WHERE recurring_id = $1 AND user_id = $2', [req.params.id, req.uid]);
    if (!rowCount) throw new HttpError(404, 'Платіж не знайдено');
    res.status(204).end();
  }));

  /* ------------------------------------ Прогноз місяця ------------------------------------ */
  app.get('/api/forecast', auth, wrap(async (req, res) => {
    const uid = req.uid;
    const cur = await query(
      `SELECT currency, COUNT(*)::int AS n FROM accounts WHERE user_id = $1
       GROUP BY currency ORDER BY (currency = 'UAH') DESC, n DESC LIMIT 1`, [uid]
    );
    const currency = cur.rows[0]?.currency || 'UAH';
    const base = (await query(
      `SELECT CURRENT_DATE::text AS today, date_trunc('month', CURRENT_DATE)::date::text AS m_start,
              (date_trunc('month', CURRENT_DATE) - interval '1 month')::date::text AS p_start,
              EXTRACT(DAY FROM CURRENT_DATE)::int AS day`
    )).rows[0];
    const monthEnd = lastDayOfMonth(base.m_start);
    const daysInMonth = Number(monthEnd.slice(8, 10));

    const own = 'a.user_id = $1 AND a.currency = $2';
    const [sums, prev, avail, budgets, recur] = await Promise.all([
      query(
        `SELECT COALESCE(SUM(t.amount) FILTER (WHERE c.type = 'INCOME'), 0)  AS income,
                COALESCE(SUM(t.amount) FILTER (WHERE c.type = 'EXPENSE'), 0) AS expense,
                COALESCE(SUM(t.amount) FILTER (WHERE c.type = 'EXPENSE' AND t.recurring_id IS NOT NULL), 0) AS rec_expense,
                COALESCE(SUM(t.amount) FILTER (WHERE c.type = 'EXPENSE' AND t.recurring_id IS NULL
                                                 AND c.name <> 'Заощадження' AND t.transaction_date = CURRENT_DATE), 0) AS today_spent
         FROM transactions t JOIN accounts a ON a.account_id = t.account_id JOIN categories c ON c.category_id = t.category_id
         WHERE ${own} AND t.transaction_date >= $3::date AND t.transaction_date <= CURRENT_DATE`,
        [uid, currency, base.m_start]
      ),
      query(
        `SELECT COALESCE(SUM(t.amount), 0) AS expense
         FROM transactions t JOIN accounts a ON a.account_id = t.account_id JOIN categories c ON c.category_id = t.category_id
         WHERE ${own} AND c.type = 'EXPENSE' AND t.transaction_date >= $3::date AND t.transaction_date < $4::date`,
        [uid, currency, base.p_start, base.m_start]
      ),
      query(`SELECT COALESCE(SUM(balance) FILTER (WHERE account_type = 'STANDARD'), 0) AS v FROM accounts a WHERE ${own}`, [uid, currency]),
      query(
        `SELECT b.limit_amount,
                COALESCE((SELECT SUM(t.amount) FROM transactions t JOIN accounts a ON a.account_id = t.account_id
                          WHERE a.user_id = b.user_id AND t.category_id = b.category_id
                            AND t.transaction_date BETWEEN b.period_start AND b.period_end), 0) AS spent
         FROM budgets b WHERE b.user_id = $1 AND CURRENT_DATE BETWEEN b.period_start AND b.period_end`,
        [uid]
      ),
      query(`${REC_SELECT} AND r.is_active AND a.currency = $2`, [uid, currency]),
    ]);

    // Регулярні платежі, що ще спишуться в цьому місяці (завтра і далі)
    const tomorrow = toISO(new Date(toDate(base.today).getTime() + 86400000));
    let upcomingExpense = 0;
    let upcomingIncome = 0;
    for (const r of recur.rows) {
      const n = occurrences(r, tomorrow, monthEnd).length;
      if (r.type === 'EXPENSE') upcomingExpense += n * Number(r.amount); else upcomingIncome += n * Number(r.amount);
    }

    const budgetRemaining = budgets.rows.length
      ? budgets.rows.reduce((s, b) => s + Math.max(Number(b.limit_amount) - Number(b.spent), 0), 0)
      : null;

    const s = sums.rows[0];
    res.json({
      currency,
      month: base.today.slice(0, 7),
      ...buildForecast({
        day: base.day, daysInMonth,
        incomeToDate: Number(s.income), expenseToDate: Number(s.expense), recurringExpenseToDate: Number(s.rec_expense),
        spentToday: Number(s.today_spent), prevExpense: Number(prev.rows[0].expense),
        available: Number(avail.rows[0].v), budgetRemaining,
        upcomingExpense, upcomingIncome,
      }),
    });
  }));

  app.get('/api/insights', auth, wrap(async (req, res) => {
    res.json(await buildInsights(query, req.uid));
  }));

  /* ------------------------------------- Імпорт виписок ------------------------------------- */
  const ownAccount = async (id, uid, client = { query }) => {
    const { rows } = await client.query('SELECT account_id, currency FROM accounts WHERE account_id = $1 AND user_id = $2', [id, uid]);
    if (!rows.length) throw new HttpError(404, 'Рахунок не знайдено');
    return rows[0];
  };

  app.post('/api/import/preview', auth, wrap(async (req, res) => {
    const acc = await ownAccount(req.body.account_id, req.uid);
    const text = typeof req.body.text === 'string' ? req.body.text : '';
    if (!text.trim()) throw new HttpError(400, 'Додайте файл або вставте вміст виписки');
    const parsed = parseStatement(text);
    if (parsed.error) throw new HttpError(400, parsed.error);

    const dates = parsed.rows.map((r) => r.date).sort();
    const [cats, rules, existing] = await Promise.all([
      query('SELECT category_id, name, type FROM categories'),
      query('SELECT keyword, category_id FROM category_rules'),
      query(
        `SELECT t.transaction_date::text AS date, t.amount::float AS amount, lower(COALESCE(t.description, '')) AS description
         FROM transactions t WHERE t.account_id = $1 AND t.transaction_date BETWEEN $2 AND $3`,
        [acc.account_id, dates[0], dates[dates.length - 1]]
      ),
    ]);

    // Дублікати: така сама дата, сума й опис, що вже є в рахунку (кожен існуючий запис «гасить» один рядок файлу)
    const seen = new Map();
    for (const e of existing.rows) {
      const k = `${e.date}|${e.amount}|${e.description}`;
      seen.set(k, (seen.get(k) || 0) + 1);
    }
    let income = 0;
    let expense = 0;
    const rows = parsed.rows.map((r, i) => {
      const k = `${r.date}|${r.amount}|${r.description.toLowerCase()}`;
      const left = seen.get(k) || 0;
      const duplicate = left > 0;
      if (duplicate) seen.set(k, left - 1);
      if (!duplicate) { if (r.type === 'INCOME') income += r.amount; else expense += r.amount; }
      return {
        idx: i, line: r.line, date: r.date, description: r.description, amount: r.amount, type: r.type,
        category_id: suggestCategory(r, cats.rows, rules.rows), duplicate,
      };
    });
    res.json({
      rows, skipped: parsed.skipped,
      totals: { count: rows.length, new_count: rows.filter((r) => !r.duplicate).length, duplicates: rows.filter((r) => r.duplicate).length, income, expense },
    });
  }));

  app.post('/api/import/commit', auth, wrap(async (req, res) => {
    const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
    if (!rows.length) throw new HttpError(400, 'Немає операцій для імпорту');
    if (rows.length > 2000) throw new HttpError(400, 'Забагато операцій за раз (максимум 2000)');

    const result = await withTransaction(async (c) => {
      await ownAccount(req.body.account_id, req.uid, c);
      const cats = new Map((await c.query('SELECT category_id, type FROM categories')).rows.map((r) => [r.category_id, r.type]));
      const cid = []; const amt = []; const dt = []; const ds = [];
      let income = 0; let expense = 0;
      rows.forEach((r, i) => {
        const type = cats.get(Number(r.category_id));
        if (!type) throw new HttpError(400, `Рядок ${i + 1}: оберіть категорію`);
        if (type !== r.type) throw new HttpError(400, `Рядок ${i + 1}: тип категорії не збігається з типом операції`);
        if (!positive(r.amount)) throw new HttpError(400, `Рядок ${i + 1}: некоректна сума`);
        if (!isDate(r.date)) throw new HttpError(400, `Рядок ${i + 1}: некоректна дата`);
        cid.push(Number(r.category_id)); amt.push(Math.round(Number(r.amount) * 100) / 100); dt.push(r.date); ds.push(str(r.description, 255) || null);
        if (type === 'INCOME') income += amt[i]; else expense += amt[i];
      });
      const batch = await c.query(
        'INSERT INTO import_batches (user_id, account_id, file_name, rows_imported) VALUES ($1,$2,$3,$4) RETURNING batch_id',
        [req.uid, req.body.account_id, str(req.body.file_name, 160) || null, rows.length]
      );
      const batchId = batch.rows[0].batch_id;
      await c.query(
        `INSERT INTO transactions (account_id, category_id, amount, transaction_date, description, import_batch_id)
         SELECT $1::int, u.cid, u.amt, u.dt, u.ds, $6::int
         FROM unnest($2::int[], $3::numeric[], $4::date[], $5::text[]) AS u(cid, amt, dt, ds)`,
        [req.body.account_id, cid, amt, dt, ds, batchId]
      );
      return { batch_id: batchId, imported: rows.length, income, expense };
    });
    res.status(201).json(result);
  }));

  // Скасувати імпорт: видаляє всі операції пакета, тригер повертає баланс рахунку
  app.delete('/api/import/batches/:id', auth, wrap(async (req, res) => {
    const removed = await withTransaction(async (c) => {
      const b = await c.query('SELECT batch_id FROM import_batches WHERE batch_id = $1 AND user_id = $2 FOR UPDATE', [req.params.id, req.uid]);
      if (!b.rows.length) throw new HttpError(404, 'Імпорт не знайдено');
      const del = await c.query('DELETE FROM transactions WHERE import_batch_id = $1', [req.params.id]);
      await c.query('DELETE FROM import_batches WHERE batch_id = $1', [req.params.id]);
      return del.rowCount;
    });
    res.json({ removed });
  }));
}

module.exports = { register };
