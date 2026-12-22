import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mysql from 'mysql2/promise';

const { PORT = 5000, DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
const db = mysql.createPool({ host: DB_HOST, user: DB_USER, password: DB_PASSWORD, database: DB_NAME });
const query = async (sql, params = []) => (await db.query(sql, params))[0];
const app = express();
app.use(cors(), express.json({ limit: '1mb' }));

const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
const fail = (res, code, message) => res.status(code).json({ message });
const USER = 'SELECT id,name,email,role,premium_until, IFNULL(premium_until>NOW(),0) AS premium FROM users WHERE id=?';
const session = user => ({ user, token: jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1d' }) });

// Attach the current user (if any). Role and plan are always read from the database.
app.use(wrap(async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try {
      const { id } = jwt.verify(token, JWT_SECRET);
      [req.user] = await query(USER, [id]);
    } catch (e) {
      if (!['JsonWebTokenError', 'TokenExpiredError'].includes(e.name)) throw e;
    }
  }
  next();
}));
const auth = (req, res, next) => (req.user ? next() : fail(res, 401, 'Please log in first.'));
const admin = (req, res, next) => (req.user?.role === 'admin' ? next() : fail(res, 403, 'Admins only.'));

app.post('/api/register', wrap(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 6)
    return fail(res, 400, 'Enter a name, a valid email and a password of 6+ characters.');
  if ((await query('SELECT id FROM users WHERE email=?', [email])).length) return fail(res, 409, 'That email is already registered.');
  const { insertId } = await query('INSERT INTO users(name,email,password) VALUES(?,?,?)', [name, email, await bcrypt.hash(password, 10)]);
  const [user] = await query(USER, [insertId]);
  res.status(201).json(session(user));
}));

app.post('/api/login', wrap(async (req, res) => {
  const [row] = await query('SELECT id,password FROM users WHERE email=?', [String(req.body.email || '').trim().toLowerCase()]);
  if (!row || !(await bcrypt.compare(String(req.body.password || ''), row.password))) return fail(res, 401, 'Wrong email or password.');
  const [user] = await query(USER, [row.id]);
  res.json(session(user));
}));
app.get('/api/me', auth, (req, res) => res.json(req.user));

const LIST = 'id,title,description,cover,category,tags,tier,published,created_at, CEIL(CHAR_LENGTH(content)/900) AS minutes';
app.get('/api/articles', wrap(async (req, res) => {
  const { q = '', category = '' } = req.query;
  let sql = `SELECT ${LIST} FROM articles WHERE published=1`;
  const params = [];
  if (q) {
    sql += ' AND (title LIKE ? OR description LIKE ? OR tags LIKE ?)';
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (category) { sql += ' AND category=?'; params.push(category); }
  res.json(await query(sql + ' ORDER BY created_at DESC, id DESC', params));
}));
app.get('/api/categories', wrap(async (req, res) => {
  const rows = await query('SELECT DISTINCT category FROM articles WHERE published=1 ORDER BY category');
  res.json(rows.map(r => r.category));
}));
// Plain-text teaser, so no Markdown symbols are ever shown cut in half.
const preview = markdown => {
  const text = markdown.replace(/```[\s\S]*?```|!\[.*?\]\(.*?\)|^\s*\|.*$/gm, '')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1').replace(/^\s*(#{1,6}|>|[-+*]|\d+\.)\s+/gm, '')
    .replace(/[*_`~]/g, '').replace(/\s+/g, ' ').trim();
  return text.slice(0, Math.min(220, Math.floor(text.length / 2))).replace(/\s+\S*$/, '') + '…';
};
app.get('/api/articles/:id', wrap(async (req, res) => {
  const [article] = await query('SELECT * FROM articles WHERE id=?', [req.params.id]);
  const isAdmin = req.user?.role === 'admin';
  if (!article || (!article.published && !isAdmin)) return fail(res, 404, 'Article not found.');
  const locked = article.tier === 'premium' && !isAdmin && !req.user?.premium;
  // Locked readers only ever receive a short preview, never the full text.
  if (locked) article.content = preview(article.content);
  res.json({ ...article, locked });
}));

app.get('/api/admin/articles', admin, wrap(async (req, res) =>
  res.json(await query(`SELECT ${LIST} FROM articles ORDER BY id DESC`))));

const fields = body => {
  const text = key => String(body[key] || '').trim();
  const data = {
    title: text('title'), description: text('description'), cover: text('cover'), category: text('category'),
    tags: text('tags'), content: text('content'), tier: body.tier === 'premium' ? 'premium' : 'free'
  };
  return data.title && data.description && data.category && data.content ? data : null;
};
// New articles always start as drafts.
app.post('/api/admin/articles', admin, wrap(async (req, res) => {
  const data = fields(req.body);
  if (!data) return fail(res, 400, 'Title, description, category and content are required.');
  const { insertId } = await query('INSERT INTO articles SET ?', [{ ...data, published: 0 }]);
  res.status(201).json({ id: insertId });
}));
// Editing never changes the publish status.
app.put('/api/admin/articles/:id', admin, wrap(async (req, res) => {
  const data = fields(req.body);
  if (!data) return fail(res, 400, 'Title, description, category and content are required.');
  const result = await query('UPDATE articles SET ? WHERE id=?', [data, req.params.id]);
  result.affectedRows ? res.json({ ok: true }) : fail(res, 404, 'Article not found.');
}));
app.patch('/api/admin/articles/:id/publish', admin, wrap(async (req, res) => {
  const result = await query('UPDATE articles SET published=? WHERE id=?', [req.body.published ? 1 : 0, req.params.id]);
  result.affectedRows ? res.json({ ok: true }) : fail(res, 404, 'Article not found.');
}));

app.delete('/api/admin/articles/:id', admin, wrap(async (req, res) => {
  await query('DELETE FROM articles WHERE id=?', [req.params.id]);
  res.json({ ok: true });
}));

const PLANS = { monthly: { amount: 499, months: 1 }, yearly: { amount: 4999, months: 12 } };
app.get('/api/subscription', auth, wrap(async (req, res) =>
  res.json(await query('SELECT * FROM subscriptions WHERE user_id=? ORDER BY id DESC', [req.user.id]))));
app.post('/api/subscription', auth, wrap(async (req, res) => {
  if (req.user.role === 'admin') return fail(res, 403, 'Admins do not need a subscription.');
  const plan = Object.hasOwn(PLANS, req.body.plan) ? PLANS[req.body.plan] : null;
  if (!plan) return fail(res, 400, 'Choose a monthly or yearly plan.');
  if (req.user.premium) return fail(res, 409, 'You already have Premium. Cancel it before changing plans.');
  await query('INSERT INTO subscriptions(user_id,plan,amount,ends_at) VALUES(?,?,?,DATE_ADD(NOW(), INTERVAL ? MONTH))',
    [req.user.id, req.body.plan, plan.amount, plan.months]);
  await query('UPDATE users SET premium_until=DATE_ADD(NOW(), INTERVAL ? MONTH) WHERE id=?', [plan.months, req.user.id]);
  const [user] = await query(USER, [req.user.id]);
  res.json(user);
}));
app.delete('/api/subscription', auth, wrap(async (req, res) => {
  await query("UPDATE subscriptions SET status='cancelled' WHERE user_id=? AND status='active' AND ends_at>NOW()", [req.user.id]);
  await query('UPDATE users SET premium_until=NULL WHERE id=?', [req.user.id]);
  const [user] = await query(USER, [req.user.id]);
  res.json(user);
}));

app.use((err, req, res, next) => {
  console.error(err);
  fail(res, err.status || 500, err.status ? 'Invalid request.' : 'Server error. Check the server terminal.');
});

try {
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await query("INSERT IGNORE INTO users(name,email,password,role) VALUES('Admin',?,?,'admin')", [ADMIN_EMAIL, hash]);
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
} catch (e) {
  console.error('Database not ready. Start MySQL and import database/readlyt.sql.\n', e.message);
  process.exit(1);
}
