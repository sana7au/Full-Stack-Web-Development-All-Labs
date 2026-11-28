import { useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Loader from "../components/Loader.jsx";
import ErrorBox from "../components/ErrorBox.jsx";
import useFetch from "../hooks/useFetch.js";
import { useBasket } from "../context/BasketContext.jsx";

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: book, loading, error, reload } = useFetch(`/api/books/${id}`);
  const { addToBasket } = useBasket();

  useEffect(() => {
    document.title = book ? `LibraNest | ${book.title}` : "LibraNest";
  }, [book]);

  if (loading) return <Loader text="Loading book..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const out = book.available === 0;

  const issueNow = () => {
    addToBasket(book);
    navigate("/issue");
  };

  return (
    <section>
      <Link to="/books" className="back-link">← Back to books</Link>
      <div className="details">
        <div className={`details-art ${book.category.toLowerCase()}`}>
          <span>{book.icon}</span>
        </div>
        <div className="details-info">
          <p className="category">{book.category}</p>
          <h2>{book.title}</h2>
          <p className="author">by {book.author}</p>
          <p className="rating">★ {book.rating.toFixed(1)}</p>
          <p className="details-desc">{book.description}</p>
          <p className={out ? "stock low" : "stock"}>
            {out ? "Currently out of stock" : `${book.available} of ${book.total} copies available`}
          </p>

          <div className="hero-actions">
            <button disabled={out} onClick={() => addToBasket(book)}>Add to Basket</button>
            <button className="gold" disabled={out} onClick={issueNow}>Issue Now</button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BookDetails;
