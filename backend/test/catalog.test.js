import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { normalize } from "../src/catalog.js";
test("catalog snapshot has provenance and real source identifiers", async () => {
  const s = JSON.parse(
    await readFile(
      new URL("../data/catalog-snapshot.json", import.meta.url),
      "utf8",
    ),
  );
  assert.ok(Number.isFinite(Date.parse(s.fetchedAt)));
  assert.ok(
    ["shikimori.one", "shikimori.io"].includes(new URL(s.url).hostname),
  );
  assert.equal(s.items.length, 24);
  assert.ok(
    s.items.every(
      (a) =>
        Number.isInteger(a.id) &&
        a.title &&
        a.source.startsWith("https://shikimori.one/"),
    ),
  );
});
test("external descriptions are normalized as text", () => {
  const a = normalize({
    id: 1,
    name: "Fixture",
    russian: "",
    image: { original: "/test.jpg" },
    description: "<b>Text</b> [character=1]name[/character]",
    genres: [{ id: 1, russian: "Жанр" }],
    url: "/animes/1",
    score: "8.5",
  });
  assert.equal(a.title, "Fixture");
  assert.equal(a.score, 8.5);
  assert.equal(a.description, "Text name");
  assert.equal(a.image, "https://shikimori.one/test.jpg");
});
