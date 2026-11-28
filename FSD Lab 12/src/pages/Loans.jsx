import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Loader from "../components/Loader.jsx";
import ErrorBox from "../components/ErrorBox.jsx";
import useFetch from "../hooks/useFetch.js";
import { useToast } from "../context/ToastContext.jsx";
import { returnLoan } from "../api.js";

const filters = ["All", "Issued", "Returned"];

const isOverdue = (loan) =>
  loan.status === "Issued" && new Date(loan.dueDate) < new Date();

function Loans() {
  const { data: loans, loading, error, reload } = useFetch("/api/loans");
  const [filter, setFilter] = useState("All");
  const { showToast } = useToast();

  useEffect(() => {
    document.title = "LibraNest | Loans";
  }, []);

  const counts = useMemo(() => {
    const list = loans || [];
    return {
      All: list.length,
      Issued: list.filter((l) => l.status === "Issued").length,
      Returned: list.filter((l) => l.status === "Returned").length,
    };
  }, [loans]);

  const visibleLoans = useMemo(
    () => (loans || []).filter((l) => filter === "All" || l.status === filter),
    [loans, filter]
  );

  const handleReturn = async (id) => {
    try {
      await returnLoan(id);
      showToast(`Loan #${id} marked as returned`);
      reload();
    } catch (err) {
      showToast(err.message);
    }
  };

  if (loading) return <Loader text="Loading loans..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  return (
    <section>
      <div className="page-head">
        <h2>Loans</h2>
        <p>{counts.Issued} active, {counts.Returned} returned</p>
      </div>

      <div className="chips">
        {filters.map((f) => (
          <button
            key={f}
            className={f === filter ? "chip active" : "chip"}
            onClick={() => setFilter(f)}
          >
            {f} ({counts[f]})
          </button>
        ))}
      </div>

      {visibleLoans.length === 0 ? (
        <div className="state-box">
          <div className="big-icon">📦</div>
          <h2>No loans here</h2>
          <p>Issued books will appear in this list.</p>
          <Link to="/books" className="btn">Browse Books</Link>
        </div>
      ) : (
        <div className="loans">
          {visibleLoans.map((loan) => (
            <div className="loan" key={loan.id}>
              <div className="loan-head">
                <div>
                  <strong>Loan #{loan.id}</strong>
                  <p className="category">{loan.member.name}</p>
                </div>
                <div className="loan-tags">
                  {isOverdue(loan) && <span className="status overdue">Overdue</span>}
                  <span className={loan.status === "Issued" ? "status" : "status done"}>{loan.status}</span>
                </div>
              </div>
              <div className="loan-books">
                {loan.books.map((book) => (
                  <span key={book.id} className="loan-book">{book.icon} {book.title}</span>
                ))}
              </div>
              <div className="loan-foot">
                <span>
                  Issued {new Date(loan.issuedAt).toLocaleDateString()} | Due {new Date(loan.dueDate).toLocaleDateString()}
                  {loan.returnedAt && ` | Returned ${new Date(loan.returnedAt).toLocaleDateString()}`}
                </span>
                {loan.status === "Issued" && (
                  <button className="small" onClick={() => handleReturn(loan.id)}>Return Books</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default Loans;
