import "dotenv/config";
import { createDatabase } from "./db.js";
import { createApp } from "./app.js";
const db = await createDatabase();
const app = createApp(db);
const port = Number(process.env.PORT) || 3001;
const server = app.listen(port, () =>
  console.log(`API: http://localhost:${port} (${db.kind})`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () =>
    server.close(async () => {
      await db.close();
      process.exit(0);
    }),
  );
