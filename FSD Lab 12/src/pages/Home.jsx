import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import HeroArt from "../components/HeroArt.jsx";
import BookCard from "../components/BookCard.jsx";
import Loader from "../components/Loader.jsx";
import ErrorBox from "../components/ErrorBox.jsx";
import useFetch from "../hooks/useFetch.js";
import { useBasket } from "../context/BasketContext.jsx";

const categoryIcons = {
  Programming: "💻",
  Science: "🔬",
  Fiction: "📖",
  History: "🏺",
};

function Home() {
  const { data: books, loading, error, reload } = useFetch("/api/books");
  const { data: stats } = useFetch("/api/stats");
  const { addToBasket } = useBasket();

  useEffect(() => {
    document.title = "LibraNest | Home";
  }, []);

  const topRated = useMemo(
    () => (books ? [...books].sort((a, b) => b.rating - a.rating).slice(0, 4) : []),
    [books]
  );

  const categories = useMemo(() => {
    if (!books) return [];
    const counts = {};
    books.forEach((b) => {
      counts[b.category] = (counts[b.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [books]);

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">Library Management System</p>
          <h1>Read more.<br /><span>Manage it all.</span></h1>
          <p className="hero-sub">
            Browse the catalogue, register members, issue books and track returns
            from one place.
          </p>
          <div className="hero-actions">
            <Link to="/books" className="btn">Browse Books</Link>
            <Link to="/loans" className="btn ghost">View Loans</Link>
          </div>
        </div>
        <HeroArt />
      </section>

      <section className="stats">
        <div className="stat">
          <strong>{stats ? stats.books : "-"}</strong>
          <span>Book titles</span>
        </div>
        <div className="stat">
          <strong>{stats ? stats.copies : "-"}</strong>
          <span>Copies available</span>
        </div>
        <div className="stat">
          <strong>{stats ? stats.members : "-"}</strong>
          <span>Members</span>
        </div>
        <div className="stat">
          <strong>{stats ? stats.activeLoans : "-"}</strong>
          <span>Active loans</span>
        </div>
      </section>

      {loading && <Loader text="Loading catalogue..." />}
      {error && <ErrorBox message={error} onRetry={reload} />}

      {books && (
        <>
          <h2 className="section-title">Browse by Category</h2>
          <div className="category-grid">
            {categories.map((c) => (
              <Link key={c.name} to={`/books?category=${c.name}`} className={`category-tile ${c.name.toLowerCase()}`}>
                <span className="tile-icon">{categoryIcons[c.name]}</span>
                <strong>{c.name}</strong>
                <span>{c.count} titles</span>
              </Link>
            ))}
          </div>

          <h2 className="section-title">Top Rated Books</h2>
          <div className="grid">
            {topRated.map((b) => (
              <BookCard key={b.id} book={b} onAdd={addToBasket} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

export default Home;
