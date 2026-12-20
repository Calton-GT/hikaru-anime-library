import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export function Login() {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login"),
    [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const submit = async (e: any) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "login") await login(email, password);
      else await register(name, email, password);
      nav(
        new URLSearchParams(location.search).get("next")?.startsWith("/") &&
          !new URLSearchParams(location.search).get("next")?.startsWith("//")
          ? new URLSearchParams(location.search).get("next")!
          : "/library",
      );
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="brand">
          <span>✦</span> Hikaru
        </span>
        <h1>{mode === "login" ? "Добро пожаловать" : "Создать аккаунт"}</h1>
        <p>
          {mode === "login"
            ? "Войдите, чтобы продолжить вести коллекцию."
            : "Сохраняйте тайтлы, отзывы и личные подборки."}
        </p>
        {mode === "register" && (
          <input
            className="input"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Имя"
          />
        )}
        <input
          className="input"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
        />
        <input
          className="input"
          type="password"
          required
          minLength={10}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Пароль: минимум 10 символов"
        />
        {error && <div className="form-error">{error}</div>}
        <button className="button" disabled={busy}>
          {busy
            ? "Подождите…"
            : mode === "login"
              ? "Войти"
              : "Зарегистрироваться"}
        </button>
        <button
          className="text-link"
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login"
            ? "Нет аккаунта? Зарегистрироваться"
            : "Уже есть аккаунт? Войти"}
        </button>
      </form>
    </div>
  );
}

export default Login;
