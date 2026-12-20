# Hikaru — личная аниме-библиотека

Полнофункциональный учебный React/Express-проект: внешний каталог Shikimori, регистрация, приватные статусы, избранное, оценки 1–10, отзывы и тематические подборки. Название — рабочее проектное решение.

Приватный репозиторий: https://github.com/Calton-GT/hikaru-anime-library .
Удалённый CI успешно выполнен: https://github.com/Calton-GT/hikaru-anime-library/actions/runs/50658737147 .

## Быстрый старт

Опубликованная версия: https://hikaru-anime-library.vercel.app
Vercel + Neon PostgreSQL (бесплатный план). Анонимная доступность и 7 браузерных тестов подтверждены 20.12.2026. Тестовые аккаунты example.test не относятся к UX-опросу.

```powershell
npm ci
npm run dev:api
# Во втором терминале из той же папки:
npm run dev:web
```

Открыть `http://localhost:5173`. Нужен Node.js 22.13+ в ветке 22.x. Локальная SQLite создаётся автоматически в `backend/data/anime.db`.

Docker с PostgreSQL: `docker compose up -d --build`, затем `http://localhost:8080`.

Проверки: `npm run lint`, `npm test`, `npm run build`. Подробные команды браузерных тестов, PostgreSQL и Vercel — в `docs/RUN-DEPLOY.md`.

## Стек и устройство

React + TypeScript + Vite + react-router-dom; Express + Zod; PostgreSQL production/Docker, SQLite local; HttpOnly sessions, scrypt, проверка origin и прав владельца. Папки `pages`, `components`, `hooks`, `utils`, `services`, `context`. Схема БД — `backend/src/schema.sql`; API — `backend/src/app.js`. Нормализованные внешние данные и резервный снимок содержат источник и время получения. Снимок не является вымышленными mock-данными; тестовые fixtures явно отделены.

## Материалы курсовой

- `docs/Курсовая_Hikaru.docx` — текст по примеру одногруппника, с честными заполнителями для незавершённых внешних этапов.
- `docs/metrics.csv`, `docs/production-metrics.csv`, `docs/METRICS.md`, `docs/evidence` — локальные и отдельные production-замеры с исходными отчётами.
- `docs/CHECKLIST.md` — статус каждого требования.
- `docs/TO-FILL.md` — недостающие данные и действия.
- `docs/UX-study.md` — анкета, протокол и формула SUS; CSV-шаблоны рядом.
- `docs/FIGMA.md` — экраны, компоненты и прототипные переходы.

## Неподтверждённые внешние этапы

Figma: https://www.figma.com/design/xZ6APW9eci1trjoUj86Ak4/ . Добавлены 24 редактируемых фрейма; desktop, mobile и 404 flows проверены в Present. Сохранена резервная копия `docs/Hikaru-prototype.fig`. Редактор предупреждает о синхронизации — открытие обновлённого файла другим пользователем пока не подтверждено. Подробности и ссылка на flow — в `docs/FIGMA.md`.

GitHub Actions: удалённый `verify` успешен; `deploy` отключён до настройки отдельного токена Vercel. Публикация через Vercel CLI выполнена отдельно. Журнал и ограничения — в `docs/CI.md`.

UX-опрос реальных людей не проводился. Ни SUS, ни времена участников, ни эффект UX-правок не выдуманы. Локальные и production-метрики не смешиваются.
