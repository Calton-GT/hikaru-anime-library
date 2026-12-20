import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createDatabase } from "../src/db.js";
import { createApp } from "../src/app.js";
const fakeCatalog = {
  list: async () => ({ items: [], hasMore: false, source: "test" }),
  get: async (id) => ({
    id,
    title: "Test anime",
    originalTitle: "Test",
    image: "",
    score: 8.2,
    year: "2026",
    episodes: 12,
    kind: "tv",
    status: "released",
    genres: [],
    description: "Test description",
    source: "",
    sourceName: "test",
  }),
};
test("health and private library", async () => {
  const db = await createDatabase(":memory:");
  const app = createApp(db, { catalog: fakeCatalog, disableRateLimit: true });
  let r = await request(app).get("/api/health");
  assert.equal(r.status, 200);
  r = await request(app).get("/api/library");
  assert.equal(r.status, 401);
  await db.close();
});
test("register, save entry and keep it private", async () => {
  const db = await createDatabase(":memory:");
  const app = createApp(db, { catalog: fakeCatalog, disableRateLimit: true });
  const agent = request.agent(app);
  let r = await agent
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "test@example.com",
      password: "strong-password",
    });
  assert.equal(r.status, 201);
  r = await agent
    .put("/api/library/1")
    .send({ status: "watching", favorite: true });
  assert.equal(r.status, 200);
  r = await agent.get("/api/library");
  assert.equal(r.body.items[0].anime.title, "Test anime");
  const other = request.agent(app);
  await other
    .post("/api/auth/register")
    .send({
      name: "Other User",
      email: "other@example.com",
      password: "strong-password",
    });
  r = await other.get("/api/library");
  assert.deepEqual(r.body.items, []);
  await db.close();
});
test("reject invalid rating and review", async () => {
  const db = await createDatabase(":memory:");
  const app = createApp(db, { catalog: fakeCatalog, disableRateLimit: true });
  const agent = request.agent(app);
  await agent
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "test2@example.com",
      password: "strong-password",
    });
  let r = await agent.put("/api/ratings/1").send({ score: 11 });
  assert.equal(r.status, 400);
  r = await agent.put("/api/reviews/1").send({ body: "short" });
  assert.equal(r.status, 400);
  await db.close();
});
