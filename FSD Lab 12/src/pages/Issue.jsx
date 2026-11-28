import { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import Loader from "../components/Loader.jsx";
import ErrorBox from "../components/ErrorBox.jsx";
import useFetch from "../hooks/useFetch.js";
import useLocalStorage from "../hooks/useLocalStorage.js";
import { useBasket, MAX_BOOKS } from "../context/BasketContext.jsx";
import { issueBooks } from "../api.js";

function Issue() {
  const { basket, dispatch, totals } = useBasket();
  const { data: members, loading, error, reload } = useFetch("/api/members");
  const [form, setForm] = useLocalStorage("issueForm", { memberId: "", days: "14" });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [loan, setLoan] = useState(null);

  const memberRef = useRef(null);

  useEffect(() => {
    document.title = "LibraNest | Issue Books";
  }, []);

  useEffect(() => {
    if (!loading && memberRef.current) memberRef.current.focus();
  }, [loading]);

  const dueDate = useMemo(() => {
    const date = new Date(Date.now() + Number(form.days) * 24 * 60 * 60 * 1000);
    return date.toLocaleDateString();
  }, [form.days]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const found = {};
    if (!form.memberId || !members.some((m) => String(m.id) === String(form.memberId))) {
      found.memberId = "Select a member";
    }
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError("");
    try {
      const created = await issueBooks({
        memberId: Number(form.memberId),
        bookIds: basket.map((book) => book.id),
        days: Number(form.days),
      });
      dispatch({ type: "clear" });
      setLoan(created);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loan) {
    return (
      <div className="state-box">
        <div className="big-icon">✅</div>
        <h2>Loan #{loan.id} issued</h2>
        <p>
          {loan.books.length} book(s) issued to {loan.member.name}. Due on{" "}
          {new Date(loan.dueDate).toLocaleDateString()}.
        </p>
        <div className="hero-actions center">
          <Link to="/loans" className="btn">View Loans</Link>
          <Link to="/books" className="btn ghost">Browse Books</Link>
        </div>
      </div>
    );
  }

  if (basket.length === 0) {
    return (
      <div className="state-box">
        <div className="big-icon">📚</div>
        <h2>Your basket is empty</h2>
        <p>Add up to {MAX_BOOKS} books from the catalogue to issue them.</p>
        <Link to="/books" className="btn">Browse Books</Link>
      </div>
    );
  }

  if (loading) return <Loader text="Loading members..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <section>
      <div className="page-head">
        <h2>Issue Books</h2>
        <p>{totals.count} of {MAX_BOOKS} books selected</p>
      </div>

      <div className="two-col">
        <form onSubmit={handleSubmit} noValidate className="panel">
          <label>
            Member
            <select ref={memberRef} name="memberId" value={form.memberId} onChange={handleChange}>
              <option value="">Select a member</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.type})</option>
              ))}
            </select>
            {errors.memberId && <span className="error">{errors.memberId}</span>}
          </label>
          <label>
            Loan Period
            <select name="days" value={form.days} onChange={handleChange}>
              <option value="7">7 days</option>
              <option value="14">14 days</option>
              <option value="21">21 days</option>
            </select>
          </label>
          <p className="hint">Return date: {dueDate}</p>
          {serverError && <p className="error banner">{serverError}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? "Issuing..." : "Issue Books"}
          </button>
        </form>

        <aside className="summary">
          <h3>Basket</h3>
          {basket.map((book) => (
            <div className="basket-item" key={book.id}>
              <span className="basket-icon">{book.icon}</span>
              <div className="basket-info">
                <strong>{book.title}</strong>
                <span>{book.author}</span>
              </div>
              <button className="danger small" onClick={() => dispatch({ type: "remove", id: book.id })}>Remove</button>
            </div>
          ))}
          <button className="ghost block" onClick={() => dispatch({ type: "clear" })}>Clear Basket</button>
        </aside>
      </div>
    </section>
  );
}

export default Issue;
