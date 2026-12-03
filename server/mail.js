'use strict';
/**
 * Надсилання листів із кодами підтвердження.
 * Якщо SMTP не налаштовано (SMTP_HOST порожній), лист не відправляється,
 * а код друкується в консоль сервера — так зручно демонструвати проєкт без пошти.
 */
let transport; // undefined = ще не створено, null = SMTP вимкнено

function getTransport() {
  if (transport !== undefined) return transport;
  transport = null;
  if (!process.env.SMTP_HOST) return transport;
  try {
    const nodemailer = require('nodemailer');
    const port = Number(process.env.SMTP_PORT) || 465;
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  } catch (e) {
    console.warn('⚠ nodemailer недоступний, коди друкуватимуться в консоль:', e.message);
  }
  return transport;
}

const TITLES = {
  verify: 'Підтвердіть email у FinTrack',
  login: 'Код для входу в FinTrack',
};
const LEAD = {
  verify: 'Щоб завершити реєстрацію, введіть цей код на сторінці підтвердження.',
  login: 'Щоб увійти в акаунт, введіть цей код на сторінці входу.',
};

function html(code, purpose) {
  return `<div style="font-family:Arial,sans-serif;max-width:420px;margin:0 auto;padding:24px;color:#1c110b">
  <h2 style="margin:0 0 8px">FinTrack</h2>
  <p style="margin:0 0 20px;color:#6a564a">${LEAD[purpose]}</p>
  <div style="font-size:34px;letter-spacing:10px;font-weight:700;background:#fff3ea;border-radius:14px;padding:18px;text-align:center;color:#e2430c">${code}</div>
  <p style="margin:20px 0 0;color:#6a564a;font-size:13px">Код дійсний 10 хвилин. Якщо ви не робили цього запиту, просто проігноруйте лист.</p>
</div>`;
}

/** Повертає true, якщо лист реально відправлено, і false, якщо код лише виведено в консоль. */
async function sendCode(to, code, purpose) {
  const t = getTransport();
  if (!t) {
    console.log(`📧 [DEV] Код (${purpose}) для ${to}: ${code}`);
    return false;
  }
  await t.sendMail({
    from: process.env.MAIL_FROM || `FinTrack <${process.env.SMTP_USER}>`,
    to,
    subject: TITLES[purpose],
    text: `${LEAD[purpose]}\n\nКод: ${code}\nДійсний 10 хвилин.`,
    html: html(code, purpose),
  });
  return true;
}

module.exports = { sendCode };
