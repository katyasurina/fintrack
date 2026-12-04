--
-- PostgreSQL database dump
--

\restrict ryXXvOabQ15Rl8ov1vbIGfbcOK1tFnsHgvrck6D0V5q9US58GkEmesMgeK3OhwC

-- Dumped from database version 15.20
-- Dumped by pg_dump version 15.20

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.users VALUES (1, 'ivan.franko@example.com', 'Іван Франко', 'scrypt$c84db7714dca23838b9d6721020cf0a2$aec6d610d17d0564c060beb1b9b2f9b12f18813ca43f8e426b85f849cf7bcfe5edd35ec7157b8bb7c69123ca739d145fc888efe138f4ce1f186e213f5ae0fa70', 'user', false, '2026-11-21 13:21:37.300272', true);
INSERT INTO public.users VALUES (2, 'lesya.ukrainka@example.com', 'Леся Українка', 'scrypt$c84db7714dca23838b9d6721020cf0a2$aec6d610d17d0564c060beb1b9b2f9b12f18813ca43f8e426b85f849cf7bcfe5edd35ec7157b8bb7c69123ca739d145fc888efe138f4ce1f186e213f5ae0fa70', 'user', false, '2026-11-21 13:21:37.300272', true);
INSERT INTO public.users VALUES (3, 'taras.shevchenko@example.com', 'Тарас Шевченко', 'scrypt$c84db7714dca23838b9d6721020cf0a2$aec6d610d17d0564c060beb1b9b2f9b12f18813ca43f8e426b85f849cf7bcfe5edd35ec7157b8bb7c69123ca739d145fc888efe138f4ce1f186e213f5ae0fa70', 'user', false, '2026-11-21 13:21:37.300272', true);
INSERT INTO public.users VALUES (4, 'admin@fintrack.app', 'Адміністратор', 'scrypt$ea68db53f107ea14d8d9262aae4084dd$f491565cb3d5488460227b52be8c7176894d2b1e5279f311dcb764a0e4046bc7ac1b6551e02ac86579c0530b6c6f4d90e5d25f70132edfb940a6816a00cc9fe0', 'admin', false, '2026-11-21 13:21:37.300272', true);
INSERT INTO public.users VALUES (5, 'surinakatya4@gmail.com', 'Katya Surina', 'scrypt$a2d5559573edf04ae28a81478cb951cb$88a44e60332234189283d34126ee32a07ec3c25dea54bf4796c600921a90d699550d1b9b8646aa7d22cbd77dbe1954ed6e7bf5f3ff7cd860275614ef08d48e78', 'user', false, '2026-11-21 13:33:22.11039', true);


--
-- Data for Name: accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.accounts VALUES (3, 1, 'Накопичувальна', 0.00, 'UAH', 'SAVINGS');
INSERT INTO public.accounts VALUES (4, 1, 'Кредитка', 0.00, 'UAH', 'CREDIT');
INSERT INTO public.accounts VALUES (5, 2, 'Картка Приват', 35900.00, 'UAH', 'STANDARD');
INSERT INTO public.accounts VALUES (6, 3, 'Валютний рахунок', 800.00, 'USD', 'STANDARD');
INSERT INTO public.accounts VALUES (8, 5, 'Готівка (Готівка)', 220.00, 'UAH', 'STANDARD');
INSERT INTO public.accounts VALUES (9, 5, 'Кредитний (ПриватБанк)', -1200.00, 'UAH', 'CREDIT');
INSERT INTO public.accounts VALUES (11, 4, '3200 (Готівка)', 0.00, 'UAH', 'STANDARD');
INSERT INTO public.accounts VALUES (10, 4, 'Моно (Monobank)', 42810.00, 'UAH', 'STANDARD');
INSERT INTO public.accounts VALUES (2, 1, 'Готівка', 2300.00, 'UAH', 'SAVINGS');
INSERT INTO public.accounts VALUES (1, 1, 'Картка Моно', 193670.00, 'UAH', 'STANDARD');
INSERT INTO public.accounts VALUES (7, 5, 'Моно (Monobank)', 54210.01, 'UAH', 'STANDARD');


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.categories VALUES (1, 'Зарплата', 'INCOME');
INSERT INTO public.categories VALUES (2, 'Фріланс', 'INCOME');
INSERT INTO public.categories VALUES (3, 'Подарунки', 'INCOME');
INSERT INTO public.categories VALUES (4, 'Продукти', 'EXPENSE');
INSERT INTO public.categories VALUES (5, 'Транспорт', 'EXPENSE');
INSERT INTO public.categories VALUES (6, 'Розваги', 'EXPENSE');
INSERT INTO public.categories VALUES (7, 'Здоров''я', 'EXPENSE');
INSERT INTO public.categories VALUES (8, 'Комунальні', 'EXPENSE');
INSERT INTO public.categories VALUES (9, 'Підписки', 'EXPENSE');
INSERT INTO public.categories VALUES (10, 'Одяг', 'EXPENSE');
INSERT INTO public.categories VALUES (11, 'Інше', 'INCOME');
INSERT INTO public.categories VALUES (12, 'Заощадження', 'EXPENSE');
INSERT INTO public.categories VALUES (13, 'Коцерти', 'EXPENSE');


--
-- Data for Name: budgets; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.budgets VALUES (1, 1, 4, 9000.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (2, 1, 6, 2500.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (3, 1, 5, 1200.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (5, 2, 4, 6000.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (6, 5, 10, 3400.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (7, 5, 6, 2560.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (8, 5, 5, 4000.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (9, 5, 4, 13000.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (10, 4, 6, 3000.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (11, 4, 4, 28000.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (4, 1, 10, 1000.00, '2026-11-01', '2026-11-30');
INSERT INTO public.budgets VALUES (12, 1, 7, 5000.00, '2026-11-01', '2026-11-30');


--
-- Data for Name: category_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.category_rules VALUES (1, 'аванс', 1);
INSERT INTO public.category_rules VALUES (2, 'зарплата', 1);
INSERT INTO public.category_rules VALUES (3, 'invoice', 2);
INSERT INTO public.category_rules VALUES (4, 'фріланс', 2);
INSERT INTO public.category_rules VALUES (5, 'metro', 4);
INSERT INTO public.category_rules VALUES (6, 'eko market', 4);
INSERT INTO public.category_rules VALUES (7, 'ринок', 4);
INSERT INTO public.category_rules VALUES (8, 'varus', 4);
INSERT INTO public.category_rules VALUES (9, 'варус', 4);
INSERT INTO public.category_rules VALUES (10, 'ашан', 4);
INSERT INTO public.category_rules VALUES (11, 'новус', 4);
INSERT INTO public.category_rules VALUES (12, 'фора', 4);
INSERT INTO public.category_rules VALUES (13, 'атб', 4);
INSERT INTO public.category_rules VALUES (14, 'сільпо', 4);
INSERT INTO public.category_rules VALUES (15, 'метро', 5);
INSERT INTO public.category_rules VALUES (16, 'таксі', 5);
INSERT INTO public.category_rules VALUES (17, 'shell', 5);
INSERT INTO public.category_rules VALUES (18, 'okko', 5);
INSERT INTO public.category_rules VALUES (19, 'wog', 5);
INSERT INTO public.category_rules VALUES (20, 'укрзалізниця', 5);
INSERT INTO public.category_rules VALUES (21, 'uklon', 5);
INSERT INTO public.category_rules VALUES (22, 'bolt', 5);
INSERT INTO public.category_rules VALUES (23, 'uber', 5);
INSERT INTO public.category_rules VALUES (24, 'kfc', 6);
INSERT INTO public.category_rules VALUES (25, 'макдональдз', 6);
INSERT INTO public.category_rules VALUES (26, 'ресторан', 6);
INSERT INTO public.category_rules VALUES (27, 'кафе', 6);
INSERT INTO public.category_rules VALUES (28, 'концерт', 6);
INSERT INTO public.category_rules VALUES (29, 'steam', 6);
INSERT INTO public.category_rules VALUES (30, 'планета кіно', 6);
INSERT INTO public.category_rules VALUES (31, 'multiplex', 6);
INSERT INTO public.category_rules VALUES (32, 'кіно', 6);
INSERT INTO public.category_rules VALUES (33, 'клініка', 7);
INSERT INTO public.category_rules VALUES (34, 'анц', 7);
INSERT INTO public.category_rules VALUES (35, 'подорожник', 7);
INSERT INTO public.category_rules VALUES (36, 'аптека', 7);
INSERT INTO public.category_rules VALUES (37, 'водоканал', 8);
INSERT INTO public.category_rules VALUES (38, 'інтернет', 8);
INSERT INTO public.category_rules VALUES (39, 'газ', 8);
INSERT INTO public.category_rules VALUES (40, 'ютіліті', 8);
INSERT INTO public.category_rules VALUES (41, 'дтек', 8);
INSERT INTO public.category_rules VALUES (42, 'lifecell', 8);
INSERT INTO public.category_rules VALUES (43, 'vodafone', 8);
INSERT INTO public.category_rules VALUES (44, 'київстар', 8);
INSERT INTO public.category_rules VALUES (45, 'megogo', 9);
INSERT INTO public.category_rules VALUES (46, 'claude', 9);
INSERT INTO public.category_rules VALUES (47, 'chatgpt', 9);
INSERT INTO public.category_rules VALUES (48, 'google', 9);
INSERT INTO public.category_rules VALUES (49, 'apple', 9);
INSERT INTO public.category_rules VALUES (50, 'youtube', 9);
INSERT INTO public.category_rules VALUES (51, 'spotify', 9);
INSERT INTO public.category_rules VALUES (52, 'netflix', 9);
INSERT INTO public.category_rules VALUES (53, 'rozetka', 10);
INSERT INTO public.category_rules VALUES (54, 'lc waikiki', 10);
INSERT INTO public.category_rules VALUES (55, 'reserved', 10);
INSERT INTO public.category_rules VALUES (56, 'h&m', 10);
INSERT INTO public.category_rules VALUES (57, 'zara', 10);


--
-- Data for Name: email_codes; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: goals; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.goals VALUES (2, 1, 'Ноутбук', 60000.00, 52000.00, '2027-01-20', 'ACTIVE', 1);
INSERT INTO public.goals VALUES (3, 1, 'Фінансова подушка', 150000.00, 60000.00, '2027-11-21', 'ACTIVE', 1);
INSERT INTO public.goals VALUES (4, 1, 'Курси англійської', 12000.00, 12000.00, '2026-11-11', 'COMPLETED', 3);
INSERT INTO public.goals VALUES (5, 2, 'Новий велосипед', 25000.00, 6000.00, '2027-06-09', 'ACTIVE', 3);
INSERT INTO public.goals VALUES (6, 5, 'Одеса', 65000.00, 25900.00, NULL, 'ACTIVE', 2);
INSERT INTO public.goals VALUES (7, 5, 'Фінансова подушка', 45000.00, 13000.00, NULL, 'ACTIVE', 2);
INSERT INTO public.goals VALUES (8, 5, 'Навушники', 3200.00, 700.00, NULL, 'ACTIVE', 3);
INSERT INTO public.goals VALUES (9, 4, 'Телефон', 78000.00, 9000.00, NULL, 'ACTIVE', 1);
INSERT INTO public.goals VALUES (1, 1, 'Відпустка в Карпатах', 45000.00, 21800.00, '2027-03-21', 'ACTIVE', 2);


--
-- Data for Name: import_batches; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: recurring_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.recurring_payments VALUES (1, 5, 7, 8, 'Комунальні', 2300.00, 'MONTHLY', '2027-01-03', NULL, true, '2026-12-03 12:28:44.255539');
INSERT INTO public.recurring_payments VALUES (2, 5, 7, 12, 'Інернет, підписки', 700.00, 'MONTHLY', '2027-01-01', NULL, true, '2026-12-03 12:29:16.139791');
INSERT INTO public.recurring_payments VALUES (3, 5, 7, 12, 'Накопичення', 10000.00, 'MONTHLY', '2027-01-03', NULL, true, '2026-12-03 12:29:40.335341');


--
-- Data for Name: tags; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.tags VALUES (1, 'відпустка');
INSERT INTO public.tags VALUES (2, 'подарунок');
INSERT INTO public.tags VALUES (3, 'регулярне');
INSERT INTO public.tags VALUES (4, 'терміново');
INSERT INTO public.tags VALUES (5, 'робота');
INSERT INTO public.tags VALUES (6, 'зарплата');
INSERT INTO public.tags VALUES (7, 'комунальні');
INSERT INTO public.tags VALUES (10, 'сільпо');
INSERT INTO public.tags VALUES (11, 'транспорт');
INSERT INTO public.tags VALUES (12, 'новус');
INSERT INTO public.tags VALUES (13, 'концерт');
INSERT INTO public.tags VALUES (14, 'нетфлікс');
INSERT INTO public.tags VALUES (15, 'джинси');
INSERT INTO public.tags VALUES (16, 'білети');
INSERT INTO public.tags VALUES (17, 'продукти');
INSERT INTO public.tags VALUES (18, 'лендінг');
INSERT INTO public.tags VALUES (19, 'куртка');
INSERT INTO public.tags VALUES (20, 'метро');
INSERT INTO public.tags VALUES (21, 'вітаміни');
INSERT INTO public.tags VALUES (22, 'кава');
INSERT INTO public.tags VALUES (23, 'светр');


--
-- Data for Name: transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.transactions VALUES (1, 1, 1, 42000.00, '2026-11-05', 'Зарплата', NULL, NULL);
INSERT INTO public.transactions VALUES (2, 1, 1, 42000.00, '2026-10-05', 'Зарплата', NULL, NULL);
INSERT INTO public.transactions VALUES (3, 1, 1, 42000.00, '2026-09-05', 'Зарплата', NULL, NULL);
INSERT INTO public.transactions VALUES (4, 1, 1, 42000.00, '2026-08-05', 'Зарплата', NULL, NULL);
INSERT INTO public.transactions VALUES (5, 1, 1, 42000.00, '2026-07-05', 'Зарплата', NULL, NULL);
INSERT INTO public.transactions VALUES (6, 1, 2, 6000.00, '2026-11-09', 'Проєкт на замовлення', NULL, NULL);
INSERT INTO public.transactions VALUES (7, 1, 2, 6700.00, '2026-10-09', 'Проєкт на замовлення', NULL, NULL);
INSERT INTO public.transactions VALUES (8, 1, 2, 7400.00, '2026-09-09', 'Проєкт на замовлення', NULL, NULL);
INSERT INTO public.transactions VALUES (9, 1, 2, 8100.00, '2026-08-09', 'Проєкт на замовлення', NULL, NULL);
INSERT INTO public.transactions VALUES (10, 1, 2, 8800.00, '2026-07-09', 'Проєкт на замовлення', NULL, NULL);
INSERT INTO public.transactions VALUES (11, 1, 4, 650.00, '2026-11-02', 'Сільпо', NULL, NULL);
INSERT INTO public.transactions VALUES (12, 1, 4, 747.00, '2026-10-02', 'АТБ', NULL, NULL);
INSERT INTO public.transactions VALUES (13, 1, 4, 844.00, '2026-09-02', 'Ринок', NULL, NULL);
INSERT INTO public.transactions VALUES (14, 1, 4, 941.00, '2026-08-02', 'Фора', NULL, NULL);
INSERT INTO public.transactions VALUES (15, 1, 4, 1038.00, '2026-07-02', 'Сільпо', NULL, NULL);
INSERT INTO public.transactions VALUES (16, 1, 4, 685.00, '2026-11-09', 'АТБ', NULL, NULL);
INSERT INTO public.transactions VALUES (17, 1, 4, 782.00, '2026-10-09', 'Ринок', NULL, NULL);
INSERT INTO public.transactions VALUES (18, 1, 4, 879.00, '2026-09-09', 'Фора', NULL, NULL);
INSERT INTO public.transactions VALUES (19, 1, 4, 976.00, '2026-08-09', 'Сільпо', NULL, NULL);
INSERT INTO public.transactions VALUES (20, 1, 4, 1073.00, '2026-07-09', 'АТБ', NULL, NULL);
INSERT INTO public.transactions VALUES (21, 1, 4, 720.00, '2026-11-16', 'Ринок', NULL, NULL);
INSERT INTO public.transactions VALUES (22, 1, 4, 817.00, '2026-10-16', 'Фора', NULL, NULL);
INSERT INTO public.transactions VALUES (23, 1, 4, 914.00, '2026-09-16', 'Сільпо', NULL, NULL);
INSERT INTO public.transactions VALUES (24, 1, 4, 1011.00, '2026-08-16', 'АТБ', NULL, NULL);
INSERT INTO public.transactions VALUES (25, 1, 4, 1108.00, '2026-07-16', 'Ринок', NULL, NULL);
INSERT INTO public.transactions VALUES (26, 1, 4, 755.00, '2026-11-23', 'Фора', NULL, NULL);
INSERT INTO public.transactions VALUES (27, 1, 4, 852.00, '2026-10-23', 'Сільпо', NULL, NULL);
INSERT INTO public.transactions VALUES (28, 1, 4, 949.00, '2026-09-23', 'АТБ', NULL, NULL);
INSERT INTO public.transactions VALUES (29, 1, 4, 1046.00, '2026-08-23', 'Ринок', NULL, NULL);
INSERT INTO public.transactions VALUES (30, 1, 4, 1143.00, '2026-07-23', 'Фора', NULL, NULL);
INSERT INTO public.transactions VALUES (31, 1, 5, 300.00, '2026-11-07', 'Проїзд та таксі', NULL, NULL);
INSERT INTO public.transactions VALUES (32, 1, 5, 353.00, '2026-10-07', 'Проїзд та таксі', NULL, NULL);
INSERT INTO public.transactions VALUES (33, 1, 5, 406.00, '2026-09-07', 'Проїзд та таксі', NULL, NULL);
INSERT INTO public.transactions VALUES (34, 1, 5, 459.00, '2026-08-07', 'Проїзд та таксі', NULL, NULL);
INSERT INTO public.transactions VALUES (35, 1, 5, 512.00, '2026-07-07', 'Проїзд та таксі', NULL, NULL);
INSERT INTO public.transactions VALUES (36, 1, 8, 3100.00, '2026-11-10', 'Комунальні платежі', NULL, NULL);
INSERT INTO public.transactions VALUES (37, 1, 8, 3141.00, '2026-10-10', 'Комунальні платежі', NULL, NULL);
INSERT INTO public.transactions VALUES (38, 1, 8, 3182.00, '2026-09-10', 'Комунальні платежі', NULL, NULL);
INSERT INTO public.transactions VALUES (39, 1, 8, 3223.00, '2026-08-10', 'Комунальні платежі', NULL, NULL);
INSERT INTO public.transactions VALUES (40, 1, 8, 3264.00, '2026-07-10', 'Комунальні платежі', NULL, NULL);
INSERT INTO public.transactions VALUES (41, 1, 9, 420.00, '2026-11-03', 'Netflix та Spotify', NULL, NULL);
INSERT INTO public.transactions VALUES (42, 1, 9, 420.00, '2026-10-03', 'Netflix та Spotify', NULL, NULL);
INSERT INTO public.transactions VALUES (43, 1, 9, 420.00, '2026-09-03', 'Netflix та Spotify', NULL, NULL);
INSERT INTO public.transactions VALUES (44, 1, 9, 420.00, '2026-08-03', 'Netflix та Spotify', NULL, NULL);
INSERT INTO public.transactions VALUES (45, 1, 9, 420.00, '2026-07-03', 'Netflix та Spotify', NULL, NULL);
INSERT INTO public.transactions VALUES (46, 1, 6, 900.00, '2026-11-11', 'Кіно, кафе, концерт', NULL, NULL);
INSERT INTO public.transactions VALUES (47, 1, 6, 1111.00, '2026-10-11', 'Кіно, кафе, концерт', NULL, NULL);
INSERT INTO public.transactions VALUES (48, 1, 6, 1322.00, '2026-09-11', 'Кіно, кафе, концерт', NULL, NULL);
INSERT INTO public.transactions VALUES (49, 1, 6, 1533.00, '2026-08-11', 'Кіно, кафе, концерт', NULL, NULL);
INSERT INTO public.transactions VALUES (50, 1, 6, 1744.00, '2026-07-11', 'Кіно, кафе, концерт', NULL, NULL);
INSERT INTO public.transactions VALUES (51, 1, 10, 3200.00, '2026-11-19', 'Зимова куртка', NULL, NULL);
INSERT INTO public.transactions VALUES (52, 1, 7, 1450.00, '2026-11-17', 'Аптека та вітаміни', NULL, NULL);
INSERT INTO public.transactions VALUES (53, 1, 3, 2000.00, '2026-11-15', 'Подарунок від родини', NULL, NULL);
INSERT INTO public.transactions VALUES (54, 5, 1, 38000.00, '2026-11-13', 'Зарплата', NULL, NULL);
INSERT INTO public.transactions VALUES (55, 5, 4, 2100.00, '2026-11-16', 'Продукти на тиждень', NULL, NULL);
INSERT INTO public.transactions VALUES (56, 6, 2, 800.00, '2026-11-18', 'Міжнародний переказ', NULL, NULL);
INSERT INTO public.transactions VALUES (57, 7, 1, 54900.00, '2026-11-21', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (58, 7, 8, 2700.00, '2026-11-16', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (59, 7, 1, 54900.00, '2026-10-21', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (60, 7, 8, 3400.00, '2026-10-23', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (61, 7, 4, 1800.00, '2026-10-29', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (62, 7, 5, 3100.99, '2026-10-24', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (63, 7, 4, 4500.00, '2026-11-21', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (64, 8, 6, 2300.00, '2026-11-21', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (65, 8, 9, 980.00, '2026-11-21', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (66, 9, 10, 1200.00, '2026-11-21', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (67, 7, 12, 25900.00, '2026-11-21', 'Поповнення цілі: Одеса', NULL, NULL);
INSERT INTO public.transactions VALUES (68, 7, 12, 13000.00, '2026-11-21', 'Поповнення цілі: Фінансова подушка', NULL, NULL);
INSERT INTO public.transactions VALUES (69, 7, 12, 700.00, '2026-11-21', 'Поповнення цілі: Навушники', NULL, NULL);
INSERT INTO public.transactions VALUES (70, 10, 6, 4500.00, '2026-11-21', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (71, 10, 4, 1790.00, '2026-11-21', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (72, 10, 2, 17000.00, '2026-10-21', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (73, 10, 2, 1300.00, '2026-11-17', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (74, 10, 10, 3200.00, '2026-10-06', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (75, 10, 12, 9000.00, '2026-11-21', 'Поповнення цілі: Телефон', NULL, NULL);
INSERT INTO public.transactions VALUES (76, 1, 12, 3800.00, '2026-11-21', 'Поповнення цілі: Відпустка в Карпатах', NULL, NULL);
INSERT INTO public.transactions VALUES (77, 7, 3, 12000.00, '2026-12-03', 'др', NULL, NULL);
INSERT INTO public.transactions VALUES (78, 7, 4, 3200.00, '2026-12-04', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (79, 7, 7, 700.00, '2026-12-03', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (80, 7, 6, 120.00, '2026-12-03', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (81, 7, 12, 6000.00, '2026-12-03', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (82, 7, 10, 1469.00, '2026-12-03', NULL, NULL, NULL);
INSERT INTO public.transactions VALUES (83, 7, 8, 2300.00, '2026-12-03', 'Комунальні', 1, NULL);
INSERT INTO public.transactions VALUES (84, 7, 12, 700.00, '2026-12-01', 'Інернет, підписки', 2, NULL);
INSERT INTO public.transactions VALUES (85, 7, 12, 10000.00, '2026-12-03', 'Накопичення', 3, NULL);


--
-- Data for Name: transaction_tags; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.transaction_tags VALUES (1, 3);
INSERT INTO public.transaction_tags VALUES (2, 3);
INSERT INTO public.transaction_tags VALUES (3, 3);
INSERT INTO public.transaction_tags VALUES (4, 3);
INSERT INTO public.transaction_tags VALUES (5, 3);
INSERT INTO public.transaction_tags VALUES (36, 3);
INSERT INTO public.transaction_tags VALUES (37, 3);
INSERT INTO public.transaction_tags VALUES (38, 3);
INSERT INTO public.transaction_tags VALUES (39, 3);
INSERT INTO public.transaction_tags VALUES (40, 3);
INSERT INTO public.transaction_tags VALUES (41, 3);
INSERT INTO public.transaction_tags VALUES (42, 3);
INSERT INTO public.transaction_tags VALUES (43, 3);
INSERT INTO public.transaction_tags VALUES (44, 3);
INSERT INTO public.transaction_tags VALUES (45, 3);
INSERT INTO public.transaction_tags VALUES (54, 3);
INSERT INTO public.transaction_tags VALUES (53, 2);
INSERT INTO public.transaction_tags VALUES (6, 5);
INSERT INTO public.transaction_tags VALUES (7, 5);
INSERT INTO public.transaction_tags VALUES (8, 5);
INSERT INTO public.transaction_tags VALUES (9, 5);
INSERT INTO public.transaction_tags VALUES (10, 5);
INSERT INTO public.transaction_tags VALUES (57, 6);
INSERT INTO public.transaction_tags VALUES (58, 7);
INSERT INTO public.transaction_tags VALUES (59, 6);
INSERT INTO public.transaction_tags VALUES (60, 7);
INSERT INTO public.transaction_tags VALUES (61, 10);
INSERT INTO public.transaction_tags VALUES (62, 11);
INSERT INTO public.transaction_tags VALUES (63, 12);
INSERT INTO public.transaction_tags VALUES (64, 13);
INSERT INTO public.transaction_tags VALUES (65, 14);
INSERT INTO public.transaction_tags VALUES (66, 15);
INSERT INTO public.transaction_tags VALUES (70, 16);
INSERT INTO public.transaction_tags VALUES (71, 17);
INSERT INTO public.transaction_tags VALUES (73, 18);
INSERT INTO public.transaction_tags VALUES (74, 19);
INSERT INTO public.transaction_tags VALUES (78, 20);
INSERT INTO public.transaction_tags VALUES (79, 21);
INSERT INTO public.transaction_tags VALUES (80, 22);
INSERT INTO public.transaction_tags VALUES (82, 23);


--
-- Name: accounts_account_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.accounts_account_id_seq', 11, true);


--
-- Name: budgets_budget_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.budgets_budget_id_seq', 12, true);


--
-- Name: categories_category_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categories_category_id_seq', 13, true);


--
-- Name: category_rules_rule_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.category_rules_rule_id_seq', 228, true);


--
-- Name: email_codes_code_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.email_codes_code_id_seq', 7, true);


--
-- Name: goals_goal_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.goals_goal_id_seq', 9, true);


--
-- Name: import_batches_batch_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.import_batches_batch_id_seq', 1, false);


--
-- Name: recurring_payments_recurring_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.recurring_payments_recurring_id_seq', 3, true);


--
-- Name: tags_tag_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tags_tag_id_seq', 23, true);


--
-- Name: transactions_transaction_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.transactions_transaction_id_seq', 85, true);


--
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_user_id_seq', 5, true);


--
-- PostgreSQL database dump complete
--

\unrestrict ryXXvOabQ15Rl8ov1vbIGfbcOK1tFnsHgvrck6D0V5q9US58GkEmesMgeK3OhwC

