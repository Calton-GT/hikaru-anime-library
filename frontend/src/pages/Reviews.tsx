import { useCallback } from "react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, Loader } from "../components/ui";
import { api } from "../services/api";
import { requireAuth } from "../components/PrivateGate";
import { useAuth } from "../context/AuthContext";
import { useAsync } from "../hooks/useAsync";
export default function Reviews() {
  const { user } = useAuth();
  const load = useCallback(
    async () => (user ? api.reviews() : { items: [], ratings: [] }),
    [user],
  );
  const { data, loading, error, reload } = useAsync(load);
  const gate = requireAuth(user);
  if (gate) return gate;
  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="kicker">Твои заметки</p>
          <h1>Отзывы и оценки</h1>
          <p>Личный дневник впечатлений. Записи видны только вам.</p>
        </div>
      </div>
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data?.items.length || data?.ratings.length ? (
        <>
          <div className="review-list">
            {data?.items.map((r) => (
              <article className="review-item" key={r.id}>
                <div className="review-top">
                  <Link to={`/anime/${r.anime_id}`}>
                    <h3>{r.anime.title}</h3>
                  </Link>
                  <span>★ {r.score || "—"} / 10</span>
                </div>
                <p>{r.body}</p>
                <small>
                  Обновлено {new Date(r.updated_at).toLocaleDateString("ru-RU")}
                </small>
                <Link className="text-link" to={`/anime/${r.anime_id}`}>
                  Изменить отзыв →
                </Link>
              </article>
            ))}
          </div>
          {!!data?.ratings.length && (
            <section className="section">
              <h2>Все мои оценки</h2>
              <div className="review-list">
                {data.ratings.map((r) => (
                  <div className="review-item review-top" key={r.anime_id}>
                    <Link to={`/anime/${r.anime_id}`}>
                      {r.anime?.title || `Аниме № ${r.anime_id}`}
                    </Link>
                    <span>★ {r.score} / 10</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <EmptyState
          title="Отзывов и оценок пока нет"
          description="Откройте карточку аниме и сохраните первую заметку."
        />
      )}
    </div>
  );
}
