'use strict';
require('dotenv').config();
const { Pool, types } = require('pg');

// NUMERIC (oid 1700) повертаємо як число, DATE (oid 1082) — як рядок YYYY-MM-DD
types.setTypeParser(1700, (v) => parseFloat(v));
types.setTypeParser(1082, (v) => v);

// Хмарні бази (Supabase тощо) вимагають SSL: прибираємо sslmode з рядка й вмикаємо ssl явно
const rawUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/fintrack';
const useSsl = /sslmode=(require|verify)/.test(rawUrl) || process.env.PGSSL === 'on';
const pool = new Pool({
  connectionString: rawUrl.replace(/([?&])sslmode=[^&]*&?/, '$1').replace(/[?&]$/, ''),
  ssl: useSsl ? { rejectUnauthorized: false } : undefined,
  max: process.env.VERCEL ? 3 : 10,
});

const query = (text, params) => pool.query(text, params);

/** Виконує колбек усередині транзакції БД (BEGIN / COMMIT / ROLLBACK). */
async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, withTransaction };
