import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  next();
}

/* List completed courses for current user */
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT course_id FROM course_progress WHERE user_id = ?',
      [req.session.user.id]
    );
    res.json({ completed: rows.map(r => r.course_id) });
  } catch (err) {
    console.error('[courses mine]', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* Toggle a course completion */
router.post('/toggle', requireAuth, async (req, res) => {
  const { course_id } = req.body || {};
  const valid = ['phishing', 'passwords', 'browsing'];
  if (!valid.includes(course_id)) return res.status(400).json({ error: 'Invalid course' });
  try {
    const [existing] = await pool.query(
      'SELECT id FROM course_progress WHERE user_id = ? AND course_id = ?',
      [req.session.user.id, course_id]
    );
    if (existing.length) {
      await pool.query('DELETE FROM course_progress WHERE id = ?', [existing[0].id]);
      return res.json({ completed: false });
    }
    await pool.query(
      'INSERT INTO course_progress (user_id, course_id) VALUES (?, ?)',
      [req.session.user.id, course_id]
    );
    res.json({ completed: true });
  } catch (err) {
    console.error('[courses toggle]', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
