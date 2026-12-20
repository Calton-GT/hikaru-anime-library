import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
export function requireAuth(user: any) {
  return !user ? (
    <div className="page">
      <div className="auth-required">
        <Lock size={24} />
        <h2>Личный раздел</h2>
        <p>Войдите, чтобы увидеть свои статусы, оценки и подборки.</p>
        <Link className="button" to="/login">
          Войти или зарегистрироваться
        </Link>
      </div>
    </div>
  ) : null;
}
