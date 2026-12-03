# FinTrack — сервіс трекінгу особистих фінансів

Стек: **PostgreSQL** · **Node.js + Express** · **node-postgres (pg)** · React + Vite + Tailwind CSS v4 + React Router + Framer Motion + lucide-react (графіки — власний SVG). Авторизація — JWT.

## Запуск

1. Встановіть Node.js 18+ та PostgreSQL 14+.
2. Створіть базу: `createdb fintrack` (або через pgAdmin).
3. Скопіюйте `.env.example` → `.env` і вкажіть свій `DATABASE_URL`.
4. Встановіть залежності та ініціалізуйте БД:
   ```
   npm install
   npm run db:init     # виконує db/schema.sql та db/seed.sql
   npm start
   ```
5. Відкрийте http://localhost:3000


## Запуск (Docker)

```
docker compose down -v      # якщо база вже створена зі старою схемою
docker compose up --build
```
Застосунок: http://localhost:5173 · API: http://localhost:3000

Без Docker: `npm install && npm run db:init && npm start`, а в `client/` — `npm install && npm run dev`.
Якщо база вже є й видаляти її не хочеться — `npm run db:migrate` додасть паролі, ролі й адміністратора.

## Деплой: Vercel + Supabase (без окремого сервера)

Увесь проєкт (фронтенд і Express-бекенд) працює в одному проєкті Vercel, база — у Supabase.

1. **База.** На supabase.com створіть проєкт. Connect → **Transaction pooler** → скопіюйте рядок `postgresql://…:6543/postgres` і підставте свій пароль (спецсимволи в паролі кодуються, простіше задати пароль лише з літер і цифр).
2. **Vercel.** Імпортуйте репозиторій, Root Directory залиште **коренем** (не `client`). Налаштування збірки беруться з `vercel.json`.
3. **Змінні середовища (Vercel → Settings → Environment Variables):** `DATABASE_URL` (рядок із Supabase), `JWT_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`; за потреби `LOGIN_2FA`, `ADMIN_EMAIL`, `DEMO_CODES`.
4. **Deploy.** При першому запиті бекенд сам створить таблиці (`db/schema.sql`, `db/features.sql`). Тестові дані — `db/seed.sql` через Supabase → SQL Editor, за потреби.

`VITE_API_URL` і `CORS_ORIGIN` потрібні лише якщо фронтенд і бекенд розміщені на різних доменах.

## Облікові записи для входу

| Роль | Email | Пароль |
|---|---|---|
| Адміністратор | admin@fintrack.app | admin123 |

Нові користувачі реєструються самі: на пошту приходить 6-значний код підтвердження.
Тестові користувачі з `seed.sql` (`ivan.franko@example.com`, пароль `demo1234`) мають підтверджену пошту.

## Підтвердження пошти та вхід

1. **Реєстрація.** Ім'я, email, пароль → сервер створює неактивний акаунт і надсилає код → користувач вводить код → акаунт активовано.
2. **Вхід.** Пароль → код на пошту (двоетапний вхід) → доступ. Вимкнути другий крок: `LOGIN_2FA=off`.
3. Код: 6 цифр, діє 10 хвилин, 5 спроб, повторно — не частіше ніж раз на 45 с; у базі зберігається лише SHA-256 хеш.
4. Лист надсилається через SMTP (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` у `.env`). Без SMTP код друкується в консоль сервера: `docker compose logs backend`.

## Маршрути клієнта

`/` лендінг · `/login`, `/register` · `/app/*` кабінет (потрібен вхід) · `/admin` лише для `role = admin`.

## Нові можливості

| Функція | Де в інтерфейсі | Що в БД / API |
|---|---|---|
| Регулярні платежі | «Регулярні» | таблиця `recurring_payments`, функції `process_recurring`, `advance_recurring_date`; `/api/recurring*` |
| Прогноз і «можна витратити сьогодні» | «Огляд» | `/api/forecast` (SQL-агрегати + заплановані платежі + залишок бюджетів) |
| Розумні підказки та порівняння місяців | «Огляд» | `/api/insights`, `view_monthly_category_totals`, `by_category_prev` у `/api/summary` |
| Імпорт виписки CSV | «Операції» → «Імпорт CSV» | `import_batches`, `transactions.import_batch_id`, `category_rules`; `/api/import/*`, скасування імпорту |

Усе це описано в `db/features.sql` (ідемпотентний). Бекенд застосовує його при старті, тож наявну БД перестворювати не треба.

## Структура

| Шлях | Призначення |
|---|---|
| `db/schema.sql` | таблиці, обмеження, індекси, VIEW, тригер балансу, функції (повна схема) |
| `db/features.sql` | регулярні платежі, імпорт, правила категорій, VIEW порівняння |
| `db/seed.sql` | тестові дані |
| `server/index.js` | REST API, застосування `features.sql` |
| `server/{features,recurring,forecast,insights,csv}.js` | нові модулі API |
| `client/` | React + Vite + Tailwind, світла й темна теми |

## Зв'язок з лабораторними

- Лаб. 4: 8 сутностей, зв'язки 1:N та M:N (`transaction_tags`).
- Лаб. 5: запити «витрати за категоріями», «перевищення бюджету», «місяць з мін. витратами», «топ витрат» — у `/api/summary`.
- Лаб. 6: `accounts.account_type`, таблиця `goals` з `goal_status` та `priority`.
- Лаб. 7: `view_account_balances`, переказ між рахунками в одній транзакції (`transfer_funds`).
