-- FinTrack: схема БД (PostgreSQL 14+)
-- Відповідає моделі з лабораторних робіт №4–7 (варіант 23)

DROP VIEW  IF EXISTS view_monthly_category_totals, view_account_balances;
DROP TABLE IF EXISTS category_rules, recurring_payments, import_batches, transaction_tags, budgets, goals, transactions, tags, categories, accounts, users CASCADE;

CREATE TABLE users (
    user_id     SERIAL PRIMARY KEY,
    email       VARCHAR(120) NOT NULL UNIQUE,
    full_name   VARCHAR(100) NOT NULL,
    -- scrypt$salt$hash (порожній рядок = вхід неможливий)
    password_hash VARCHAR(200) NOT NULL DEFAULT '',
    role        VARCHAR(10)  NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
    is_blocked  BOOLEAN      NOT NULL DEFAULT FALSE,
    email_verified BOOLEAN   NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE accounts (
    account_id   SERIAL PRIMARY KEY,
    user_id      INT           NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    account_name VARCHAR(80)   NOT NULL,
    balance      NUMERIC(14,2) NOT NULL DEFAULT 0,
    currency     CHAR(3)       NOT NULL DEFAULT 'UAH',
    account_type VARCHAR(20)   NOT NULL DEFAULT 'STANDARD'
                 CHECK (account_type IN ('STANDARD','SAVINGS','CREDIT'))
);

CREATE TABLE categories (
    category_id SERIAL PRIMARY KEY,
    name        VARCHAR(60) NOT NULL UNIQUE,
    type        VARCHAR(7)  NOT NULL CHECK (type IN ('INCOME','EXPENSE'))
);

CREATE TABLE transactions (
    transaction_id   SERIAL PRIMARY KEY,
    account_id       INT           NOT NULL REFERENCES accounts(account_id)     ON DELETE CASCADE,
    category_id      INT           NOT NULL REFERENCES categories(category_id),
    amount           NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    transaction_date DATE          NOT NULL DEFAULT CURRENT_DATE,
    description      VARCHAR(255)
);
CREATE INDEX idx_tx_date    ON transactions(transaction_date);
CREATE INDEX idx_tx_account ON transactions(account_id);

CREATE TABLE goals (
    goal_id        SERIAL PRIMARY KEY,
    user_id        INT           NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    title          VARCHAR(100)  NOT NULL,
    target_amount  NUMERIC(14,2) NOT NULL CHECK (target_amount > 0),
    current_amount NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
    deadline       DATE,
    goal_status    VARCHAR(12)   NOT NULL DEFAULT 'ACTIVE'
                   CHECK (goal_status IN ('ACTIVE','COMPLETED','CANCELLED')),
    priority       SMALLINT      NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3)
);

CREATE TABLE budgets (
    budget_id    SERIAL PRIMARY KEY,
    user_id      INT           NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    category_id  INT           NOT NULL REFERENCES categories(category_id),
    limit_amount NUMERIC(14,2) NOT NULL CHECK (limit_amount > 0),
    period_start DATE          NOT NULL,
    period_end   DATE          NOT NULL,
    CHECK (period_end >= period_start)
);

CREATE TABLE tags (
    tag_id SERIAL PRIMARY KEY,
    name   VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE transaction_tags (
    transaction_id INT NOT NULL REFERENCES transactions(transaction_id) ON DELETE CASCADE,
    tag_id         INT NOT NULL REFERENCES tags(tag_id)                 ON DELETE CASCADE,
    PRIMARY KEY (transaction_id, tag_id)
);

-- Представлення з лаб. №7
CREATE VIEW view_account_balances AS
SELECT a.account_id, u.user_id, u.full_name AS owner, a.account_name,
       a.balance, a.currency, a.account_type
FROM accounts a JOIN users u ON u.user_id = a.user_id;

-- Тригер: баланс рахунку автоматично змінюється разом з операціями
CREATE OR REPLACE FUNCTION apply_tx_to_balance() RETURNS trigger AS $$
DECLARE
    delta NUMERIC(14,2);
    t     VARCHAR(7);
BEGIN
    IF TG_OP = 'INSERT' THEN
        SELECT type INTO t FROM categories WHERE category_id = NEW.category_id;
        delta := CASE WHEN t = 'INCOME' THEN NEW.amount ELSE -NEW.amount END;
        UPDATE accounts SET balance = balance + delta WHERE account_id = NEW.account_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        SELECT type INTO t FROM categories WHERE category_id = OLD.category_id;
        delta := CASE WHEN t = 'INCOME' THEN -OLD.amount ELSE OLD.amount END;
        UPDATE accounts SET balance = balance + delta WHERE account_id = OLD.account_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tx_balance
AFTER INSERT OR DELETE ON transactions
FOR EACH ROW EXECUTE FUNCTION apply_tx_to_balance();

-- Функція переказу між рахунками (атомарна операція, лаб. №7)
CREATE OR REPLACE FUNCTION transfer_funds(p_from INT, p_to INT, p_amount NUMERIC)
RETURNS void AS $$
BEGIN
    IF p_amount <= 0 THEN RAISE EXCEPTION 'Сума переказу має бути додатною'; END IF;
    IF p_from = p_to THEN RAISE EXCEPTION 'Рахунки мають відрізнятися'; END IF;
    UPDATE accounts SET balance = balance - p_amount WHERE account_id = p_from;
    UPDATE accounts SET balance = balance + p_amount WHERE account_id = p_to;
    IF (SELECT balance FROM accounts WHERE account_id = p_from) < 0
       AND (SELECT account_type FROM accounts WHERE account_id = p_from) <> 'CREDIT' THEN
        RAISE EXCEPTION 'Недостатньо коштів на рахунку';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- Розширення: регулярні платежі, імпорт CSV, правила категорій
-- (той самий код у db/features.sql, який сервер застосовує до наявних баз)
-- ============================================================
-- FinTrack: розширення схеми (регулярні платежі, імпорт виписок, правила категорій).
-- Скрипт ідемпотентний: його безпечно виконувати повторно. Сервер запускає його сам під час старту
-- (ensureSchema), тому наявну базу пересоздавати не потрібно.

/* ------------------------------------------------------------------ */
/* 1. Регулярні платежі: підписки, оренда, зарплата                    */
/* ------------------------------------------------------------------ */
CREATE TABLE IF NOT EXISTS recurring_payments (
    recurring_id SERIAL PRIMARY KEY,
    user_id      INT           NOT NULL REFERENCES users(user_id)       ON DELETE CASCADE,
    account_id   INT           NOT NULL REFERENCES accounts(account_id) ON DELETE CASCADE,
    category_id  INT           NOT NULL REFERENCES categories(category_id),
    title        VARCHAR(100)  NOT NULL,
    amount       NUMERIC(14,2) NOT NULL CHECK (amount > 0),
    frequency    VARCHAR(8)    NOT NULL CHECK (frequency IN ('WEEKLY','MONTHLY','YEARLY')),
    next_date    DATE          NOT NULL,
    end_date     DATE,
    is_active    BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at   TIMESTAMP     NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_recurring_due ON recurring_payments (user_id, next_date) WHERE is_active;

/* ------------------------------------------------------------------ */
/* 2. Пакети імпорту виписок CSV (для скасування імпорту одним кліком) */
/* ------------------------------------------------------------------ */
CREATE TABLE IF NOT EXISTS import_batches (
    batch_id      SERIAL PRIMARY KEY,
    user_id       INT          NOT NULL REFERENCES users(user_id)       ON DELETE CASCADE,
    account_id    INT          NOT NULL REFERENCES accounts(account_id) ON DELETE CASCADE,
    file_name     VARCHAR(160),
    rows_imported INT          NOT NULL DEFAULT 0,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

ALTER TABLE transactions ADD COLUMN IF NOT EXISTS recurring_id    INT;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS import_batch_id INT;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_tx_recurring') THEN
        ALTER TABLE transactions ADD CONSTRAINT fk_tx_recurring
            FOREIGN KEY (recurring_id) REFERENCES recurring_payments(recurring_id) ON DELETE SET NULL;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_tx_import_batch') THEN
        ALTER TABLE transactions ADD CONSTRAINT fk_tx_import_batch
            FOREIGN KEY (import_batch_id) REFERENCES import_batches(batch_id) ON DELETE SET NULL;
    END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_tx_recurring ON transactions (recurring_id) WHERE recurring_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_tx_batch     ON transactions (import_batch_id) WHERE import_batch_id IS NOT NULL;

/* ------------------------------------------------------------------ */
/* 3. Правила автокатегоризації: ключове слово в описі → категорія     */
/* ------------------------------------------------------------------ */
CREATE TABLE IF NOT EXISTS category_rules (
    rule_id     SERIAL PRIMARY KEY,
    keyword     VARCHAR(60) NOT NULL UNIQUE,
    category_id INT         NOT NULL REFERENCES categories(category_id) ON DELETE CASCADE
);

-- Базовий словник працює для категорій, які вже існують за назвою
INSERT INTO category_rules (keyword, category_id)
SELECT k.kw, c.category_id
FROM (VALUES
    ('сільпо','Продукти'), ('атб','Продукти'), ('фора','Продукти'), ('новус','Продукти'), ('ашан','Продукти'),
    ('варус','Продукти'), ('varus','Продукти'), ('ринок','Продукти'), ('eko market','Продукти'), ('metro','Продукти'),
    ('uber','Транспорт'), ('bolt','Транспорт'), ('uklon','Транспорт'), ('укрзалізниця','Транспорт'),
    ('wog','Транспорт'), ('okko','Транспорт'), ('shell','Транспорт'), ('таксі','Транспорт'), ('метро','Транспорт'),
    ('netflix','Підписки'), ('spotify','Підписки'), ('youtube','Підписки'), ('apple','Підписки'),
    ('google','Підписки'), ('chatgpt','Підписки'), ('claude','Підписки'), ('megogo','Підписки'),
    ('кіно','Розваги'), ('multiplex','Розваги'), ('планета кіно','Розваги'), ('steam','Розваги'),
    ('концерт','Розваги'), ('кафе','Розваги'), ('ресторан','Розваги'), ('макдональдз','Розваги'), ('kfc','Розваги'),
    ('аптека','Здоров''я'), ('подорожник','Здоров''я'), ('анц','Здоров''я'), ('клініка','Здоров''я'),
    ('київстар','Комунальні'), ('vodafone','Комунальні'), ('lifecell','Комунальні'), ('дтек','Комунальні'),
    ('ютіліті','Комунальні'), ('газ','Комунальні'), ('інтернет','Комунальні'), ('водоканал','Комунальні'),
    ('zara','Одяг'), ('h&m','Одяг'), ('reserved','Одяг'), ('lc waikiki','Одяг'), ('rozetka','Одяг'),
    ('зарплата','Зарплата'), ('аванс','Зарплата'), ('фріланс','Фріланс'), ('invoice','Фріланс')
) AS k(kw, cname)
JOIN categories c ON c.name = k.cname
ON CONFLICT (keyword) DO NOTHING;

/* ------------------------------------------------------------------ */
/* 4. Функції БД                                                       */
/* ------------------------------------------------------------------ */
-- Наступна дата платежу за періодичністю
CREATE OR REPLACE FUNCTION advance_recurring_date(p_date DATE, p_freq VARCHAR)
RETURNS DATE AS $$
BEGIN
    RETURN CASE p_freq
        WHEN 'WEEKLY'  THEN p_date + 7
        WHEN 'MONTHLY' THEN (p_date + INTERVAL '1 month')::DATE
        ELSE                (p_date + INTERVAL '1 year')::DATE
    END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Створює операції за всіма регулярними платежами користувача, строк яких настав.
-- Баланс змінює наявний тригер trg_tx_balance. Повертає кількість створених операцій.
CREATE OR REPLACE FUNCTION process_recurring(p_user INT, p_until DATE DEFAULT CURRENT_DATE)
RETURNS INT AS $$
DECLARE
    r       RECORD;
    d       DATE;
    created INT := 0;
    guard   INT;
BEGIN
    FOR r IN
        SELECT * FROM recurring_payments
        WHERE user_id = p_user AND is_active AND next_date <= p_until
        ORDER BY recurring_id
        FOR UPDATE
    LOOP
        d := r.next_date;
        guard := 0;
        WHILE d <= p_until AND (r.end_date IS NULL OR d <= r.end_date) AND guard < 400 LOOP
            INSERT INTO transactions (account_id, category_id, amount, transaction_date, description, recurring_id)
            VALUES (r.account_id, r.category_id, r.amount, d, r.title, r.recurring_id);
            created := created + 1;
            guard := guard + 1;
            d := advance_recurring_date(d, r.frequency);
        END LOOP;
        UPDATE recurring_payments
        SET next_date = d,
            is_active = (r.end_date IS NULL OR d <= r.end_date)
        WHERE recurring_id = r.recurring_id;
    END LOOP;
    RETURN created;
END;
$$ LANGUAGE plpgsql;

/* ------------------------------------------------------------------ */
/* 5. Представлення: підсумки за місяцями та категоріями               */
/* ------------------------------------------------------------------ */
CREATE OR REPLACE VIEW view_monthly_category_totals AS
SELECT a.user_id,
       a.currency,
       to_char(date_trunc('month', t.transaction_date), 'YYYY-MM') AS ym,
       c.category_id,
       c.name  AS category,
       c.type,
       SUM(t.amount)::NUMERIC(14,2) AS total,
       COUNT(*)::INT                AS operations
FROM transactions t
JOIN accounts   a ON a.account_id  = t.account_id
JOIN categories c ON c.category_id = t.category_id
GROUP BY a.user_id, a.currency, date_trunc('month', t.transaction_date), c.category_id, c.name, c.type;
