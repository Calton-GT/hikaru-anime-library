import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Heart, Save, Star } from "lucide-react";
import {
  ErrorState,
  LibraryStatusSelect,
  Loader,
  RatingStars,
} from "../components/ui";
import { api, type Anime } from "../services/api";
import { ReviewForm } from "../components/ReviewForm";
import { useAuth } from "../context/AuthContext";
export function AnimeDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [anime, setAnime] = useState<Anime | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [status, setStatus] = useState("planned"),
    [favorite, setFavorite] = useState(false),
    [score, setScore] = useState<number | null>(null),
    [review, setReview] = useState(""),
    [saved, setSaved] = useState(""),
    [busy, setBusy] = useState(false),
    [collections, setCollections] = useState<any[]>([]),
    [slug, setSlug] = useState("");
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        setLoading(true);
        setError("");
      }
    });
    api
      .animeById(id!)
      .then((a) => {
        if (active) setAnime(a);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);
  useEffect(() => {
    let active = true;
    if (!user) return;
    Promise.all([api.library(), api.reviews(), api.collections()])
      .then(([l, r, c]) => {
        if (!active) return;
        const entry = l.items.find((i) => i.anime_id === Number(id));
        setStatus(entry?.status || "planned");
        setFavorite(entry?.favorite || false);
        setScore(
          r.ratings.find((i) => i.anime_id === Number(id))?.score || null,
        );
        setReview(r.items.find((i) => i.anime_id === Number(id))?.body || "");
        setCollections(c.items);
      })
      .catch((e) => {
        if (active) setSaved(e.message);
      });
    return () => {
      active = false;
    };
  }, [user, id]);
  if (loading)
    return (
      <div className="page">
        <Loader />
      </div>
    );
  if (error || !anime)
    return (
      <div className="page">
        <ErrorState message={error || "Аниме не найдено"} />
      </div>
    );
  const save = async () => {
    if (!user) {
      nav("/login?next=" + encodeURIComponent(`/anime/${id}`));
      return;
    }
    setBusy(true);
    setSaved("");
    try {
      await api.saveLibrary(anime.id, { status, favorite });
      if (score) await api.saveRating(anime.id, score);
      setSaved("Статус и оценка сохранены");
    } catch (e: any) {
      setSaved(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="page detail">
      <button className="back" onClick={() => nav(-1)}>
        <ArrowLeft size={17} />
        Назад
      </button>
      <div className="detail-layout">
        <img className="detail-poster" src={anime.image} alt={anime.title} />
        <div className="detail-content">
          <p className="kicker">
            {anime.year || "—"} · {anime.kind?.toUpperCase()}
          </p>
          <h1>{anime.title}</h1>
          <p className="original">{anime.originalTitle}</p>
          <div className="genre-row">
            {anime.genres.map((g) => (
              <span key={g.id}>{g.name}</span>
            ))}
          </div>
          <div className="detail-score">
            <Star size={20} fill="currentColor" />
            <b>{anime.score?.toFixed(1) || "—"}</b>
            <small>оценка Shikimori</small>
          </div>
          <p className="description">
            {anime.description || "Описание отсутствует в источнике."}
          </p>
          <div className="action-panel">
            <div>
              <label htmlFor="library-status">Статус в библиотеке</label>
              <LibraryStatusSelect value={status} onChange={setStatus} />
            </div>
            <label className="check">
              <input
                type="checkbox"
                checked={favorite}
                onChange={(e) => setFavorite(e.target.checked)}
              />
              <Heart size={18} fill={favorite ? "currentColor" : "none"} />
              Избранное
            </label>
            <div>
              <label>Моя оценка: {score || "—"} / 10</label>
              <RatingStars value={score} onChange={setScore} />
            </div>
            <button className="button" disabled={busy} onClick={save}>
              <Save size={16} />
              {busy ? "Сохраняем…" : "Сохранить в библиотеку"}
            </button>
            {saved && <p role="status">{saved}</p>}
            {user ? (
              <>
                <ReviewForm
                  key={id + review}
                  initial={review}
                  onSubmit={(body) =>
                    api.saveReview(anime.id, { body }).then(() => {})
                  }
                />
                {review && (
                  <button
                    className="text-link"
                    onClick={async () => {
                      try {
                        await api.deleteReview(anime.id);
                        setReview("");
                        setSaved("Отзыв удалён");
                      } catch (e: any) {
                        setSaved(e.message);
                      }
                    }}
                  >
                    Удалить отзыв
                  </button>
                )}
                <div className="collection-add">
                  <label>Добавить в подборку</label>
                  {collections.length ? (
                    <>
                      <select
                        aria-label="Подборка"
                        className="select"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                      >
                        <option value="">Выберите подборку</option>
                        {collections.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                      <button
                        className="button secondary"
                        disabled={!slug}
                        onClick={async () => {
                          try {
                            await api.addToCollection(slug, anime.id);
                            setSaved("Добавлено в подборку");
                          } catch (e: any) {
                            setSaved(e.message);
                          }
                        }}
                      >
                        Добавить
                      </button>
                    </>
                  ) : (
                    <Link className="text-link" to="/collections">
                      Создать первую подборку →
                    </Link>
                  )}
                </div>
              </>
            ) : (
              <Link to="/login" className="text-link">
                Войдите, чтобы написать личный отзыв
              </Link>
            )}
          </div>
          <a
            className="source-link"
            href={anime.source}
            target="_blank"
            rel="noreferrer"
          >
            Источник данных: {anime.sourceName}
          </a>
        </div>
      </div>
    </div>
  );
}

export default AnimeDetail;
