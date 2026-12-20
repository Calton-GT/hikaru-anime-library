export type Anime = {
  id: number;
  title: string;
  originalTitle: string;
  image: string;
  score: number | null;
  year: string | null;
  episodes: number | null;
  kind: string;
  status: string;
  genres: { id: string; name: string }[];
  description: string;
  source?: string;
  sourceName?: string;
};
export type LibraryItem = {
  anime_id: number;
  status: string;
  favorite: boolean;
  score: number | null;
  anime: Anime;
};
const API = import.meta.env.VITE_API_URL || "/api";
async function request<T>(path: string, options: RequestInit = {}) {
  const res = await fetch(API + path, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Ошибка запроса ${res.status}`);
  return data as T;
}
export const api = {
  me: () =>
    request<{
      user: {
        id: string;
        email: string;
        name: string;
        created_at: string;
      } | null;
    }>("/auth/me"),
  login: (body: unknown) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  register: (body: unknown) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  anime: (params: Record<string, string | number | undefined>) =>
    request<{
      items: Anime[];
      hasMore: boolean;
      source: string;
      notice?: string;
    }>(
      "/anime?" +
        new URLSearchParams(
          Object.entries(params)
            .filter(([, v]) => v !== undefined && v !== "")
            .map(([k, v]) => [k, String(v)]),
        ),
    ),
  animeById: (id: string) => request<Anime>("/anime/" + id),
  library: () => request<{ items: LibraryItem[] }>("/library"),
  saveLibrary: (id: number, body: unknown) =>
    request("/library/" + id, { method: "PUT", body: JSON.stringify(body) }),
  deleteLibrary: (id: number) =>
    request("/library/" + id, { method: "DELETE" }),
  reviews: () => request<{ items: any[]; ratings: any[] }>("/reviews"),
  saveReview: (id: number, body: unknown) =>
    request("/reviews/" + id, { method: "PUT", body: JSON.stringify(body) }),
  deleteReview: (id: number) => request("/reviews/" + id, { method: "DELETE" }),
  saveRating: (id: number, score: number) =>
    request("/ratings/" + id, {
      method: "PUT",
      body: JSON.stringify({ score }),
    }),
  collections: () => request<{ items: any[] }>("/collections"),
  collection: (slug: string) => request<any>("/collections/" + slug),
  createCollection: (body: unknown) =>
    request("/collections", { method: "POST", body: JSON.stringify(body) }),
  addToCollection: (slug: string, id: number) =>
    request(`/collections/${slug}/items/${id}`, { method: "PUT" }),
  deleteCollection: (slug: string) =>
    request("/collections/" + slug, { method: "DELETE" }),
  removeFromCollection: (slug: string, id: number) =>
    request("/collections/" + slug + "/items/" + id, { method: "DELETE" }),
  updateCollection: (slug: string, body: unknown) =>
    request("/collections/" + slug, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  deleteRating: (id: number) => request("/ratings/" + id, { method: "DELETE" }),
};
