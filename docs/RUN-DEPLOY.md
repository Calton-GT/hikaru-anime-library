# Запуск, публикация и контроль

## Локально из корня

Нужен Node.js 22.13+ в ветке 22.x (локально также проверялось на установленном Node.js 26.13).

```powershell
npm ci
npm run dev:api
# В другом терминале:
npm run dev:web
```

Открыть `http://localhost:5173`. Копирование `.env` не обязательно: для локального запуска выбраны SQLite и same-origin proxy. Не задавайте `VITE_API_URL=http://localhost:3001/api`: это обходит proxy и создаёт cross-origin запросы. Оставьте `VITE_API_URL=/api`.

## Docker

```powershell
docker compose up -d --build
```

UI и проксированный API: `http://localhost:8080`. Прямая диагностика API: `http://127.0.0.1:3002/api/health`. PostgreSQL для локальной диагностики: `127.0.0.1:5433` (пароль из `.env`/Compose, только для учебной локальной среды). Данные находятся в именованном томе. Остановка без удаления данных: `docker compose stop`.

## Проверки

```powershell
npm run lint
npm test
npm run build
npx --prefix frontend playwright install chromium
# Запустить API и preview/development frontend, затем:
npx --prefix frontend playwright test --config frontend/playwright.config.cjs
```

PostgreSQL integration (используйте тестовую БД, не рабочую):

```powershell
$env:TEST_DATABASE_URL='postgresql://USER:PASSWORD@HOST:PORT/TEST_DB'
npm run test:postgres --workspace backend
```

## Vercel — реальные шаги после входа пользователя

Публикация уже выполнена 20.12.2026: https://hikaru-anime-library.vercel.app . Подключена Neon PostgreSQL на бесплатном плане. `/api/health` возвращает `{"status":"ok","database":"postgresql"}`. На публичном URL прошли 7 Playwright-тестов. Ниже — инструкция повторного развёртывания, а не список текущих блокировок.

1. Войти: `npx vercel@69.6.0 login` (пользователь выполняет авторизацию).
2. Создать PostgreSQL у выбранного провайдера. Не использовать SQLite в serverless. Проверить тариф и не вводить реальные персональные данные до согласования условий эксплуатации.
3. В Vercel задать `DATABASE_URL`, `NODE_ENV=production`, `APP_ORIGIN=https://РЕАЛЬНЫЙ-ДОМЕН`. `APP_ORIGIN` без завершающего `/`, только доверенные origin через запятую.
4. Из корня проекта выполнить `npx vercel@69.6.0`, выбрать личный/учебный scope и проект. Не задавать frontend как root: API и backend должны попасть в тот же проект.
5. Проверить `/api/health`, регистрацию, приватность между двумя тестовыми аккаунтами, прямое открытие `/anime/:id` и 404. После получения постоянного домена обновить `APP_ORIGIN` и повторно опубликовать `--prod`.
6. Обновить фактический URL в курсовой и README при смене проекта. Текущая публикация подтверждена; отдельно подтверждён удалённый CI verify. Автоматический deploy пока отключён.

## GitHub Actions

Приватный репозиторий создан: https://github.com/Calton-GT/hikaru-anime-library . Удалённый verify успешно выполнен: https://github.com/Calton-GT/hikaru-anime-library/actions/runs/50658737147 . Подробности — CI.md.

Для автоматического deploy настроить secrets `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` и переменную `VERCEL_DEPLOY_ENABLED=true`. Production DATABASE_URL хранить в Vercel, не в YAML. До настройки секретов deploy пропускается. CLI с OAuth-входом вернул `classic_token_required`; существующая локальная авторизация не копируется в GitHub.

## Измерения

`node scripts/measure.mjs STAGE` запускает Lighthouse для главной страницы production preview на `127.0.0.1:5173`. `node scripts/measure-renders.mjs STAGE` считает committed renders карточек для ввода abcde без отправки запроса. Для счётчика предварительно собрать с `VITE_MEASURE_RENDERS=true`; для обычной сборки оставить переменную незаданной. Локальные FCP/LCP не включают задержку production сети. Baseline-source — исходное контрольное состояние до memo/lazy; его не следует подменять текущими файлами при повторном сравнении.

`node scripts/measure-production.mjs` — три отдельных production-прогона с медианой; исходные отчёты сохраняются в evidence. Для production Playwright задайте `$env:TEST_BASE_URL='https://hikaru-anime-library.vercel.app'` перед командой тестирования.
