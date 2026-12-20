import { readFile } from "node:fs/promises";
const BASE = "https://shikimori.one";
const cache = new Map();
let snapshot;
export function normalize(a) {
  const image = a.image?.original || a.image?.preview;
  return {
    id: a.id,
    title: a.russian || a.name,
    originalTitle: a.name,
    image: image ? (image.startsWith("https://") ? image : BASE + image) : "",
    score: Number(a.score) || null,
    year: a.aired_on?.slice(0, 4) || null,
    episodes: a.episodes || null,
    kind: a.kind,
    status: a.status,
    genres: (a.genres || []).map((g) => ({
      id: String(g.id),
      name: g.russian || g.name,
    })),
    description: (a.description || "")
      .replace(/\[[^\]]*\]/g, "")
      .replace(/<[^>]*>/g, ""),
    source: BASE + a.url,
    sourceName: "Shikimori",
  };
}
async function request(path) {
  if (cache.has(path) && cache.get(path).until > Date.now())
    return cache.get(path).data;
  const r = await fetch(BASE + path, {
    headers: { "User-Agent": "AnimeLibraryCoursework/1.0" },
    signal: AbortSignal.timeout(12000),
  });
  if (!r.ok) throw new Error(`Shikimori: ${r.status}`);
  const data = await r.json();
  cache.set(path, { data, until: Date.now() + 300000 });
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  return data;
}
async function fallback() {
  snapshot ||= JSON.parse(
    await readFile(
      new URL("../data/catalog-snapshot.json", import.meta.url),
      "utf8",
    ),
  );
  return snapshot;
}
export const catalog = {
  async list({
    search = "",
    page = 1,
    genre = "",
    score = "",
    order = "ranked",
  } = {}) {
    const p = new URLSearchParams({
      limit: "18",
      page: String(page),
      order,
      censored: "true",
    });
    if (search) p.set("search", search);
    if (genre) p.set("genre", genre);
    if (score) p.set("score", score);
    try {
      const raw = await request("/api/animes?" + p);
      return {
        items: raw.map(normalize),
        hasMore: raw.length === 18,
        source: "live",
      };
    } catch (err) {
      const s = await fallback();
      let items = s.items.filter(
        (a) =>
          (!search ||
            `${a.title} ${a.originalTitle}`
              .toLowerCase()
              .includes(search.toLowerCase())) &&
          (!genre || a.genres.some((g) => g.id === genre)) &&
          (!score || a.score >= Number(score)),
      );
      if (order === "popularity") items.sort((a, b) => a.id - b.id);
      return {
        items: items.slice((page - 1) * 18, page * 18),
        hasMore: items.length > page * 18,
        source: "snapshot",
        fetchedAt: s.fetchedAt,
        notice: "Внешний API недоступен. Показан сохранённый снимок Shikimori.",
      };
    }
  },
  async get(id) {
    try {
      return normalize(await request("/api/animes/" + id));
    } catch (e) {
      const s = await fallback();
      const a = s.items.find((x) => x.id === id);
      if (a) return a;
      throw Object.assign(
        new Error("Аниме не найдено или источник недоступен"),
        { status: 502 },
      );
    }
  },
};
