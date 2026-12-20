import express from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { randomUUID } from "node:crypto";
import { z, ZodError } from "zod";
import { hashPassword, verifyPassword, sessionToken, digest } from "./auth.js";
import { catalog as liveCatalog } from "./catalog.js";
const now = () => new Date().toISOString();
const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const idSchema = z.coerce.number().int().positive().max(2147483647);
const credentials = z.object({
  email: z
    .email()
    .max(254)
    .transform((v) => v.toLowerCase()),
  password: z.string().min(10).max(128),
});
const entrySchema = z.object({
  status: z.enum(["watching", "completed", "planned", "on_hold", "dropped"]),
  favorite: z.boolean().default(false),
});
const collectionSchema = z.object({
  title: z.string().trim().min(1).max(100),
  description: z.string().trim().max(1000).default(""),
});
export function createApp(
  db,
  { catalog = liveCatalog, disableRateLimit = false } = {},
) {
  const app = express();
  app.disable("x-powered-by");
  if (process.env.VERCEL) app.set("trust proxy", 1);
  app.use(
    helmet({ contentSecurityPolicy: false }),
    express.json({ limit: "32kb" }),
    cookieParser(),
  );
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      const origin = req.get("origin");
      const allowed = (
        process.env.APP_ORIGIN ||
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3001,http://127.0.0.1:3001"
      ).split(",");
      if (origin && !allowed.includes(origin))
        return res.status(403).json({ error: "Недопустимый источник запроса" });
    }
    next();
  });
  if (!disableRateLimit) {
    app.use(
      "/api",
      rateLimit({
        windowMs: 60000,
        limit: 200,
        standardHeaders: "draft-8",
        legacyHeaders: false,
      }),
    );
    app.use(
      "/api/auth",
      rateLimit({
        windowMs: 900000,
        limit: 30,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { error: "Слишком много попыток. Повторите через 15 минут." },
      }),
    );
  }
  app.use("/api", async (req, res, next) => {
    const token = req.cookies.session;
    if (token) {
      const rows = await db.query(
        "SELECT u.id,u.email,u.name,u.created_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?",
        [digest(token), now()],
      );
      req.user = rows[0];
    }
    next();
  });
  const auth = (req, res, next) =>
    req.user ? next() : res.status(401).json({ error: "Войдите в аккаунт" });
  const putAnime = async (id) => {
    const a = await catalog.get(id);
    await db.query(
      "INSERT INTO anime(id,title,data,updated_at) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,data=excluded.data,updated_at=excluded.updated_at",
      [a.id, a.title, JSON.stringify(a), now()],
    );
    return a;
  };
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };
  const login = async (res, user) => {
    const token = sessionToken();
    await db.query("DELETE FROM sessions WHERE expires_at<?", [now()]);
    await db.query(
      "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)",
      [
        digest(token),
        user.id,
        new Date(Date.now() + 7 * 86400000).toISOString(),
      ],
    );
    res.cookie("session", token, { ...cookieOptions, maxAge: 7 * 86400000 });
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      created_at: user.created_at,
    };
  };
  app.get("/api/health", async (req, res) => {
    await db.query("SELECT 1 AS ok");
    res.json({ status: "ok", database: db.kind });
  });
  app.post("/api/auth/register", async (req, res) => {
    const data = credentials
      .extend({ name: z.string().trim().min(2).max(60) })
      .parse(req.body);
    const user = {
      id: randomUUID(),
      email: data.email,
      name: data.name,
      created_at: now(),
    };
    const passwordHash = await hashPassword(data.password);
    try {
      await db.query(
        "INSERT INTO users(id,email,name,password_hash,created_at) VALUES(?,?,?,?,?)",
        [user.id, user.email, user.name, passwordHash, user.created_at],
      );
    } catch (e) {
      if (e.code === "23505" || String(e.message).includes("UNIQUE"))
        fail(409, "Этот email уже зарегистрирован");
      throw e;
    }
    res.status(201).json({ user: await login(res, user) });
  });
  app.post("/api/auth/login", async (req, res) => {
    const data = credentials.parse(req.body);
    const [u] = await db.query("SELECT * FROM users WHERE email=?", [
      data.email,
    ]);
    if (!u || !(await verifyPassword(data.password, u.password_hash)))
      fail(401, "Неверный email или пароль");
    res.json({ user: await login(res, u) });
  });
  app.post("/api/auth/logout", async (req, res) => {
    if (req.cookies.session)
      await db.query("DELETE FROM sessions WHERE token_hash=?", [
        digest(req.cookies.session),
      ]);
    res.clearCookie("session", cookieOptions).json({ ok: true });
  });
  app.get("/api/auth/me", (req, res) => res.json({ user: req.user || null }));
  app.get("/api/anime", async (req, res) => {
    const q = z
      .object({
        search: z.string().max(100).default(""),
        page: z.coerce.number().int().min(1).max(100).default(1),
        genre: z.string().regex(/^\d*$/).default(""),
        score: z.enum(["", "6", "7", "8", "9"]).default(""),
        order: z.enum(["ranked", "popularity", "aired_on"]).default("ranked"),
      })
      .parse(req.query);
    res.json(await catalog.list(q));
  });
  app.get("/api/anime/:id", async (req, res) => {
    const id = idSchema.parse(req.params.id);
    let a;
    const [stored] = await db.query(
      "SELECT data,updated_at FROM anime WHERE id=?",
      [id],
    );
    if (stored && Date.now() - Date.parse(stored.updated_at) < 86400000)
      a = JSON.parse(stored.data);
    else a = await putAnime(id);
    res.json(a);
  });
  app.get("/api/library", auth, async (req, res) => {
    const rows = await db.query(
      "SELECT l.*,a.data,r.score FROM library_entries l JOIN anime a ON a.id=l.anime_id LEFT JOIN ratings r ON r.user_id=l.user_id AND r.anime_id=l.anime_id WHERE l.user_id=? ORDER BY l.updated_at DESC",
      [req.user.id],
    );
    res.json({
      items: rows.map(({ data, ...r }) => ({
        ...r,
        favorite: !!r.favorite,
        anime: JSON.parse(data),
      })),
    });
  });
  app.put("/api/library/:id", auth, async (req, res) => {
    const id = idSchema.parse(req.params.id),
      d = entrySchema.parse(req.body);
    await putAnime(id);
    await db.query(
      "INSERT INTO library_entries(user_id,anime_id,status,favorite,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,anime_id) DO UPDATE SET status=excluded.status,favorite=excluded.favorite,updated_at=excluded.updated_at",
      [req.user.id, id, d.status, Number(d.favorite), now()],
    );
    res.json({ ok: true });
  });
  app.delete("/api/library/:id", auth, async (req, res) => {
    await db.query(
      "DELETE FROM library_entries WHERE user_id=? AND anime_id=?",
      [req.user.id, idSchema.parse(req.params.id)],
    );
    res.json({ ok: true });
  });
  app.get("/api/reviews", auth, async (req, res) => {
    const rows = await db.query(
      "SELECT r.*,a.data FROM reviews r JOIN anime a ON a.id=r.anime_id WHERE r.user_id=? ORDER BY r.updated_at DESC",
      [req.user.id],
    );
    const ratings = await db.query(
      "SELECT r.*,a.data FROM ratings r JOIN anime a ON a.id=r.anime_id WHERE r.user_id=?",
      [req.user.id],
    );
    res.json({
      items: rows.map(({ data, ...r }) => ({
        ...r,
        anime: JSON.parse(data),
        score: ratings.find((t) => t.anime_id === r.anime_id)?.score || null,
      })),
      ratings: ratings.map(({ data, ...r }) => ({
        ...r,
        anime: JSON.parse(data),
      })),
    });
  });
  app.put("/api/reviews/:id", auth, async (req, res) => {
    const id = idSchema.parse(req.params.id),
      { body } = z
        .object({ body: z.string().trim().min(10).max(5000) })
        .parse(req.body);
    await putAnime(id);
    await db.query(
      "INSERT INTO reviews(id,user_id,anime_id,body,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,anime_id) DO UPDATE SET body=excluded.body,updated_at=excluded.updated_at",
      [randomUUID(), req.user.id, id, body, now()],
    );
    res.json({ ok: true });
  });
  app.delete("/api/reviews/:id", auth, async (req, res) => {
    await db.query("DELETE FROM reviews WHERE user_id=? AND anime_id=?", [
      req.user.id,
      idSchema.parse(req.params.id),
    ]);
    res.json({ ok: true });
  });
  app.put("/api/ratings/:id", auth, async (req, res) => {
    const id = idSchema.parse(req.params.id),
      { score } = z
        .object({ score: z.number().int().min(1).max(10) })
        .parse(req.body);
    await putAnime(id);
    await db.query(
      "INSERT INTO ratings(user_id,anime_id,score,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id,anime_id) DO UPDATE SET score=excluded.score,updated_at=excluded.updated_at",
      [req.user.id, id, score, now()],
    );
    res.json({ ok: true });
  });
  app.delete("/api/ratings/:id", auth, async (req, res) => {
    await db.query("DELETE FROM ratings WHERE user_id=? AND anime_id=?", [
      req.user.id,
      idSchema.parse(req.params.id),
    ]);
    res.json({ ok: true });
  });
  const ownCollection = async (slug, user) => {
    const [c] = await db.query(
      "SELECT * FROM collections WHERE slug=? AND user_id=?",
      [slug, user],
    );
    if (!c) fail(404, "Подборка не найдена");
    return c;
  };
  app.get("/api/collections", auth, async (req, res) => {
    const rows = await db.query(
      "SELECT * FROM collections WHERE user_id=? ORDER BY created_at DESC",
      [req.user.id],
    );
    const items = await db.query(
      "SELECT ci.collection_id,a.data FROM collection_items ci JOIN collections c ON c.id=ci.collection_id JOIN anime a ON a.id=ci.anime_id WHERE c.user_id=?",
      [req.user.id],
    );
    res.json({
      items: rows.map((c) => ({
        ...c,
        items: items
          .filter((i) => i.collection_id === c.id)
          .map((i) => JSON.parse(i.data)),
      })),
    });
  });
  app.post("/api/collections", auth, async (req, res) => {
    const d = collectionSchema.parse(req.body),
      id = randomUUID(),
      slug = id;
    await db.query(
      "INSERT INTO collections(id,user_id,slug,title,description,created_at) VALUES(?,?,?,?,?,?)",
      [id, req.user.id, slug, d.title, d.description, now()],
    );
    res.status(201).json({ slug });
  });
  app.get("/api/collections/:slug", auth, async (req, res) => {
    const c = await ownCollection(req.params.slug, req.user.id);
    const items = await db.query(
      "SELECT a.data FROM collection_items ci JOIN anime a ON a.id=ci.anime_id WHERE ci.collection_id=? ORDER BY ci.added_at DESC",
      [c.id],
    );
    res.json({ ...c, items: items.map((i) => JSON.parse(i.data)) });
  });
  app.patch("/api/collections/:slug", auth, async (req, res) => {
    const c = await ownCollection(req.params.slug, req.user.id),
      d = collectionSchema.parse(req.body);
    await db.query("UPDATE collections SET title=?,description=? WHERE id=?", [
      d.title,
      d.description,
      c.id,
    ]);
    res.json({ ok: true });
  });
  app.delete("/api/collections/:slug", auth, async (req, res) => {
    const c = await ownCollection(req.params.slug, req.user.id);
    await db.query("DELETE FROM collections WHERE id=?", [c.id]);
    res.json({ ok: true });
  });
  app.put("/api/collections/:slug/items/:id", auth, async (req, res) => {
    const c = await ownCollection(req.params.slug, req.user.id),
      id = idSchema.parse(req.params.id);
    await putAnime(id);
    await db.query(
      "INSERT INTO collection_items(collection_id,anime_id,added_at) VALUES(?,?,?) ON CONFLICT(collection_id,anime_id) DO NOTHING",
      [c.id, id, now()],
    );
    res.json({ ok: true });
  });
  app.delete("/api/collections/:slug/items/:id", auth, async (req, res) => {
    const c = await ownCollection(req.params.slug, req.user.id);
    await db.query(
      "DELETE FROM collection_items WHERE collection_id=? AND anime_id=?",
      [c.id, idSchema.parse(req.params.id)],
    );
    res.json({ ok: true });
  });
  app.use("/api", (req, res) =>
    res.status(404).json({ error: "Маршрут API не найден" }),
  );
  app.use((err, req, res, next) => {
    if (err instanceof ZodError)
      return res.status(400).json({
        error: "Проверьте введённые данные",
        details: err.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      });
    if (err.type === "entity.parse.failed")
      return res.status(400).json({ error: "Некорректный JSON" });
    if (!err.status) console.error(err);
    res.status(err.status || 500).json({
      error: err.status ? err.message : "Ошибка сервера. Попробуйте позже.",
    });
  });
  return app;
}
