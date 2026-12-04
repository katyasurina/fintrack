/* ✏️ ПРОЄКТИ. Скріншоти кладеш у public/assets/ і вказуєш шлях тут. */
export interface Project {
  slug: string;
  n: string;
  year: string;
  title: string;
  kind: string;
  short: string;
  tags: string[];
  image: string;
  /** обкладинка для картки на головній (якщо є — показується замість image) */
  cover?: string;
  gallery: string[];
  /** підписи до gallery (за порядком) */
  captions?: string[];
  live: string;
  repo: string;
  wip?: boolean;
  bg: string;
  wide: boolean;
  task: string;
  solution: string[];
  stack: string[];
  learned: string;
}

export const PROJECTS: Project[] = [
  {
    slug: 'finance-tracker',
    bg: '#fae3dc',
    wide: true,
    n: '01',
    year: '2026',
    title: 'Finance Tracker',
    kind: 'Трекер особистих фінансів',
    short: 'Рахунки, бюджети й цілі в одному застосунку: облік доходів і витрат, фільтри, імпорт і експорт CSV, світла й темна тема.',
    tags: ['Dashboard', 'Аналітика', 'CSV', 'Dark mode'],
    image: '',
    cover: '/assets/fintrack-mockup.jpg',
    gallery: [],
    live: '',
    repo: '',
    task: 'Простий і зрозумілий інструмент, щоб бачити, куди йдуть гроші, без складних таблиць.',
    solution: ['Рахунки, категорії та бюджети в одному місці: баланс і ліміти оновлюються після кожної операції.', 'Список операцій з пошуком і фільтрами за типом, категорією та рахунком.', 'Імпорт і експорт CSV, світла та темна тема, адаптивний інтерфейс для телефона.'],
    stack: ['Уточнюється'],
    learned: 'Проєкт у роботі: тут зʼявиться опис, коли я допрацюю стек і функціонал.',
  },
  {
    slug: 'novatech-hub',
    bg: '#ddd5f8',
    wide: false,
    n: '02',
    year: '2026',
    title: 'NovaTech Hub',
    kind: 'Каталог і рейтинг гаджетів',
    short: 'Огляди гаджетів із чесним рейтингом, порівнянням, підбором гаджета та швидким пошуком.',
    tags: ['React', 'Vite', 'Express', 'Prisma', 'PostgreSQL'],
    image: '/assets/novatech.jpg',
    cover: '/assets/novatech-mockup.jpg',
    gallery: [],
    live: 'https://novatech-hub.vercel.app',
    repo: 'https://github.com/katyasurina/Novatech-hub',
    task: 'Зробити повноцінний продукт: каталог із відгуками, де кожна оцінка рахується з реальних відгуків, без «прикрас».',
    solution: [
      'Каталог із фільтрами, сторінка товару з гістограмою оцінок і трендовий рейтинг із прозорою формулою.',
      'Порівняння до 4 товарів, підбір гаджета за категорією й бюджетом, командна палітра Ctrl+K.',
      'Монорепозиторій: фронтенд, API та спільні zod-схеми.',
    ],
    stack: ['React', 'Vite', 'Tailwind', 'Zustand', 'React Query', 'Express', 'Prisma', 'PostgreSQL', 'Zod'],
    learned: 'Побудувала повний цикл: від схеми бази й API до продуманого інтерфейсу й анімацій.',
  },
  {
    slug: 'verra',
    bg: '#e4cdbc',
    wide: false,
    n: '03',
    year: '2026',
    title: 'Verra Estates',
    kind: 'Сайт агентства нерухомості',
    short: 'Мінімалістичний преміальний сайт із великою типографікою, пошуком обʼєктів і двома мовами.',
    tags: ['Web design', 'Front-end', 'UA / EN', 'Vercel'],
    image: '/assets/verra.jpg',
    cover: '/assets/verra-mockup.jpg',
    gallery: [],
    live: 'https://verra-orcin.vercel.app',
    repo: 'https://github.com/katyasurina/verra',
    task: 'Показати преміальну нерухомість Києва так, щоб сайт сам по собі відчувався дорогим: повітря, велика типографіка, нічого зайвого.',
    solution: [
      'Hero з великою типографікою та пошуком за локацією, типом, ціною й спальнями.',
      'Переключення мови UA / EN та налаштовувані кнопки зв’язку.',
      'Адаптивна верстка для телефонів і великих екранів, деплой на Vercel.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'Vite', 'Vercel'],
    learned: 'Попрацювала з типографікою, ритмом відступів і дрібними взаємодіями, які створюють відчуття якості.',
  },
  {
    slug: 'neorly',
    bg: '#d8eaff',
    wide: true,
    n: '04',
    year: '2026',
    title: 'Neorly',
    kind: 'AI-платформа для навчання',
    short: 'Завантажуєш PDF чи конспект — отримуєш структурований конспект, флешкартки та тести з поясненнями.',
    tags: ['Next.js', 'Supabase', 'Prisma', 'AI', 'Framer Motion'],
    image: '/assets/neorly.jpg',
    cover: '/assets/neorly-mockup.jpg',
    gallery: [
      '/assets/neorly-upload.jpg',
      '/assets/neorly-library.jpg',
      '/assets/neorly-pack.jpg',
      '/assets/neorly-study.jpg',
      '/assets/neorly-tests.jpg',
      '/assets/neorly-register.jpg',
      '/assets/neorly-cta.jpg',
    ],
    captions: [
      'Створення пакета: назва, що згенерувати, рівень деталізації та завантаження файлу',
      'Бібліотека: усі збережені матеріали з пошуком, фільтрами й двома видами відображення',
      'Пакет матеріалів: конспект, флешкартки й тести в одному місці',
      'Режим вивчення флешкарток зі свайпами та гарячими клавішами',
      'Тести з поясненнями до кожної відповіді',
      'Реєстрація',
      'Блок з результатами для користувачів на лендингу',
    ],
    live: 'https://neorly.devs.li',
    repo: '',
    task: 'Студентам потрібно годинами переписувати лекції у конспекти й картки. Я хотіла зробити інструмент, який робить це за секунди й дає вчитися одразу.',
    solution: [
      'Завантаження PDF, DOCX, PPTX, TXT і генерація конспекту, флешкарток та тестів за допомогою AI.',
      'Режим вивчення зі свайпами й гарячими клавішами, інтервальне повторення карток.',
      'Авторизація та база на Supabase, дані через Prisma, експорт конспекту в PDF.',
    ],
    stack: ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind 4', 'Supabase Auth', 'Prisma', 'PostgreSQL', 'Framer Motion'],
    learned: 'Зв’язала авторизацію, базу й AI-генерацію в один потік та навчилась показувати користувачу зрозумілі стани очікування й помилок.',
  },
];
