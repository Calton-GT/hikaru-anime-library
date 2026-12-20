import { Link } from "react-router-dom";
export function Home() {
  return (
    <div className="page home">
      <section className="hero">
        <div>
          <p className="kicker">Личная коллекция без лишнего шума</p>
          <h1>
            Собирай истории,
            <br />
            <em>которые остаются с тобой.</em>
          </h1>
          <p className="lead">
            Hikaru помогает хранить просмотренное, планировать новое, ставить
            оценки и собирать свои тематические полки.
          </p>
          <div className="hero-actions">
            <Link className="button" to="/catalog">
              Открыть каталог
            </Link>
            <Link className="text-link" to="/library">
              Перейти в библиотеку →
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <div className="sun" />
          <div className="orb orb-a" />
          <div className="orb orb-b" />
          <div className="hero-note">
            <span>Сегодня хочется</span>
            <b>чего-то тёплого</b>
            <small>✦ Твоя следующая история</small>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <p className="kicker">Три шага</p>
            <h2>Смотри. Запоминай. Возвращайся.</h2>
          </div>
        </div>
        <div className="steps">
          <div>
            <span>01</span>
            <h3>Найди</h3>
            <p>Используй каталог и поиск по названию, жанру или рейтингу.</p>
          </div>
          <div>
            <span>02</span>
            <h3>Сохрани</h3>
            <p>
              Добавь тайтл в нужный статус: смотрю, просмотрено или отложено.
            </p>
          </div>
          <div>
            <span>03</span>
            <h3>Поделись с собой</h3>
            <p>Пиши личные отзывы и собирай тематические коллекции.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
