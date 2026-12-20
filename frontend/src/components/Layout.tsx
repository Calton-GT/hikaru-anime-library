import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Compass,
  Heart,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Search,
  UserCircle,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
export function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const submit = (e: any) => {
    e.preventDefault();
    nav("/catalog?search=" + encodeURIComponent(q));
    setOpen(false);
  };
  return (
    <>
      <header className="header">
        <Link to="/" className="brand">
          <span>✦</span> Hikaru
        </Link>
        <nav className={open ? "nav open" : "nav"}>
          <NavLink to="/catalog" onClick={() => setOpen(false)}>
            <Compass size={17} />
            Каталог
          </NavLink>
          <NavLink to="/library" onClick={() => setOpen(false)}>
            <BookOpen size={17} />
            Моя библиотека
          </NavLink>
          <NavLink to="/collections" onClick={() => setOpen(false)}>
            <Heart size={17} />
            Подборки
          </NavLink>
          <NavLink to="/reviews" onClick={() => setOpen(false)}>
            <LayoutGrid size={17} />
            Отзывы
          </NavLink>
        </nav>
        <form className="search" onSubmit={submit}>
          <Search size={16} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Найти аниме…"
            aria-label="Поиск"
          />
        </form>
        <div className="account">
          {user ? (
            <>
              <Link to="/profile" className="avatar">
                <UserCircle size={21} />
                <span>{user.name}</span>
              </Link>
              <button
                title="Выйти"
                className="icon-button"
                onClick={() => logout()}
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <Link className="button small" to="/login">
              <LogIn size={16} />
              Войти
            </Link>
          )}
        </div>
        <button className="menu-button" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        Hikaru · личная аниме-библиотека{" "}
        <span>Данные каталога: Shikimori API</span>
      </footer>
    </>
  );
}
