import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import { AnimeCard, EmptyState, ErrorState, Loader } from "../components/ui";
import { api, type Anime } from "../services/api";
import { requireAuth } from "../components/PrivateGate";
import { useAuth } from "../context/AuthContext";
export function CollectionDetail() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState<any>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const load = useCallback(() => {
    setLoading(true);
    setError("");
    if (user && slug)
      api
        .collection(slug)
        .then(setData)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
  }, [user, slug]);
  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);
  if (!user) return requireAuth(user);
  return (
    <div className="page">
      <Link className="back" to="/collections">
        <ArrowLeft size={17} />
        Все подборки
      </Link>
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <div className="page-title">
            <div>
              <p className="kicker">Личная подборка</p>
              <h1>{data.title}</h1>
              <p>{data.description}</p>
            </div>
            <button
              className="button secondary"
              onClick={async () => {
                if (!confirm("Удалить подборку? Аниме в библиотеке останутся."))
                  return;
                try {
                  await api.deleteCollection(slug!);
                  nav("/collections");
                } catch (e: any) {
                  setMessage(e.message);
                }
              }}
            >
              <Trash2 size={16} />
              Удалить подборку
            </button>
          </div>
          <form
            className="create-collection"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api.updateCollection(slug!, {
                  title: data.title,
                  description: data.description,
                });
                setMessage("Изменения сохранены");
              } catch (e: any) {
                setMessage(e.message);
              }
            }}
          >
            <input
              aria-label="Название подборки"
              className="input"
              value={data.title}
              required
              maxLength={100}
              onChange={(e) => setData({ ...data, title: e.target.value })}
            />
            <input
              aria-label="Описание подборки"
              className="input"
              value={data.description}
              maxLength={1000}
              onChange={(e) =>
                setData({ ...data, description: e.target.value })
              }
            />
            <button className="button">Сохранить</button>
          </form>
          {message && <p role="status">{message}</p>}
          {data.items?.length ? (
            <div className="anime-grid">
              {data.items.map((a: Anime) => (
                <div key={a.id}>
                  <AnimeCard anime={a} />
                  <button
                    className="text-link"
                    onClick={async () => {
                      try {
                        await api.removeFromCollection(slug!, a.id);
                        load();
                      } catch (e: any) {
                        setMessage(e.message);
                      }
                    }}
                  >
                    Убрать из подборки
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Подборка пуста"
              description="Откройте карточку аниме в каталоге и добавьте его в эту подборку."
            />
          )}
        </>
      )}
    </div>
  );
}

export default CollectionDetail;
