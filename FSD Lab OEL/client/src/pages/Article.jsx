import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api } from '../api.js';
import { day } from '../format.js';

export default function Article({ user }) {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setArticle(null);
    setError('');
    api(`/articles/${id}`).then(setArticle).catch(e => setError(e.message));
  }, [id, user?.id, user?.premium]);

  const [related, setRelated] = useState([]);
  useEffect(() => {
    window.scrollTo(0, 0);
    if (!article) return;
    api(`/articles?${new URLSearchParams({ category: article.category })}`)
      .then(list => setRelated(list.filter(r => r.id !== article.id).slice(0, 3))).catch(() => setRelated([]));
  }, [article]);

  if (error) return <p className="error">{error}</p>;
  if (!article) return <p className="note">Loading…</p>;
  return (
    <article className="reading">
      <Link to="/" className="outline back">Back to stories</Link>
      <h1>{article.title}</h1>
      <p className="lead">{article.description}</p>
      <small>{article.category}, {day(article.created_at)}
        {article.tier === 'premium' && <b className="premium">Premium</b>}</small>
      {article.cover && <img className="cover" src={article.cover} alt="" />}
      <div className={article.locked ? 'prose faded' : 'prose'}>
        <Markdown remarkPlugins={[remarkGfm]}>{article.content}</Markdown>
      </div>
      {article.locked && (
        <aside className="paywall">
          <h2>The rest is for Premium members</h2>
          <p>Upgrade to read this story and every other Premium article.</p>
          <Link className="btn" to={user ? '/membership' : '/register'}>{user ? 'Upgrade to Premium' : 'Create an account'}</Link>
        </aside>
      )}
      <div className="chips" aria-label="Topics">
        {article.tags.split(',').map(t => t.trim()).filter(Boolean).map((t, i) => (
          <Link key={i} to={`/?q=${encodeURIComponent(t)}`} className="outline">{t[0].toUpperCase() + t.slice(1)}</Link>
        ))}
      </div>
      {related.length > 0 && (
        <section className="related">
          <h2>More in {article.category}</h2>
          {related.map(r => (
            <div key={r.id} className="related-item">
              {r.cover && <img src={r.cover} alt="" />}
              <div><h3>{r.title}</h3><small>{day(r.created_at)}, {r.minutes} min read</small></div>
              <Link to={`/article/${r.id}`} className="outline">Read story</Link>
            </div>
          ))}
        </section>
      )}
    </article>
  );
}
