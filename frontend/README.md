# Клиент Hikaru

React, TypeScript, Vite и React Router. Команды выполняются из корня репозитория:

```powershell
npm ci
npm run dev:api
# Во втором терминале:
npm run dev:web
```

Интерфейс: `http://localhost:5173`. Vite проксирует `/api` на Express (`127.0.0.1:3001`), поэтому для обычного локального запуска менять адрес API не нужно.

## Код

- `src/pages` — страницы и динамические маршруты.
- `src/components` — карточки, формы, навигация и состояния списков.
- `src/context/AuthContext.tsx` — текущий сеанс.
- `src/services/api.ts` — типы и HTTP-запросы.
- `src/hooks` — асинхронная загрузка и измерительный счётчик обновлений.
- `src/styles.css` — оформление и адаптивная сетка.

Проверки: `npm run lint`, `npm run build`; браузерные сценарии — `*.spec.cjs`.
Полная инструкция, Docker и условия публикации находятся в корневом README и `docs/RUN-DEPLOY.md`.
