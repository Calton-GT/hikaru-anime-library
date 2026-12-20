import { Link } from "react-router-dom";
export const NotFound = () => (
  <div className="page">
    <div className="auth-required">
      <span className="not-found">404</span>
      <h2>Страница не найдена</h2>
      <Link to="/catalog" className="button">
        Вернуться в каталог
      </Link>
    </div>
  </div>
);

export default NotFound;
