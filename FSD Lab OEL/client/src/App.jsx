import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { api } from './api.js';
import Home from './pages/Home.jsx';
import Article from './pages/Article.jsx';
import { AuthForm, Membership } from './pages/Account.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!localStorage.getItem('token'));
  const navigate = useNavigate();

  useEffect(() => {
    if (ready) return;
    api('/me').then(setUser).catch(() => localStorage.removeItem('token')).finally(() => setReady(true));
  }, [ready]);

  const login = ({ token, user }) => {
    localStorage.setItem('token', token);
    setUser(user);
    navigate(user.role === 'admin' ? '/admin' : '/');
  };
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/');
  };
  if (!ready) return <p className="note">Loading…</p>;

  return (
    <>
      <header className="top">
        <Link to="/" className="brand">Readlyt</Link>
        <nav>
          <NavLink to="/" end>Stories</NavLink>
          {user?.role !== 'admin' && <NavLink to="/membership">Membership</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin desk</NavLink>}
          {user
            ? <button className="outline" onClick={logout}>Log out ({user.name})</button>
            : <><NavLink to="/login">Log in</NavLink><Link to="/register" className="btn">Join free</Link></>}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/article/:id" element={<Article user={user} />} />
          <Route path="/login" element={<AuthForm key="login" onAuth={login} />} />
          <Route path="/register" element={<AuthForm key="register" register onAuth={login} />} />
          <Route path="/membership" element={user?.role === 'admin' ? <Navigate to="/admin" /> : <Membership user={user} setUser={setUser} />} />
          <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <footer>Readlyt, a place to read and publish.</footer>
    </>
  );
}
