import { NavLink, Link } from "react-router-dom";
import { useBasket } from "../context/BasketContext.jsx";

function Navbar() {
  const { totals } = useBasket();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">
          <span className="logo-icon">📚</span>
          <span className="logo-text">Libra<span>Nest</span></span>
        </Link>
        <nav>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/books">Books</NavLink>
          <NavLink to="/members">Members</NavLink>
          <NavLink to="/loans">Loans</NavLink>
          <NavLink to="/issue">
            Issue
            {totals.count > 0 && <span className="badge">{totals.count}</span>}
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
