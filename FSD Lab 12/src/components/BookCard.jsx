import { memo } from "react";
import { Link } from "react-router-dom";

function BookCard({ book, onAdd }) {
  const out = book.available === 0;
  const low = book.available === 1;
  const tagClass = out ? "tag out" : low ? "tag low" : "tag ok";
  const tagText = out ? "Out of stock" : low ? "Only 1 left" : `${book.available} available`;

  return (
    <div className="card">
      <Link to={`/books/${book.id}`} className={`thumb ${book.category.toLowerCase()}`}>
        <span className="thumb-icon">{book.icon}</span>
        <span className={tagClass}>{tagText}</span>
      </Link>
      <div className="card-body">
        <p className="category">{book.category}</p>
        <Link to={`/books/${book.id}`} className="card-title">{book.title}</Link>
        <p className="author">{book.author}</p>
        <p className="rating">★ {book.rating.toFixed(1)}</p>
        <div className="card-footer">
          <span className="copies">{book.available}/{book.total} copies</span>
          <button disabled={out} onClick={() => onAdd(book)}>Add to Basket</button>
        </div>
      </div>
    </div>
  );
}

export default memo(BookCard);
