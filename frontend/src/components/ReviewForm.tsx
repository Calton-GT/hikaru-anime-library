import { useState, type FormEvent } from "react";
export function ReviewForm({
  initial = "",
  onSubmit,
}: {
  initial?: string;
  onSubmit: (body: string) => Promise<void>;
}) {
  const [body, setBody] = useState(initial),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      await onSubmit(body);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось сохранить");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="review-form" onSubmit={submit}>
      <label htmlFor="review-body">Мой личный отзыв</label>
      <textarea
        id="review-body"
        className="textarea"
        minLength={10}
        maxLength={5000}
        required
        value={body}
        onChange={(e) => {
          setBody(e.target.value);
          setSaved(false);
        }}
        placeholder="Что запомнилось? От 10 до 5000 символов"
      />
      <small>{body.length} / 5000 · видно только вам</small>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {saved && <p role="status">Отзыв сохранён</p>}
      <button className="button" disabled={busy}>
        {busy ? "Сохраняем…" : "Сохранить отзыв"}
      </button>
    </form>
  );
}
