# Удалённая проверка проекта

Репозиторий: https://github.com/Calton-GT/hikaru-anime-library (приватный).

20 декабря 2026 года GitHub Actions выполнил workflow на удалённом Ubuntu-runner.
Успешный запуск: https://github.com/Calton-GT/hikaru-anime-library/actions/runs/50658737147
Коммит: `7486b38684357922df071f13e5d56331fb3264c3`.

## Что проверено

| Шаг | Результат |
|---|---|
| `npm ci` | success |
| Линтеры frontend/backend | success |
| Серверные тесты | success |
| PostgreSQL integration в service container | success |
| TypeScript + Vite build | success |
| Сборка и структурная проверка Figma-плагина | success |
| 7 Playwright-сценариев | success |
| Загрузка артефактов теста | success |
| `deploy` | **skipped** |

Первый запуск `50658060905` завершился ошибкой: структурный тест плагина пытался записать отчёт в отсутствующий каталог `docs/evidence`. В скрипт добавлено создание каталога. Повторная проверка успешна; оба журнала сохранены в `docs/evidence/github-ci-*.txt`, сведения о шагах — в `github-ci-success.json`.

## Почему автоматический деплой пока отключён

Публичная версия уже работает: https://hikaru-anime-library.vercel.app .
Она опубликована через локальный Vercel CLI, а не через GitHub Actions.

Vercel CLI вернул `classic_token_required`: OAuth-вход не может выпускать персональные токены.
Для CD нужно отдельно создать подходящий токен Vercel и сохранить его в GitHub Secrets как `VERCEL_TOKEN`; также задать `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` и переменную репозитория `VERCEL_DEPLOY_ENABLED=true`. Production `DATABASE_URL` остаётся в Vercel.

Идентификаторы `VERCEL_ORG_ID` и `VERCEL_PROJECT_ID` уже сохранены. Токен ещё не создан, включающая переменная пока не задана.

Токен нельзя коммитить, включать в архив или отправлять в чат. Следует выбрать минимальную доступную область действия и срок, а после защиты отозвать ненужный доступ.
До настройки секрета успешный CI не выдаётся за полностью выполненный CI/CD.

## Повторный запуск

Workflow запускается при push в `main`, pull request и вручную из вкладки Actions.
Деплой разрешён только для push в `main` после успешного `verify` и включения указанной переменной.
