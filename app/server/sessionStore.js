import session from 'express-session';

/**
 * Lightweight MySQL-backed express-session store so multiple container/Kubernetes
 * replicas share user sessions and survive Pod restarts or deletions.
 */
export class MySQLSessionStore extends session.Store {
  constructor(pool, options = {}) {
    super();
    this.pool = pool;
    this.ttlMs = options.ttlMs || 1000 * 60 * 60 * 8;
  }

  _expiresAt(sess) {
    if (sess?.cookie?.expires) {
      return new Date(sess.cookie.expires).getTime();
    }
    const maxAge = typeof sess?.cookie?.maxAge === 'number' ? sess.cookie.maxAge : this.ttlMs;
    return Date.now() + maxAge;
  }

  get(sid, cb) {
    this.pool
      .query('SELECT data, expires FROM sessions WHERE sid = ? LIMIT 1', [sid])
      .then(([rows]) => {
        if (!rows.length) return cb(null, null);
        const row = rows[0];
        if (Number(row.expires) < Date.now()) {
          return this.destroy(sid, () => cb(null, null));
        }
        try {
          cb(null, JSON.parse(row.data));
        } catch (err) {
          cb(err);
        }
      })
      .catch(err => cb(err));
  }

  set(sid, sess, cb) {
    const expires = this._expiresAt(sess);
    const data = JSON.stringify(sess);
    this.pool
      .query(
        `INSERT INTO sessions (sid, expires, data) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE expires = VALUES(expires), data = VALUES(data)`,
        [sid, expires, data]
      )
      .then(() => cb && cb(null))
      .catch(err => cb && cb(err));
  }

  destroy(sid, cb) {
    this.pool
      .query('DELETE FROM sessions WHERE sid = ?', [sid])
      .then(() => cb && cb(null))
      .catch(err => cb && cb(err));
  }

  touch(sid, sess, cb) {
    const expires = this._expiresAt(sess);
    this.pool
      .query('UPDATE sessions SET expires = ? WHERE sid = ?', [expires, sid])
      .then(() => cb && cb(null))
      .catch(err => cb && cb(err));
  }
}
