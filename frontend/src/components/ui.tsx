import { memo } from "react";
import { useRenderCount } from "../hooks/useRenderCount";
import { Star, Heart, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import type { Anime } from "../services/api";
export const AnimeCard = memo(function AnimeCard({
  anime,
  onAdd,
}: {
  anime: Anime;
  onAdd?: () => void;
}) {
  useRenderCount("AnimeCard");
  return (
    <article className="anime-card">
      <Link to={`/anime/${anime.id}`} className="poster-wrap">
        <img src={anime.image} alt={anime.title} loading="lazy" />
        <span className="score">
          <Star size={14} fill="currentColor" />{" "}
          {anime.score?.toFixed(1) || "—"}
        </span>
      </Link>
      <div className="anime-card-body">
        <div className="eyebrow">
          {anime.year || "—"} · {anime.kind?.toUpperCase() || "ANIME"}
        </div>
        <Link to={`/anime/${anime.id}`}>
          <h3>{anime.title}</h3>
        </Link>
        <p>
          {anime.genres
            .slice(0, 2)
            .map((x) => x.name)
            .join(" · ")}
        </p>
        <Link
          className="ghost-button"
          to={`/anime/${anime.id}`}
          onClick={onAdd}
        >
          <Plus size={15} />В библиотеку
        </Link>
      </div>
    </article>
  );
});
export function RatingStars({
  value,
  onChange,
  readonly = false,
}: {
  value: number | null;
  onChange?: (v: number) => void;
  readonly?: boolean;
}) {
  return (
    <div className="rating-stars" aria-label={`Оценка ${value || 0} из 10`}>
      {Array.from({ length: 10 }, (_, i) => (
        <button
          aria-label={`Оценить на ${i + 1} из 10`}
          key={i}
          className={value && i < value ? "active" : ""}
          disabled={readonly}
          onClick={() => onChange?.(i + 1)}
        >
          <Star size={16} fill="currentColor" />
        </button>
      ))}
    </div>
  );
}
export function LibraryStatusSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <select
      aria-label="Статус просмотра"
      className="select"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="planned">Планирую</option>
      <option value="watching">Смотрю</option>
      <option value="completed">Просмотрено</option>
      <option value="on_hold">Отложено</option>
      <option value="dropped">Брошено</option>
    </select>
  );
}
export function CollectionCard({
  title,
  description,
  count,
  slug,
}: {
  title: string;
  description: string;
  count: number;
  slug: string;
}) {
  return (
    <Link to={`/collections/${slug}`} className="collection-card">
      <div className="collection-icon">
        <Heart size={22} />
      </div>
      <div>
        <h3>{title}</h3>
        <p>{description || "Без описания"}</p>
        <span>{count} аниме</span>
      </div>
    </Link>
  );
}
export const Loader = () => (
  <div className="state">
    <div className="spinner" />
    <p>Загружаем данные…</p>
  </div>
);
export const ErrorState = ({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) => (
  <div className="state state-error">
    <b>Не удалось загрузить раздел</b>
    <p>{message}</p>
    {onRetry && (
      <button className="button" onClick={onRetry}>
        Повторить
      </button>
    )}
  </div>
);
export const EmptyState = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <div className="state">
    <div className="empty-mark">✦</div>
    <b>{title}</b>
    <p>{description}</p>
  </div>
);
