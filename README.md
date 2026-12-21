# Hikaru — личная аниме-библиотека

Веб-приложение для ведения списка просмотра: пять статусов, независимое избранное, личные оценки 1–10, приватные отзывы и тематические подборки. Каталог поступает из Shikimori API; при недоступности источника используется сохранённый снимок с адресом и временем получения.

Сайт: https://hikaru-anime-library.vercel.app
Репозиторий: https://github.com/Calton-GT/hikaru-anime-library
Макет: https://www.figma.com/design/xZ6APW9eci1trjoUj86Ak4/

## Локальный запуск

Нужен Node.js 22.13+ в ветке 22.x.

```powershell
npm ci
npm run dev:api
# Во втором терминале из той же папки:
npm run dev:web
```

Открыть `http://localhost:5173`. Vite проксирует `/api` на `127.0.0.1:3001`. Локальная SQLite создаётся в `backend/data/anime.db` автоматически. Для обычного запуска переменные окружения не обязательны; примеры находятся в `frontend/.env.example` и `backend/.env.example`.

## Docker и PostgreSQL

```powershell
docker compose up -d --build
```

Интерфейс: `http://localhost:8080`. Диагностика API: `http://127.0.0.1:3002/api/health`. PostgreSQL доступна локально на порту 5433; пароль для учебной среды задаётся `POSTGRES_PASSWORD`. Данные хранятся в именованном томе. Остановка без удаления данных: `docker compose stop`.

## Проверки

```powershell
npm run lint
npm test
npm run build
npx --prefix frontend playwright install chromium
# При запущенных API и frontend:
npx --prefix frontend playwright test --config frontend/playwright.config.cjs
```

Для PostgreSQL integration задайте `TEST_DATABASE_URL` отдельной тестовой базы, затем выполните `npm run test:postgres --workspace backend`. Не используйте для теста рабочую БД.
Для браузерных проверок опубликованной версии задайте `$env:TEST_BASE_URL='https://hikaru-anime-library.vercel.app'`.

## Структура

- `frontend/src/pages` — страницы, включая динамические маршруты и 404.
- `frontend/src/components`, `hooks`, `services`, `utils`, `context` — повторно используемые элементы, загрузка данных, HTTP-клиент и сеанс.
- `backend/src/app.js` — REST API; `schema.sql` — таблицы и ограничения; `db.js` — адаптеры SQLite/PostgreSQL.
- `backend/data/catalog-snapshot.json` — резервный снимок внешнего каталога.
- `api/index.js`, `vercel.json` — serverless-вход и конфигурация публикации.
- `.github/workflows/ci.yml` — проверки push в main, pull request и ручной запуск.

Сеансы используют HttpOnly cookie; сервер проверяет владельца личных объектов, Origin и входные данные. Production подключается к PostgreSQL через `DATABASE_URL`; локальный файл SQLite в serverless не используется.

## Сборка и публикация

`npm run build` создаёт `frontend/dist`. Vercel устанавливает зависимости командой `npm ci --include=dev` и использует общий корень проекта для клиента и API. В окружении Vercel задаются `DATABASE_URL`, `NODE_ENV=production`, `APP_ORIGIN` с постоянным origin сайта.

CI выполняет линтеры, серверные тесты, PostgreSQL integration, сборку и Playwright. Отдельная задача `deploy` включается только после задания GitHub Secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` и переменной `VERCEL_DEPLOY_ENABLED=true`. До этого выполняется только проверка; опубликованный сайт развёрнут через Vercel CLI. Секреты и локальные БД не входят в репозиторий или архив.

## Измерения

После production-сборки и запуска preview на `127.0.0.1:5173`:

```powershell
node scripts/measure.mjs current
node scripts/measure-production.mjs
```

Для счётчика обновлений карточек предварительно соберите клиент с `VITE_MEASURE_RENDERS=true` и выполните `node scripts/measure-renders.mjs current`. В обычной сборке переменная не задаётся. Отчёты записываются в `reports`, не добавляются в Git и не заменяют исходные замеры курсовой.
