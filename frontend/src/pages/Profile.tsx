import { requireAuth } from "../components/PrivateGate";
import { useAuth } from "../context/AuthContext";
export function Profile() {
  const { user, logout } = useAuth();
  if (!user) return requireAuth(user);
  return (
    <div className="page">
      <div className="profile-card">
        <div className="profile-avatar">{user.name[0].toUpperCase()}</div>
        <p className="kicker">Профиль</p>
        <h1>{user.name}</h1>
        <p>{user.email}</p>
        <small>
          Аккаунт создан {new Date(user.created_at).toLocaleDateString("ru-RU")}
        </small>
        <button className="button secondary" onClick={logout}>
          Выйти
        </button>
      </div>
    </div>
  );
}

export default Profile;
