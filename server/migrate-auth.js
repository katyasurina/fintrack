'use strict';
// Міграція для вже наявної бази: додає пароль, роль і блокування. Запуск: npm run db:migrate
// Існуючим користувачам встановлюється пароль demo1234, створюється адмін admin@fintrack.app / admin123.
const { pool } = require('./db');
const { hashPassword } = require('./auth');

(async () => {
  try {
    await pool.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(200) NOT NULL DEFAULT '';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(10) NOT NULL DEFAULT 'user';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT TRUE;
      ALTER TABLE users ALTER COLUMN email_verified SET DEFAULT FALSE;
    `);
    await pool.query(`ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check`);
    await pool.query(`ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('user','admin'))`);
    const demo = await hashPassword('demo1234');
    const filled = await pool.query(`UPDATE users SET password_hash = $1 WHERE password_hash = ''`, [demo]);
    console.log(`✔ паролі встановлено для ${filled.rowCount} користувачів (demo1234)`);
    await pool.query(
      `INSERT INTO users (email, full_name, password_hash, role)
       VALUES ('admin@fintrack.app', 'Адміністратор', $1, 'admin')
       ON CONFLICT (email) DO UPDATE SET role = 'admin'`,
      [await hashPassword('admin123')]
    );
    console.log('✔ адміністратор: admin@fintrack.app / admin123');
  } catch (e) {
    console.error('✖ Помилка міграції:', e.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
