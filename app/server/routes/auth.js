import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';

const router = Router();

/* ---------- SIGNUP ---------- */
router.post('/signup', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  const clean = String(username).trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (clean.length < 3 || clean.length > 50) {
    return res.status(400).json({ error: 'Username must be 3-50 chars (a-z 0-9 _ -)' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    // Role is forced to 'user' on signup — admin accounts are created via seed/SQL only
    const [result] = await pool.query(
      'INSERT INTO users (username, password_hash, role) VALUES (?, ?, "user")',
      [clean, hash]
    );
    req.session.user = { id: result.insertId, username: clean, role: 'user' };
    return res.json({ ok: true, user: req.session.user });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Username already taken' });
    }
    console.error('[signup]', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- LOGIN ---------- */
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  const clean = String(username).trim().toLowerCase();
  try {
    const [rows] = await pool.query(
      'SELECT id, username, password_hash, role FROM users WHERE username = ? LIMIT 1',
      [clean]
    );
    if (!rows.length) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const u = rows[0];
    const ok = await bcrypt.compare(password, u.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [u.id]);
    req.session.user = { id: u.id, username: u.username, role: u.role };
    return res.json({ ok: true, user: req.session.user });
  } catch (err) {
    console.error('[login]', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- ME (current session) ---------- */
router.get('/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  return res.json({ user: req.session.user });
});

/* ---------- LOGOUT ---------- */
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('cs.sid');
    res.json({ ok: true });
  });
});

export default router;
