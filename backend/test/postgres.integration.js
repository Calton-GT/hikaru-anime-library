import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createDatabase } from "../src/db.js";
import { createApp } from "../src/app.js";
test(
  "PostgreSQL schema and REST persistence",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    const db = await createDatabase(process.env.TEST_DATABASE_URL);
    assert.equal(db.kind, "postgresql");
    const app = createApp(db, {
      disableRateLimit: true,
      catalog: {
        get: async (id) => ({ id, title: "Integration fixture", genres: [] }),
      },
    });
    const agent = request.agent(app);
    const email = `pg-${Date.now()}@example.test`;
    const r = await agent
      .post("/api/auth/register")
      .send({
        name: "Integration",
        email,
        password: "integration-only-password",
      });
    assert.equal(r.status, 201);
    await agent
      .put("/api/library/52991")
      .send({ status: "planned", favorite: false })
      .expect(200);
    const saved = await agent.get("/api/library").expect(200);
    assert.equal(saved.body.items.length, 1);
    await db.query("DELETE FROM users WHERE email=?", [email]);
    await db.close();
  },
);
