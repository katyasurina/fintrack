'use strict';
/**
 * Авторизація без зовнішніх залежностей (тільки вбудований модуль crypto):
 *  - JWT (HS256) — підписуємо та перевіряємо токени вручну за RFC 7519;
 *  - паролі зберігаємо як scrypt-хеш із випадковою «сіллю» (формат scrypt$salt$hash).
 */
const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);
const SECRET = process.env.JWT_SECRET || 'fintrack-dev-secret-change-me';
const TOKEN_TTL_SEC = 7 * 24 * 60 * 60; // 7 днів

const b64 = (input) => Buffer.from(input).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', SECRET).update(data).digest('base64url');

function signToken(payload, ttlSec = TOKEN_TTL_SEC) {
  const header = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const body = b64(JSON.stringify({ ...payload, iat: now, exp: now + ttlSec }));
  return `${header}.${body}.${sign(`${header}.${body}`)}`;
}

/** Повертає payload токена або кидає помилку, якщо токен підроблений чи прострочений. */
function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) throw new Error('Malformed token');
  const [header, body, signature] = parts;
  const expected = Buffer.from(sign(`${header}.${body}`));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) {
    throw new Error('Bad signature');
  }
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) throw new Error('Token expired');
  return payload;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  const [scheme, saltHex, keyHex] = String(stored || '').split('$');
  if (scheme !== 'scrypt' || !saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const key = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
  return crypto.timingSafeEqual(key, expected);
}

module.exports = { signToken, verifyToken, hashPassword, verifyPassword };
