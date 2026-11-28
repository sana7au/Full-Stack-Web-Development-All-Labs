import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import BookCard from "../components/BookCard.jsx";
import Loader from "../components/Loader.jsx";
import ErrorBox from "../components/ErrorBox.jsx";
import useFetch from "../hooks/useFetch.js";
import useDebounce from "../hooks/useDebounce.js";
import { useBasket } from "../context/BasketContext.jsx";

function Books() {
  const { data: books, loading, error, reload } = useFetch("/api/books");
  const [params] = useSearchParams();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(params.get("category") || "All");
  const [sortBy, setSortBy] = useState("default");
  const [availableOnly, setAvailableOnly] = useState(false);
  const searchRef = useRef(null);
  const { addToBasket } = useBasket();
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    document.title = "LibraNest | Books";
  }, []);

  useEffect(() => {
    if (!loading && searchRef.current) searchRef.current.focus();
  }, [loading]);

  const categories = useMemo(
    () => ["All", ...new Set((books || []).map((b) => b.category))],
    [books]
  );

  const visibleBooks = useMemo(() => {
    const text = debouncedSearch.toLowerCase();
    let list = (books || []).filter(
      (b) =>
        (b.title.toLowerCase().includes(text) || b.author.toLowerCase().includes(text)) &&
        (category === "All" || b.category === category) &&
        (!availableOnly || b.available > 0)
    );
    if (sortBy === "title") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === "available") list = [...list].sort((a, b) => b.available - a.available);
    return list;
  }, [books, debouncedSearch, category, sortBy, availableOnly]);

  const clearFilters = useCallback(() => {
    setSearch("");
    setCategory("All");
    setSortBy("default");
    setAvailableOnly(false);
    if (searchRef.current) searchRef.current.focus();
  }, []);

  if (loading) return <Loader text="Loading books..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <section>
      <div className="page-head">
        <h2>Books</h2>
        <p>{visibleBooks.length} of {books.length} titles</p>
      </div>

      <div className="filters">
        <input
          ref={searchRef}
          type="text"
          placeholder="Search by title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="default">Sort: Default</option>
          <option value="title">Title A to Z</option>
          <option value="rating">Top Rated</option>
          <option value="available">Most Available</option>
        </select>
        <label className="check">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          Available only
        </label>
        <button className="ghost" onClick={clearFilters}>Clear</button>
      </div>

      <div className="chips">
        {categories.map((c) => (
          <button
            key={c}
            className={c === category ? "chip active" : "chip"}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {visibleBooks.length === 0 ? (
        <div className="state-box">
          <h2>No books found</h2>
          <p>Try a different search or category.</p>
        </div>
      ) : (
        <div className="grid">
          {visibleBooks.map((b) => (
            <BookCard key={b.id} book={b} onAdd={addToBasket} />
          ))}
        </div>
      )}
    </section>
  );
}

export default Books;
