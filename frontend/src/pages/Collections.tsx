import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { EmptyState, ErrorState, Loader } from "../components/ui";
import { api } from "../services/api";
import { requireAuth } from "../components/PrivateGate";
import { CollectionCard } from "../components/ui";
import { useAuth } from "../context/AuthContext";
export function Collections() {
  const { user } = useAuth();
  const gate = requireAuth(user);
  const [items, setItems] = useState<any[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [title, setTitle] = useState(""),
    [desc, setDesc] = useState("");
  const load = useCallback(() => {
    setLoading(true);
    setError("");
    if (user)
      api
        .collections()
        .then((r) => setItems(r.items))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    else setLoading(false);
  }, [user]);
  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);
  if (gate) return gate;
  const create = async (e: any) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await api.createCollection({ title, description: desc });
      setTitle("");
      setDesc("");
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };
  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="kicker">Тематические полки</p>
          <h1>Мои подборки</h1>
          <p>
            Собирайте личные коллекции для настроения, жанра или воспоминания.
          </p>
        </div>
      </div>
      <form className="create-collection" onSubmit={create}>
        <input
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Название подборки"
        />
        <input
          className="input"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Короткое описание"
        />
        <button className="button">
          <Plus size={16} />
          Создать
        </button>
      </form>
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorState message={error} />
      ) : items.length ? (
        <div className="collection-grid">
          {items.map((c) => (
            <CollectionCard
              key={c.id}
              title={c.title}
              description={c.description}
              count={c.items?.length || 0}
              slug={c.slug}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Подборок пока нет"
          description="Создайте первую личную полку — например, «Пересмотреть зимой»."
        />
      )}
    </div>
  );
}

export default Collections;
