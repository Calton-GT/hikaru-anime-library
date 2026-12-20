import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Heart, Plus, Trash2 } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  LibraryStatusSelect,
  Loader,
} from "../components/ui";
import { api } from "../services/api";
import { requireAuth } from "../components/PrivateGate";
import { useAuth } from "../context/AuthContext";
export function Library() {
  const { user } = useAuth();
  const { status: routeStatus } = useParams();
  const navigate = useNavigate();
  const gate = requireAuth(user);
  const [items, setItems] = useState<any[]>([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState("");
  const filter = routeStatus || "all";
  const load = useCallback(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    api
      .library()
      .then((r) => setItems(r.items))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);
  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);
  if (gate) return gate;
  const list = items.filter(
    (i) =>
      filter === "all" ||
      (filter === "favorite" ? i.favorite : i.status === filter),
  );
  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="kicker">Твоя территория</p>
          <h1>Моя библиотека</h1>
          <p>Здесь хранятся личные статусы, оценки и избранное.</p>
        </div>
        <Link to="/catalog" className="button">
          <Plus size={16} />
          Добавить аниме
        </Link>
      </div>
      <div className="tabs">
        {[
          ["all", "Все"],
          ["watching", "Смотрю"],
          ["completed", "Просмотрено"],
          ["planned", "Планирую"],
          ["on_hold", "Отложено"],
          ["dropped", "Брошено"],
          ["favorite", "Избранное"],
        ].map(([v, l]) => (
          <button
            key={v}
            className={filter === v ? "active" : ""}
            onClick={() => navigate(v === "all" ? "/library" : "/library/" + v)}
          >
            {l}
          </button>
        ))}
      </div>
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : list.length ? (
        <div className="library-list">
          {list.map((i) => (
            <div className="library-row" key={i.anime_id}>
              <img src={i.anime.image} alt="" />
              <div className="library-main">
                <Link to={`/anime/${i.anime_id}`}>
                  <h3>{i.anime.title}</h3>
                </Link>
                <p>
                  {i.anime.genres
                    .slice(0, 3)
                    .map((g: any) => g.name)
                    .join(" · ")}
                </p>
              </div>
              <div className="library-actions">
                <span className="mini-score">
                  {i.score ? `★ ${i.score}` : "—"}
                </span>
                <LibraryStatusSelect
                  value={i.status}
                  onChange={async (v) => {
                    try {
                      await api.saveLibrary(i.anime_id, {
                        status: v,
                        favorite: i.favorite,
                      });
                      load();
                    } catch (e: any) {
                      setError(e.message);
                    }
                  }}
                />
                <button
                  aria-label={
                    i.favorite ? "Убрать из избранного" : "В избранное"
                  }
                  className={i.favorite ? "heart active" : "heart"}
                  onClick={async () => {
                    try {
                      await api.saveLibrary(i.anime_id, {
                        status: i.status,
                        favorite: !i.favorite,
                      });
                      load();
                    } catch (e: any) {
                      setError(e.message);
                    }
                  }}
                >
                  <Heart
                    size={18}
                    fill={i.favorite ? "currentColor" : "none"}
                  />
                </button>
                <button
                  className="icon-button"
                  aria-label="Удалить из библиотеки"
                  onClick={async () => {
                    try {
                      await api.deleteLibrary(i.anime_id);
                      load();
                    } catch (e: any) {
                      setError(e.message);
                    }
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Библиотека пока пуста"
          description="Добавьте первый тайтл из каталога — это займёт пару секунд."
        />
      )}
    </div>
  );
}

export default Library;
