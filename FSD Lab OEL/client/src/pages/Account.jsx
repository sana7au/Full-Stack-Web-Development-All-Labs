import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

export function AuthForm({ register, onAuth }) {
  const [error, setError] = useState('');
  const submit = async e => {
    e.preventDefault();
    try {
      onAuth(await api(register ? '/register' : '/login', 'POST', Object.fromEntries(new FormData(e.target))));
    } catch (err) { setError(err.message); }
  };
  return (
    <form className="form narrow" onSubmit={submit}>
      <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
      {register && <label>Name<input name="name" required maxLength="80" /></label>}
      <label>Email<input name="email" type="email" required maxLength="120" /></label>
      <label>Password<input name="password" type="password" required minLength="6" /></label>
      {error && <p className="error">{error}</p>}
      <button className="btn">{register ? 'Create account' : 'Log in'}</button>
      <p>{register ? <Link className="outline" to="/login">I already have an account</Link> : <Link className="outline" to="/register">Create a free account</Link>}</p>
    </form>
  );
}

export function Membership({ user, setUser }) {
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) api('/subscription').then(setHistory).catch(e => setError(e.message));
    else setHistory([]);
  }, [user]);

  const change = async (method, body) => {
    if (method === 'DELETE' && !window.confirm('Cancel Premium now? Access ends immediately.')) return;
    try {
      setUser(await api('/subscription', method, body));
      setError('');
    } catch (e) { setError(e.message); }
  };

  return (
    <section className="reading">
      <h1>Membership</h1>
      <p className="lead">{!user ? 'Log in to choose a plan.'
        : user.premium ? `You are a Premium member until ${new Date(user.premium_until).toLocaleDateString()}.`
        : 'You are on the Free plan.'}</p>
      <div className="plans">
        <div><h2>Free</h2><p className="price">Rs 0</p><p>All Free articles and previews of Premium ones.</p></div>
        {[['monthly', 'Premium monthly', 'Rs 499'], ['yearly', 'Premium yearly', 'Rs 4999']].map(([plan, name, price]) => (
          <div key={plan} className="gold">
            <h2>{name}</h2><p className="price">{price}</p><p>Every Free and Premium article.</p>
            {user && !user.premium && <button className="btn" onClick={() => change('POST', { plan })}>Subscribe</button>}
          </div>
        ))}
      </div>
      {!user && <Link className="btn" to="/login">Log in</Link>}
      {!!user?.premium && <button className="btn danger" onClick={() => change('DELETE')}>Cancel Premium</button>}
      {error && <p className="error">{error}</p>}
      <small>Demo checkout: no real payment is taken.</small>
      {history.length > 0 && (
        <div className="scroll"><table>
          <thead><tr><th>Plan</th><th>Amount</th><th>Started</th><th>Status</th></tr></thead>
          <tbody>{history.map(s => (
            <tr key={s.id}><td>{s.plan}</td><td>Rs {s.amount}</td><td>{new Date(s.started_at).toLocaleDateString()}</td>
              <td>{s.status === 'active' && new Date(s.ends_at) < new Date() ? 'expired' : s.status}</td></tr>
          ))}</tbody>
        </table></div>
      )}
    </section>
  );
}
