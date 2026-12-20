# Чек-лист требований

| Требование | Статус | Проверяемый материал |
|---|---|---|
| Цели, аудитория, 10 User Stories | Выполнено локально | Курсовая, раздел 1.1 |
| Интерактивная Figma | Создано; Present проверен, облачная синхронизация требует проверки | 24 нативных фрейма; FIGMA.md, Hikaru-prototype.fig |
| React + Vite, переиспользуемые компоненты | Выполнено | frontend/src |
| pages/components/hooks/utils/services/context | Выполнено | frontend/src |
| react-router-dom, 6+ страниц, динамические пути, 404 | Выполнено и проверено | App.tsx, браузерные тесты |
| Каталог из внешнего источника | Выполнено | backend/src/catalog.js, snapshot c fetchedAt |
| Регистрация, вход, личные данные | Выполнено и проверено | backend/src/auth.js, app.js, tests |
| Статусы, избранное, рейтинг 1–10, приватный отзыв | Выполнено и проверено | полный браузерный сценарий |
| Приватные подборки: CRUD и состав | Выполнено и проверено | API, страницы Collections/CollectionDetail |
| Loading/error/empty: каталог, библиотека, отзывы, подборки | Реализовано; loading/error/empty и гостевой доступ проверены автоматически | ui.tsx, страницы, workflow.spec.cjs, states.spec.cjs |
| Размер JS/CSS, FCP/LCP, обновления карточек | Локальные этапы + три отдельных production Lighthouse | metrics.csv, production-metrics.csv, evidence/*.json/html |
| Изменение метрик по этапам | Три реальных контрольных состояния, не исторические данные | baseline, optimized, final |
| REST API Express | Выполнено | backend/src/app.js |
| PostgreSQL + SQLite | Выполнено и проверено | schema.sql, db.js, PostgreSQL integration |
| Dockerfile фронта/бэка + Compose | Собрано и запущено локально | docker-compose.yml, Dockerfiles |
| CI линтеры/тесты/сборка | **Удалённый verify успешен** | Actions run 50658737147, CI.md, журналы |
| Автоматический деплой main | **Не выполнен** | Нужен отдельный токен Vercel; deploy skipped |
| Vercel реальный деплой | **Выполнено и проверено** | https://hikaru-anime-library.vercel.app; Neon PostgreSQL, HTTP 200, 7 Playwright passed |
| UX: 5–10 реальных участников, Google Forms | **Не проведено** | UX-study.md, CSV-шаблоны |
| SUS, время, ошибки, правки по данным | Методика готова; результатов нет | UX-study.md, ux-results-template.csv |
| Курсовая DOCX по образцу | Подготовлена как версия с незаполненными внешними этапами | docs/Курсовая_Hikaru.docx |
| README, метрики, чек-лист, список незаполненных данных | Выполнено | README.md, docs |

Наличие файлов конфигурации не равно успешному удалённому запуску. Автоматические тестовые аккаунты и результаты Playwright не являются участниками UX-исследования.

