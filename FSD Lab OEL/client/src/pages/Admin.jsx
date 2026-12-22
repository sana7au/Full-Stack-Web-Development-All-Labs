import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api } from '../api.js';
import { day } from '../format.js';

const EMPTY = { title: '', description: '', cover: '', category: '', tags: '', content: '', tier: 'free', published: 0 };
const CATEGORIES = ['Writing', 'Technology', 'Life', 'Learning', 'Design'];
const COVERS = CATEGORIES.map(c => `/${c.toLowerCase()}.svg`);
const splitTags = text => text.split(',').map(t => t.trim()).filter(Boolean);
const addTags = (tags, text) =>
  [...new Set([...splitTags(tags), ...splitTags(text.replace(/#/g, '').toLowerCase())])].join(', ');

export default function Admin() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState('');
  const [tagText, setTagText] = useState('');
  const [custom, setCustom] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [view, setView] = useState('All');

  const dirty = !!form && (JSON.stringify(form) !== saved || tagText.trim() !== '');
  const load = () => api('/admin/articles').then(setList).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);

  // Warns before the tab is closed or refreshed with unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const warn = e => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const run = async action => {
    try {
      setError('');
      setMessage('');
      await action();
      await load();
    } catch (e) { setError(e.message); }
  };

  const edit = article => {
    setForm(article);
    setSaved(JSON.stringify(article));
    setTagText('');
    setCustom(false);
    setError('');
    setMessage('');
  };
  const open = id => run(async () => edit(await api(`/articles/${id}`)));
  const close = () => {
    if (dirty && !window.confirm('Leave without saving your changes?')) return;
    setForm(null);
    setError('');
    setMessage('');
  };

  const setPublished = (id, published) => api(`/admin/articles/${id}/publish`, 'PATCH', { published });

  const save = e => {
    e.preventDefault();
    const data = { ...form, tags: addTags(form.tags, tagText) };
    if (data.tags.length > 200) return setError('Too many tags. Remove a few.');
    run(async () => {
      if (data.id) {
        await api(`/admin/articles/${data.id}`, 'PUT', data);
      } else {
        data.id = (await api('/admin/articles', 'POST', data)).id;
      }
      setForm(data);
      setSaved(JSON.stringify(data));
      setTagText('');
      setCustom(false);
      setMessage(data.published ? 'Changes saved.' : 'Draft saved. You can publish it now.');
    });
  };

  const togglePublish = () => run(async () => {
    const published = form.published ? 0 : 1;
    await setPublished(form.id, published);
    const next = { ...form, published };
    setForm(next);
    setSaved(JSON.stringify(next));
    setMessage(published ? 'Article published.' : 'Article moved back to drafts.');
  });

  const remove = a => window.confirm(`Delete "${a.title}"?`) && run(() => api(`/admin/articles/${a.id}`, 'DELETE'));
  const update = changes => setForm(current => ({ ...current, ...changes }));
  const field = key => ({ value: form[key], onChange: e => update({ [key]: e.target.value }) });

  const upload = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!/\.(md|markdown)$/i.test(file.name)) return setError('Choose a .md file.');
    if (file.size > 500 * 1024) return setError('The file must be under 500 KB.');
    if (form.content && !window.confirm('Replace the current content with this file?')) return;
    try {
      const content = await file.text();
      const heading = content.match(/^#\s+(.+)$/m)?.[1].trim().slice(0, 200);
      setForm(current => ({ ...current, content, title: current.title || heading || '' }));
      setError('');
    } catch { setError('Could not read that file.'); }
  };

  if (form) {
    const categories = [...new Set([...CATEGORIES, ...list.map(a => a.category)])];
    const chosen = splitTags(form.tags);
    const suggestions = [...new Set(list.flatMap(a => splitTags(a.tags)))]
      .filter(t => !chosen.includes(t) && t.includes(tagText.trim().toLowerCase()))
      .slice(0, 8);
    const commitTag = text => { update({ tags: addTags(form.tags, text) }); setTagText(''); };
    const words = form.content.trim().split(/\s+/).filter(Boolean).length;

    return (
      <form className="form" onSubmit={save}>
        <button type="button" className="outline back" onClick={close}>Back to Admin desk</button>
        <div className="desk-head">
          <h1>{form.id ? 'Edit article' : 'New article'}</h1>
          <span className={form.published ? 'badge live' : 'badge'}>{form.published ? 'Published' : 'Draft'}</span>
        </div>

        <label>Title<input required maxLength="200" {...field('title')} /></label>
        <label>Description<input required maxLength="400" {...field('description')} /></label>

        <label>Category
          <select required value={custom ? '__new' : form.category} onChange={e => {
            const isNew = e.target.value === '__new';
            setCustom(isNew);
            update({ category: isNew ? '' : e.target.value });
          }}>
            <option value="" disabled>Choose a category</option>
            {categories.map(c => <option key={c}>{c}</option>)}
            <option value="__new">Add a new category</option>
          </select>
        </label>
        {custom && <label>New category name<input required maxLength="60" {...field('category')} /></label>}

        <label>Tags
          <input value={tagText} placeholder="Type a tag and press Enter"
            onChange={e => setTagText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commitTag(tagText); }
            }} />
        </label>
        <div className="picks">
          {chosen.map(t => (
            <button type="button" key={t} className="outline on" aria-label={`Remove ${t}`}
              onClick={() => update({ tags: chosen.filter(x => x !== t).join(', ') })}>{t} ×</button>
          ))}
        </div>
        {suggestions.length > 0 && (
          <div className="picks">
            <span>Suggestions:</span>
            {suggestions.map(t => <button type="button" key={t} className="outline" onClick={() => commitTag(t)}>{t}</button>)}
          </div>
        )}

        <label>Cover image URL<input maxLength="500" list="covers" placeholder="Pick one or paste a link" {...field('cover')} /></label>
        <datalist id="covers">{COVERS.map(c => <option key={c} value={c} />)}</datalist>
        {form.cover && <img className="thumb" src={form.cover} alt="Cover preview" />}

        <label className="check">
          <input type="checkbox" checked={form.tier === 'premium'}
            onChange={e => update({ tier: e.target.checked ? 'premium' : 'free' })} />
          Premium article (leave unchecked for Free)
        </label>

        <label>Upload a Markdown file, or type below<input type="file" accept=".md,.markdown" onChange={upload} /></label>
        <div className="editor">
          <label>Content in Markdown ({words} words)<textarea required rows="18" {...field('content')} /></label>
          <div className="prose preview">
            <Markdown remarkPlugins={[remarkGfm]}>{form.content || '*Preview appears here*'}</Markdown>
          </div>
        </div>

        {error && <p className="error">{error}</p>}
        {message && <p className="success" role="status">{message}</p>}
        <div className="actions">
          <button className="btn">{form.published ? 'Save changes' : 'Save draft'}</button>
          {form.id && (
            <button type="button" className="outline" disabled={dirty} onClick={togglePublish}>
              {form.published ? 'Unpublish' : 'Publish'}
            </button>
          )}
          {form.id && dirty && <small>Save first to {form.published ? 'unpublish' : 'publish'}.</small>}
        </div>
      </form>
    );
  }

  const views = {
    All: () => true, Published: a => a.published, Drafts: a => !a.published,
    Free: a => a.tier === 'free', Premium: a => a.tier === 'premium'
  };
  const rows = list.filter(views[view]).filter(a => a.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="desk">
      <div className="desk-head"><h1>Admin desk</h1><button className="btn" onClick={() => edit(EMPTY)}>New article</button></div>
      <div className="desk-tools">
        {Object.keys(views).map(name => (
          <button key={name} className={name === view ? 'outline on' : 'outline'} onClick={() => setView(name)}>
            {name} ({list.filter(views[name]).length})
          </button>
        ))}
        <input type="search" aria-label="Search by title" placeholder="Search by title" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {error && <p className="error">{error}</p>}
      <div className="scroll"><table>
        <thead><tr><th>Title</th><th>Access</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map(a => (
          <tr key={a.id}>
            <td><Link className="title" to={`/article/${a.id}`}>{a.title}</Link><small>{a.category}, {day(a.created_at)}</small></td>
            <td><span className={`badge ${a.tier}`}>{a.tier === 'premium' ? 'Premium' : 'Free'}</span></td>
            <td><span className={a.published ? 'badge live' : 'badge'}>{a.published ? 'Published' : 'Draft'}</span></td>
            <td><div className="row-actions">
              <button className="outline" onClick={() => open(a.id)}>Edit</button>
              <button className="outline" onClick={() => run(() => setPublished(a.id, a.published ? 0 : 1))}>
                {a.published ? 'Unpublish' : 'Publish'}
              </button>
              <button className="outline red" onClick={() => remove(a)}>Delete</button>
            </div></td>
          </tr>
        ))}</tbody>
      </table></div>
      {rows.length === 0 && <p className="note">No articles match this view.</p>}
    </section>
  );
}