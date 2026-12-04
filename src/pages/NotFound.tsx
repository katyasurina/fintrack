import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="case-hero">
      <div className="wrap">
        <span className="eyebrow">404</span>
        <h1>Сторінку не знайдено</h1>
        <p className="sub"><Link to="/" className="underline">На головну →</Link></p>
      </div>
    </main>
  );
}
