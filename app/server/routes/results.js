import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

function clampPct(v) {
  const n = Number(v ?? 0);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

/* ---------- Submit quiz (any logged-in user) ---------- */
router.post('/', requireAuth, async (req, res) => {
  const { score, total, percentage, status, phishing_pct, password_pct, browsing_pct, courses_done } = req.body || {};
  if ([score, total, percentage].some(v => typeof v !== 'number' || !Number.isFinite(v))) {
    return res.status(400).json({ error: 'Invalid payload' });
  }
  try {
    const [r] = await pool.query(
      `INSERT INTO results
        (user_id, username, courses_done, score, total, percentage, status, phishing_pct, password_pct, browsing_pct)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.session.user.id,
        req.session.user.username,
        Math.max(0, Math.min(3, Math.round(Number(courses_done ?? 0)))),
        Math.max(0, Math.round(score)),
        Math.max(1, Math.round(total)),
        clampPct(percentage),
        status === 'PASS' ? 'PASS' : 'NEEDS_REVIEW',
        clampPct(phishing_pct),
        clampPct(password_pct),
        clampPct(browsing_pct)
      ]
    );
    res.json({ ok: true, id: r.insertId });
  } catch (err) {
    console.error('[results POST]', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- List all results (admin only) ---------- */
router.get('/', requireAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, username, timestamp, courses_done, score, total, percentage, status,
              phishing_pct, password_pct, browsing_pct
       FROM results ORDER BY timestamp DESC, id DESC LIMIT 500`
    );
    res.json({ results: rows });
  } catch (err) {
    console.error('[results GET]', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* ---------- Stats for dashboard (any logged-in user) ---------- */
router.get('/stats', requireAuth, async (req, res) => {
  try {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) AS total FROM results');
    const [[{ avg }]]   = await pool.query('SELECT ROUND(AVG(percentage)) AS avg FROM results');
    const [[{ pass }]]  = await pool.query("SELECT COUNT(*) AS pass FROM results WHERE status='PASS'");
    res.json({
      total,
      avg: avg || 0,
      passRate: total ? Math.round((pass / total) * 100) : 0
    });
  } catch (err) {
    console.error('[stats]', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
