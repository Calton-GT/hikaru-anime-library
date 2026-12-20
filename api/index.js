import { createDatabase } from "../backend/src/db.js";
import { createApp } from "../backend/src/app.js";
let application;
export default async function handler(req, res) {
  try {
    application ||= createDatabase()
      .then((db) => createApp(db))
      .catch((e) => {
        application = undefined;
        throw e;
      });
    return (await application)(req, res);
  } catch (e) {
    console.error("API initialization failed:", e.message);
    return res
      .status(503)
      .json({
        error: "База данных недоступна. Проверьте production-конфигурацию.",
      });
  }
}
