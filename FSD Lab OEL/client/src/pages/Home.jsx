import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { day } from '../format.js';

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || '';
  const [articles, setArticles] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => { api('/categories').then(setCategories).catch(e => setError(e.message)); }, []);
  useEffect(() => {
    let current = true;
    api(`/articles?${new URLSearchParams({ q, category })}`)
      .then(data => { if (current) { setArticles(data); setError(''); } })
      .catch(e => current && setError(e.message));
    return () => { current = false; };
  }, [q, category]);

  const [access, setAccess] = useState('');
  const [order, setOrder] = useState('new');
  const [count, setCount] = useState(8);
  useEffect(() => setCount(8), [q, category, access, order]);

  const shown = (articles || []).filter(a => !access || a.tier === access);
  if (order === 'old') shown.reverse();

  const filter = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <>
      <section className="hero">
        <h1>Good writing deserves an unhurried reader.</h1>
        <p>Essays on technology, craft and everyday life. Read free, or go Premium for everything.</p>
        <input type="search" aria-label="Search articles" placeholder="Search by title or tag" value={q}
          onChange={e => filter('q', e.target.value)} />
      </section>
      <div className="topics">
        {['', ...categories].map(c => (
          <button key={c} className={c === category ? 'on' : ''} onClick={() => filter('category', c)}>{c || 'All stories'}</button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      {articles && shown.length === 0 && <p className="note">No stories match. Try another word or topic.</p>}
      <div className="controls">
        <span>{shown.length} stories</span>
        <select aria-label="Filter by access" value={access} onChange={e => setAccess(e.target.value)}>
          <option value="">Free and Premium</option><option value="free">Free only</option><option value="premium">Premium only</option>
        </select>
        <select aria-label="Sort stories" value={order} onChange={e => setOrder(e.target.value)}>
          <option value="new">Newest first</option><option value="old">Oldest first</option>
        </select>
      </div>
      <div className="feed">
        {shown.slice(0, count).map(a => (
          <Link key={a.id} to={`/article/${a.id}`} className="story">
            <div>
              <h2>{a.title}</h2>
              <p>{a.description}</p>
              <small>{day(a.created_at)}, {a.minutes} min read, {a.category}
                {a.tier === 'premium' && <b className="premium">Premium</b>}</small>
            </div>
            {a.cover && <img src={a.cover} alt="" />}
          </Link>
        ))}
      </div>
      {count < shown.length && <p className="note"><button className="btn" onClick={() => setCount(count + 8)}>Show more stories</button></p>}
    </>
  );
}
