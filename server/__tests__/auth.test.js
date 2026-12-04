import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { signToken, verifyToken, hashPassword, verifyPassword } = require('../auth');

afterEach(() => vi.useRealTimers());

describe('JWT', () => {
  it('підписаний токен успішно перевіряється і зберігає дані', () => {
    const token = signToken({ uid: 42, email: 'a@b.ua' });
    const payload = verifyToken(token);
    expect(payload).toMatchObject({ uid: 42, email: 'a@b.ua' });
    expect(payload.exp).toBeGreaterThan(payload.iat);
  });

  it('відхиляє токен з підміненим змістом', () => {
    const [h, , s] = signToken({ uid: 1 }).split('.');
    const forged = Buffer.from(JSON.stringify({ uid: 999, exp: 9999999999 })).toString('base64url');
    expect(() => verifyToken(`${h}.${forged}.${s}`)).toThrow('Bad signature');
  });

  it('відхиляє токен неправильного формату', () => {
    expect(() => verifyToken('abc')).toThrow('Malformed token');
    expect(() => verifyToken(undefined)).toThrow('Malformed token');
  });

  it('відхиляє прострочений токен', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const token = signToken({ uid: 1 }, 60);
    vi.setSystemTime(new Date('2026-01-01T00:02:00Z'));
    expect(() => verifyToken(token)).toThrow('Token expired');
  });
});

describe('паролі (scrypt)', () => {
  it('правильний пароль проходить перевірку', async () => {
    const stored = await hashPassword('Secret123!');
    expect(stored.startsWith('scrypt$')).toBe(true);
    expect(await verifyPassword('Secret123!', stored)).toBe(true);
  });

  it('неправильний пароль не проходить', async () => {
    const stored = await hashPassword('Secret123!');
    expect(await verifyPassword('secret123!', stored)).toBe(false);
  });

  it('той самий пароль дає різні хеші завдяки «солі»', async () => {
    const a = await hashPassword('same');
    const b = await hashPassword('same');
    expect(a).not.toBe(b);
  });

  it('некоректний збережений хеш не пропускає', async () => {
    expect(await verifyPassword('x', 'plain-text')).toBe(false);
    expect(await verifyPassword('x', '')).toBe(false);
  });
});
