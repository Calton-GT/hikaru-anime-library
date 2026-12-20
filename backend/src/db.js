import { mkdir, readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import pg from "pg";

export async function createDatabase(url = process.env.DATABASE_URL) {
  let pool, sqlite;
  if (url && String(url).startsWith("postgres"))
    pool = new pg.Pool({ connectionString: url, max: 5 });
  else {
    if (process.env.NODE_ENV === "production")
      throw new Error("DATABASE_URL is required in production");
    const { DatabaseSync } = await import("node:sqlite");
    const path =
      url === ":memory:"
        ? ":memory:"
        : process.env.SQLITE_PATH || resolve("data/anime.db");
    if (path !== ":memory:") await mkdir(dirname(path), { recursive: true });
    sqlite = new DatabaseSync(path);
    sqlite.exec("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;");
  }
  const query = async (sql, args = []) => {
    if (pool) {
      let i = 0;
      return (
        await pool.query(
          sql.replace(/\?/g, () => `$${++i}`),
          args,
        )
      ).rows;
    }
    const stmt = sqlite.prepare(sql);
    return /^(SELECT|WITH|INSERT.*RETURNING)/i.test(sql.trim())
      ? stmt.all(...args)
      : (stmt.run(...args), []);
  };
  const schema = await readFile(
    new URL("./schema.sql", import.meta.url),
    "utf8",
  );
  if (pool) await pool.query(schema);
  else sqlite.exec(schema);
  return {
    query,
    close: () => (pool ? pool.end() : sqlite.close()),
    kind: pool ? "postgresql" : "sqlite",
  };
}
