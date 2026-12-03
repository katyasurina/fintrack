'use strict';
/**
 * Одноразові коди підтвердження пошти.
 *  - 6 цифр, генеруються через crypto.randomInt;
 *  - у базі зберігається лише SHA-256 хеш (разом з email, призначенням і секретом);
 *  - діють 10 хвилин, максимум 5 спроб, повторна відправка не частіше ніж раз на 45 с.
 */
const crypto = require('crypto');
const { query } = require('./db');
const { sendCode } = require('./mail');

const SECRET = process.env.JWT_SECRET || 'fintrack-dev-secret-change-me';
const TTL_MIN = 10;
const MAX_ATTEMPTS = 5;
const COOLDOWN_SEC = 45;

class CodeError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const hash = (email, purpose, code) =>
  crypto.createHash('sha256').update(`${SECRET}|${email}|${purpose}|${code}`).digest('hex');

async function ensureTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS email_codes (
      code_id    SERIAL PRIMARY KEY,
      email      VARCHAR(120) NOT NULL,
      purpose    VARCHAR(10)  NOT NULL CHECK (purpose IN ('verify','login')),
      code_hash  CHAR(64)     NOT NULL,
      attempts   SMALLINT     NOT NULL DEFAULT 0,
      expires_at TIMESTAMPTZ  NOT NULL,
      created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
    )`);
  await query('CREATE INDEX IF NOT EXISTS idx_email_codes_lookup ON email_codes(email, purpose)');
}

/**
 * Створює новий код і надсилає його. Повертає { delivered, devCode }:
 * delivered — лист пішов на пошту; devCode — сам код, лише в демо-режимі (DEMO_CODES=on і SMTP не налаштовано).
 */
async function issueCode(email, purpose) {
  const last = await query(
    `SELECT EXTRACT(EPOCH FROM (NOW() - created_at)) AS age
       FROM email_codes WHERE email = $1 AND purpose = $2 ORDER BY created_at DESC LIMIT 1`,
    [email, purpose]
  );
  if (last.rows.length && Number(last.rows[0].age) < COOLDOWN_SEC) {
    const wait = Math.ceil(COOLDOWN_SEC - Number(last.rows[0].age));
    throw new CodeError(429, `Новий код можна запросити через ${wait} с`);
  }
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  await query('DELETE FROM email_codes WHERE email = $1 AND purpose = $2', [email, purpose]);
  await query(
    `INSERT INTO email_codes (email, purpose, code_hash, expires_at)
     VALUES ($1, $2, $3, NOW() + ($4 || ' minutes')::interval)`,
    [email, purpose, hash(email, purpose, code), String(TTL_MIN)]
  );
  const delivered = await sendCode(email, code, purpose);
  const devCode = !delivered && String(process.env.DEMO_CODES || '').toLowerCase() === 'on' ? code : undefined;
  return { delivered, devCode };
}

/** Перевіряє код. Якщо все гаразд — видаляє його (використати можна лише раз). */
async function checkCode(email, purpose, code) {
  const clean = String(code || '').replace(/\D/g, '');
  if (clean.length !== 6) throw new CodeError(400, 'Введіть 6 цифр із листа');
  const { rows } = await query(
    `SELECT code_id, code_hash, attempts, expires_at < NOW() AS expired
       FROM email_codes WHERE email = $1 AND purpose = $2 ORDER BY created_at DESC LIMIT 1`,
    [email, purpose]
  );
  const row = rows[0];
  if (!row) throw new CodeError(400, 'Код не знайдено. Запросіть новий');
  if (row.expired) {
    await query('DELETE FROM email_codes WHERE code_id = $1', [row.code_id]);
    throw new CodeError(400, 'Термін дії коду минув. Запросіть новий');
  }
  if (row.attempts >= MAX_ATTEMPTS) {
    await query('DELETE FROM email_codes WHERE code_id = $1', [row.code_id]);
    throw new CodeError(429, 'Забагато невдалих спроб. Запросіть новий код');
  }
  const given = Buffer.from(hash(email, purpose, clean));
  const stored = Buffer.from(row.code_hash);
  if (given.length !== stored.length || !crypto.timingSafeEqual(given, stored)) {
    await query('UPDATE email_codes SET attempts = attempts + 1 WHERE code_id = $1', [row.code_id]);
    const left = MAX_ATTEMPTS - row.attempts - 1;
    throw new CodeError(400, left > 0 ? `Невірний код. Залишилось спроб: ${left}` : 'Невірний код. Запросіть новий');
  }
  await query('DELETE FROM email_codes WHERE code_id = $1', [row.code_id]);
}

module.exports = { ensureTable, issueCode, checkCode, CodeError };
