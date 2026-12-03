'use strict';
// Точка входу для Vercel: увесь Express-бекенд працює як одна serverless-функція.
// При першому запиті (холодний старт) готуємо БД: на порожній базі створюється схема.
const app = require('../server/index.js');
let ready;
module.exports = async (req, res) => {
  ready = ready || app.ensureSchema();
  await ready;
  return app(req, res);
};
