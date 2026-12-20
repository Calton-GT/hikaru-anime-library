import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createDatabase } from "../src/db.js";
import { createApp } from "../src/app.js";
const catalog = {
  get: async (id) => ({ id, title: "Test fixture", genres: [] }),
  list: async () => ({ items: [] }),
};
test("collections, reviews, ratings, ownership and logout", async () => {
  const db = await createDatabase(":memory:");
  try {
    const app = createApp(db, { catalog, disableRateLimit: true });
    const a = request.agent(app),
      b = request.agent(app);
    for (const [agent, email] of [
      [a, "a@example.test"],
      [b, "b@example.test"],
    ])
      await agent
        .post("/api/auth/register")
        .send({ name: "Test account", email, password: "test-only-password" })
        .expect(201);
    await a.put("/api/ratings/1").send({ score: 10 }).expect(200);
    await a
      .put("/api/reviews/1")
      .send({ body: "A private synthetic test review." })
      .expect(200);
    await a
      .put("/api/reviews/1")
      .send({ body: "Updated private synthetic review." })
      .expect(200);
    const rev = await a.get("/api/reviews");
    assert.equal(rev.body.items.length, 1);
    assert.equal(rev.body.items[0].score, 10);
    assert.deepEqual((await b.get("/api/reviews")).body.items, []);
    const c = await a
      .post("/api/collections")
      .send({ title: "Test collection" })
      .expect(201);
    const slug = c.body.slug;
    await a.put(`/api/collections/${slug}/items/1`).expect(200);
    await a.put(`/api/collections/${slug}/items/1`).expect(200);
    assert.equal(
      (await a.get(`/api/collections/${slug}`)).body.items.length,
      1,
    );
    await b.get(`/api/collections/${slug}`).expect(404);
    await b
      .patch(`/api/collections/${slug}`)
      .send({ title: "overwrite" })
      .expect(404);
    await b.put(`/api/collections/${slug}/items/2`).expect(404);
    await b.delete(`/api/collections/${slug}`).expect(404);
    await a
      .patch(`/api/collections/${slug}`)
      .send({ title: "Renamed", description: "Updated" })
      .expect(200);
    await a.delete(`/api/collections/${slug}/items/1`).expect(200);
    assert.equal(
      (await a.get(`/api/collections/${slug}`)).body.items.length,
      0,
    );
    await a.delete(`/api/collections/${slug}`).expect(200);
    await a.delete("/api/reviews/1").expect(200);
    await a.delete("/api/ratings/1").expect(200);
    await a.post("/api/auth/logout").expect(200);
    await a.get("/api/library").expect(401);
  } finally {
    await db.close();
  }
});
test("invalid input, duplicate email, incorrect login, origin and unknown API", async () => {
  const db = await createDatabase(":memory:");
  try {
    const app = createApp(db, { catalog, disableRateLimit: true });
    await request(app)
      .post("/api/auth/register")
      .send({ email: "bad", password: "short", name: "x" })
      .expect(400);
    const user = {
      email: "unique@example.test",
      password: "test-only-password",
      name: "Test User",
    };
    await request(app).post("/api/auth/register").send(user).expect(201);
    await request(app).post("/api/auth/register").send(user).expect(409);
    await request(app)
      .post("/api/auth/login")
      .send({ ...user, password: "wrong-password" })
      .expect(401);
    await request(app)
      .post("/api/auth/login")
      .set("Origin", "https://untrusted.example")
      .send(user)
      .expect(403);
    await request(app).get("/api/anime/not-an-id").expect(400);
    await request(app).get("/api/no-such-route").expect(404);
    const [row] = await db.query(
      "SELECT password_hash FROM users WHERE email=?",
      [user.email],
    );
    assert.notEqual(row.password_hash, user.password);
  } finally {
    await db.close();
  }
});
