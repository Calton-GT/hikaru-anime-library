import { useCallback, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Filter } from "lucide-react";
import { AnimeCard, EmptyState, ErrorState, Loader } from "../components/ui";
import { api } from "../services/api";
import { useAsync } from "../hooks/useAsync";
export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "",
    genre = params.get("genre") || "",
    score = params.get("score") || "",
    page = Math.max(1, Number(params.get("page")) || 1);
  const [draft, setDraft] = useState(search),
    [draftGenre, setDraftGenre] = useState(genre),
    [draftScore, setDraftScore] = useState(score);
  const load = useCallback(
    () => api.anime({ search, genre, score, page }),
    [search, genre, score, page],
  );
  const { data, loading, error, reload } = useAsync(load);
  function submit(e: FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams({
      search: draft,
      genre: draftGenre,
      score: draftScore,
      page: "1",
    });
    if (p.toString() === params.toString()) reload();
    else setParams(p);
  }
  function go(n: number) {
    const p = new URLSearchParams(params);
    p.set("page", String(n));
    setParams(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  return (
    <div className="page">
      <div className="page-title">
        <div>
          <p className="kicker">Исследование</p>
          <h1>Каталог аниме</h1>
          <p>Выбирай следующую историю с оценками и жанрами сообщества.</p>
        </div>
        <Link className="button secondary" to="/library">
          Моя библиотека
        </Link>
      </div>
      <form className="filters" onSubmit={submit}>
        <input
          key={search}
          aria-label="Название аниме"
          className="input"
          defaultValue={search}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Поиск по названию…"
        />
        <select
          aria-label="Жанр"
          className="select"
          value={draftGenre}
          onChange={(e) => setDraftGenre(e.target.value)}
        >
          <option value="">Все жанры</option>
          <option value="1">Экшен</option>
          <option value="2">Приключения</option>
          <option value="10">Фэнтези</option>
          <option value="8">Драма</option>
          <option value="24">Фантастика</option>
        </select>
        <select
          aria-label="Минимальный рейтинг"
          className="select"
          value={draftScore}
          onChange={(e) => setDraftScore(e.target.value)}
        >
          <option value="">Любой рейтинг</option>
          <option value="9">9+</option>
          <option value="8">8+</option>
          <option value="7">7+</option>
        </select>
        <button className="button">
          <Filter size={16} />
          Применить
        </button>
      </form>
      {data?.notice && (
        <div role="status" className="notice">
          {data.notice}
        </div>
      )}
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : data?.items.length ? (
        <>
          <div className="anime-grid">
            {data.items.map((a) => (
              <AnimeCard key={a.id} anime={a} />
            ))}
          </div>
          <nav className="pagination" aria-label="Страницы каталога">
            <button
              className="button secondary"
              disabled={page === 1}
              onClick={() => go(page - 1)}
            >
              ← Назад
            </button>
            <span>Страница {page}</span>
            <button
              className="button secondary"
              disabled={!data.hasMore}
              onClick={() => go(page + 1)}
            >
              Далее →
            </button>
          </nav>
        </>
      ) : (
        <EmptyState
          title="Ничего не нашли"
          description="Попробуйте изменить запрос или фильтры."
        />
      )}
    </div>
  );
}
